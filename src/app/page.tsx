'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ExploreTracks } from '@/components/ExploreTracks';
import { HistoryView } from '@/components/HistoryView';
import {
  BlueprintGlyph,
  BrandEmblem,
  CompassPathGlyph,
  FlameGlyph,
  MoonGlyph,
  SlidersGlyph,
  SunGlyph,
  TrophyHistoryGlyph,
  XpBoltGlyph,
} from '@/components/Icons';
import { MiniGameArena } from '@/components/MiniGameArena';
import { QuizStage } from '@/components/QuizStage';
import { ResultReport } from '@/components/ResultReport';
import { StudioSetup } from '@/components/StudioSetup';
import { ThemeSettingsDialog } from '@/components/ThemeSettingsDialog';
import { BLUEPRINT_PRESETS } from '@/lib/presets';
import {
  applySessionToStreak,
  getDefaultStreakState,
  normalizeStreakForToday,
} from '@/lib/quiz-helpers';
import { playCue } from '@/lib/sound';
import type {
  AnswerRecord,
  CountMode,
  DifficultyLevel,
  GameInterval,
  OptionCount,
  OptionKey,
  QuizBundle,
  SessionResult,
  StreakState,
  ThemePreference,
  TopicBreakdown,
  TrackUnit,
} from '@/lib/types';

type ActiveView = 'studio' | 'explore' | 'history' | 'quiz' | 'game' | 'report';

const STORAGE_THEME = 'kisimain-color-scheme';
const STORAGE_HISTORY = 'kisimain-history-v1';
const STORAGE_STREAK = 'kisimain-streak-v1';
const STORAGE_API_KEY = 'kisimain-gemini-key';
const STORAGE_MODEL = 'kisimain-gemini-model';

function applyThemeMeta(pref: ThemePreference) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute('content', pref === 'system' ? 'light dark' : pref);
  }
}

export default function HomePage() {
  const [view, setView] = useState<ActiveView>('studio');
  const [theme, setTheme] = useState<ThemePreference>('light');
  const [systemIsDark, setSystemIsDark] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [serverGeminiConfigured, setServerGeminiConfigured] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('gemini-4-hydrogen');

  // Studio blueprint & options state.
  const defaultPreset = BLUEPRINT_PRESETS[0];
  const [activePresetId, setActivePresetId] = useState<string | null>(defaultPreset.id);
  const [blueprint, setBlueprint] = useState(defaultPreset.blueprint);
  const [countMode, setCountMode] = useState<CountMode>('auto_1x');
  const [manualCount, setManualCount] = useState(6);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(defaultPreset.defaultDifficulty);
  const [gameInterval, setGameInterval] = useState<GameInterval>(2);
  const [optionCount, setOptionCount] = useState<OptionCount>(defaultPreset.defaultOptions);

  // Generation loading / error states.
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingStage, setLoadingStage] = useState('Membaca indikator kisi-kisi...');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [canFallbackDemo, setCanFallbackDemo] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  // Active session state.
  const [bundle, setBundle] = useState<QuizBundle | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [quizPoints, setQuizPoints] = useState(0);
  const [gamePoints, setGamePoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [gameCycle, setGameCycle] = useState(0);
  const [lastXpEarned, setLastXpEarned] = useState(0);

  const [history, setHistory] = useState<SessionResult[]>([]);
  const [dailyStreak, setDailyStreak] = useState<StreakState>(getDefaultStreakState);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    setSystemIsDark(mq.matches);
    const onMqChange = (e: MediaQueryListEvent) => setSystemIsDark(e.matches);
    mq.addEventListener('change', onMqChange);

    try {
      const savedTheme = localStorage.getItem(STORAGE_THEME);
      if (savedTheme === 'light' || savedTheme === 'dark') {
        setTheme(savedTheme);
        applyThemeMeta(savedTheme);
      } else {
        // Default to crisp light white appearance unless user switches or picks system.
        setTheme('light');
        applyThemeMeta('light');
      }

      const savedKey = localStorage.getItem(STORAGE_API_KEY) || '';
      setApiKey(savedKey);

      const savedModel = localStorage.getItem(STORAGE_MODEL);
      if (savedModel === 'gemini-4-hydrogen' || savedModel === 'gemini-3.5-flash-lite') {
        setModel(savedModel);
      }

      const rawHistory = localStorage.getItem(STORAGE_HISTORY);
      if (rawHistory) {
        const parsed = JSON.parse(rawHistory) as SessionResult[];
        if (Array.isArray(parsed)) setHistory(parsed);
      }

      const rawStreak = localStorage.getItem(STORAGE_STREAK);
      if (rawStreak) {
        const parsedStreak = JSON.parse(rawStreak) as StreakState;
        if (parsedStreak && typeof parsedStreak.currentStreak === 'number') {
          setDailyStreak(normalizeStreakForToday(parsedStreak));
        }
      }
    } catch {
      // Ignore blocked storage gracefully.
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_THEME) {
        const next: ThemePreference =
          e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : 'system';
        setTheme(next);
        applyThemeMeta(next);
      }
    };
    window.addEventListener('storage', onStorage);

    fetch('/api/status')
      .then((res) => res.json())
      .then((data: { serverGeminiConfigured?: boolean }) => {
        setServerGeminiConfigured(Boolean(data.serverGeminiConfigured));
      })
      .catch(() => {});

    return () => {
      mq.removeEventListener('change', onMqChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const handleThemeChange = useCallback((next: ThemePreference) => {
    setTheme(next);
    applyThemeMeta(next);
    try {
      if (next === 'system') {
        localStorage.removeItem(STORAGE_THEME);
      } else {
        localStorage.setItem(STORAGE_THEME, next);
      }
    } catch {
      // Ignore storage write errors.
    }
  }, []);

  const renderedIsDark = theme === 'dark' || (theme === 'system' && systemIsDark);

  const handleQuickThemeToggle = () => {
    handleThemeChange(renderedIsDark ? 'light' : 'dark');
  };

  const handleSaveApiKey = (nextKey: string) => {
    setApiKey(nextKey);
    try {
      if (nextKey) localStorage.setItem(STORAGE_API_KEY, nextKey);
      else localStorage.removeItem(STORAGE_API_KEY);
    } catch {
      // Ignore storage errors.
    }
  };

  const handleModelChange = (nextModel: string) => {
    setModel(nextModel);
    try {
      localStorage.setItem(STORAGE_MODEL, nextModel);
    } catch {
      // Ignore storage errors.
    }
  };

  const handleDailyGoalChange = (goal: number) => {
    setDailyStreak((prev) => {
      const updated = { ...prev, dailyGoalXp: goal };
      try {
        localStorage.setItem(STORAGE_STREAK, JSON.stringify(updated));
      } catch {
        // Ignore storage errors.
      }
      return updated;
    });
  };

  const handleSelectPreset = (presetId: string) => {
    const found = BLUEPRINT_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setActivePresetId(found.id);
    setBlueprint(found.blueprint);
    setDifficulty(found.defaultDifficulty);
    setOptionCount(found.defaultOptions);
    setErrorMessage(null);
  };

  const startSessionWithBundle = (nextBundle: QuizBundle) => {
    setBundle(nextBundle);
    setCurrentIndex(0);
    setAnswers([]);
    setQuizPoints(0);
    setGamePoints(0);
    setStreak(0);
    setBestStreak(0);
    setGameCycle(0);
    setLastXpEarned(0);
    setView('quiz');
  };

  const runGeneration = async (payloadBody: Record<string, unknown>, returnToStudioOnError = true) => {
    setErrorMessage(null);
    setCanFallbackDemo(false);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsGenerating(true);
    setLoadingStage('Memetakan indikator materi ke butir soal ABC...');

    const stageTimer = window.setTimeout(() => {
      setLoadingStage('Menyusun pembahasan dan selingan mini-game...');
    }, 1500);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          ...payloadBody,
          apiKey: apiKey || undefined,
          model,
        }),
      });

      const payload = (await res.json()) as QuizBundle & { error?: string; canFallbackDemo?: boolean };
      if (!res.ok) {
        setErrorMessage(payload.error || 'Terjadi kendala saat membuat paket soal.');
        setCanFallbackDemo(Boolean(payload.canFallbackDemo));
        if (returnToStudioOnError) setView('studio');
        return;
      }

      startSessionWithBundle(payload);
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      setErrorMessage('Koneksi terputus saat membuat soal. Kamu bisa mencoba lagi atau memakai Mode Demo Lokal.');
      setCanFallbackDemo(true);
    } finally {
      window.clearTimeout(stageTimer);
      setIsGenerating(false);
    }
  };

  const handleGenerateFromStudio = async (forceDemo = false) => {
    if (blueprint.trim().length < 6) {
      setErrorMessage('Tuliskan kisi-kisi minimal 6 karakter atau pilih contoh kisi-kisi.');
      return;
    }
    await runGeneration({
      blueprint,
      countMode,
      questionCount: manualCount,
      difficulty,
      optionCount,
      forceDemo,
    });
  };

  const handleStartUnit = async (unit: TrackUnit) => {
    setBlueprint(unit.blueprint);
    setDifficulty(unit.difficulty);
    setOptionCount(unit.optionCount);
    setActivePresetId(null);
    await runGeneration(
      {
        blueprint: unit.blueprint,
        countMode: 'auto_1x',
        difficulty: unit.difficulty,
        optionCount: unit.optionCount,
        customTitle: unit.title,
        unitId: unit.id,
      },
      false
    );
  };

  const handleStartCustomTopic = async (topic: string, requestedCount: number) => {
    const generatedOutline = [
      `1. Konsep dasar dan definisi utama ${topic}`,
      `2. Penerapan dan contoh kasus ${topic}`,
      `3. Hubungan sebab-akibat dan kesalahan umum pada ${topic}`,
      `4. Analisis soal latihan tingkat lanjut tentang ${topic}`,
    ].join('\n');
    setBlueprint(generatedOutline);
    await runGeneration(
      {
        blueprint: generatedOutline,
        countMode: 'manual',
        questionCount: requestedCount,
        difficulty: 'menengah',
        optionCount: 4,
        customTitle: `Materi: ${topic}`,
      },
      false
    );
  };

  const handleCancelGenerate = () => {
    abortRef.current?.abort();
    setIsGenerating(false);
  };

  const computeTopicStats = useCallback(
    (finalAnswers: AnswerRecord[], activeBundle: QuizBundle): TopicBreakdown[] => {
      const map = new Map<string, { correct: number; total: number }>();
      for (const q of activeBundle.questions) {
        const entry = map.get(q.topicTag) ?? { correct: 0, total: 0 };
        entry.total += 1;
        const ans = finalAnswers.find((a) => a.questionId === q.id);
        if (ans?.isCorrect) entry.correct += 1;
        map.set(q.topicTag, entry);
      }
      return Array.from(map.entries()).map(([topic, stats]) => ({
        topic,
        correct: stats.correct,
        total: stats.total,
      }));
    },
    []
  );

  const finalizeSession = useCallback(
    (finalAnswers: AnswerRecord[], finalQuizPts: number, finalGamePts: number, finalBestStreak: number) => {
      if (!bundle) return;
      playCue('victory', soundEnabled);
      const stats = computeTopicStats(finalAnswers, bundle);
      const correctCount = finalAnswers.filter((a) => a.isCorrect).length;
      const xpEarned = Math.max(20, Math.round((finalQuizPts + finalGamePts) / 10) + correctCount * 5);
      setLastXpEarned(xpEarned);

      setDailyStreak((prev) => {
        const updated = applySessionToStreak(prev, xpEarned, bundle.unitId);
        try {
          localStorage.setItem(STORAGE_STREAK, JSON.stringify(updated));
        } catch {
          // Ignore storage quota errors.
        }
        return updated;
      });

      const entry: SessionResult = {
        id: `sesi-${Date.now()}`,
        title: bundle.title,
        completedAt: new Date().toISOString(),
        source: bundle.source,
        difficulty,
        totalQuestions: bundle.questions.length,
        correctAnswers: correctCount,
        quizPoints: finalQuizPts,
        gamePoints: finalGamePts,
        totalPoints: finalQuizPts + finalGamePts,
        xpEarned,
        bestStreak: finalBestStreak,
        topicStats: stats,
        blueprintText: blueprint,
      };
      setHistory((prev) => {
        const updated = [entry, ...prev].slice(0, 20);
        try {
          localStorage.setItem(STORAGE_HISTORY, JSON.stringify(updated));
        } catch {
          // Ignore storage quota errors.
        }
        return updated;
      });
      setView('report');
    },
    [bundle, blueprint, difficulty, soundEnabled, computeTopicStats]
  );

  const handleAnswerSubmit = (selectedKey: OptionKey) => {
    if (!bundle) return;
    const q = bundle.questions[currentIndex];
    if (answers.some((a) => a.questionId === q.id)) return;

    const isCorrect = selectedKey === q.correctKey;
    const nextStreak = isCorrect ? streak + 1 : 0;
    const nextBest = Math.max(bestStreak, nextStreak);
    const earned = isCorrect ? 100 + (nextStreak >= 2 ? 20 : 0) : 0;

    playCue(isCorrect ? 'correct' : 'wrong', soundEnabled);
    setStreak(nextStreak);
    setBestStreak(nextBest);
    setQuizPoints((p) => p + earned);
    setAnswers((prev) => [
      ...prev,
      {
        questionId: q.id,
        topicTag: q.topicTag,
        selectedKey,
        correctKey: q.correctKey,
        isCorrect,
        pointsEarned: earned,
      },
    ]);
  };

  const handleAdvanceNext = () => {
    if (!bundle) return;
    const isLast = currentIndex + 1 >= bundle.questions.length;
    if (isLast) {
      finalizeSession(answers, quizPoints, gamePoints, bestStreak);
      return;
    }

    const shouldPlayGame = gameInterval > 0 && (currentIndex + 1) % gameInterval === 0;
    if (shouldPlayGame) {
      playCue('gameStart', soundEnabled);
      setView('game');
    } else {
      setCurrentIndex((i) => i + 1);
    }
  };

  const handleCompleteGame = (bonusPoints: number) => {
    setGamePoints((p) => p + bonusPoints);
    setGameCycle((c) => c + 1);
    setCurrentIndex((i) => i + 1);
    setView('quiz');
  };

  const topicStats = useMemo(() => {
    if (!bundle) return [];
    return computeTopicStats(answers, bundle);
  }, [bundle, answers, computeTopicStats]);

  const hasActiveAiKey = Boolean(apiKey.trim() || serverGeminiConfigured);
  const inFocusedArena = view === 'quiz' || view === 'game';
  const navSelection = view === 'explore' ? 'explore' : view === 'history' ? 'history' : 'studio';

  return (
    <div className="shell-frame">
      {!inFocusedArena ? (
        <aside className="left-rail" aria-label="Menu navigasi aplikasi">
          <div>
            <button
              type="button"
              className="brand-btn"
              onClick={() => setView('studio')}
              aria-label="KisiMain, beranda"
            >
              <BrandEmblem />
              <span>KisiMain</span>
            </button>

            <p className="rail-group-label">Belajar</p>
            <nav className="rail-nav-list" aria-label="Menu utama">
              <button
                type="button"
                className="rail-nav-btn"
                aria-current={navSelection === 'studio' ? 'page' : undefined}
                onClick={() => setView('studio')}
              >
                <span className="rail-nav-left">
                  <BlueprintGlyph />
                  <span>Kisi-Kisi Guru</span>
                </span>
              </button>

              <button
                type="button"
                className="rail-nav-btn"
                aria-current={navSelection === 'explore' ? 'page' : undefined}
                onClick={() => setView('explore')}
              >
                <span className="rail-nav-left">
                  <CompassPathGlyph />
                  <span>Jelajah Materi</span>
                </span>
              </button>

              <button
                type="button"
                className="rail-nav-btn"
                aria-current={navSelection === 'history' ? 'page' : undefined}
                onClick={() => setView('history')}
              >
                <span className="rail-nav-left">
                  <TrophyHistoryGlyph />
                  <span>Streak &amp; Riwayat</span>
                </span>
                {history.length > 0 ? <span className="rail-badge">{history.length}</span> : null}
              </button>
            </nav>
          </div>

          <div className="soft-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--ink-secondary)' }}>
                Target Harian
              </span>
              <span className="mono-num" style={{ fontSize: '0.82rem', fontWeight: 800 }}>
                {dailyStreak.todayXp}/{dailyStreak.dailyGoalXp} XP
              </span>
            </div>
            <div className="meter-track">
              <div
                className="meter-fill"
                style={{
                  width: `${Math.min(100, Math.round((dailyStreak.todayXp / Math.max(1, dailyStreak.dailyGoalXp)) * 100))}%`,
                }}
              />
            </div>
          </div>
        </aside>
      ) : null}

      <div className="workspace-col">
        {!inFocusedArena ? (
          <header className="status-topbar">
            <div className="status-topbar-inner">
              <div className="mobile-brand-wrap">
                <button
                  type="button"
                  className="brand-btn"
                  onClick={() => setView('studio')}
                  aria-label="KisiMain, beranda"
                >
                  <BrandEmblem size={30} />
                  <span>KisiMain</span>
                </button>
              </div>

              <div className="status-pills">
                <button
                  type="button"
                  className={`stat-chip mono-num ${dailyStreak.currentStreak > 0 ? 'stat-chip-streak-active' : ''}`}
                  onClick={() => setView('history')}
                  aria-label={`Streak ${dailyStreak.currentStreak} hari`}
                >
                  <FlameGlyph active={dailyStreak.currentStreak > 0} size={18} />
                  <span>{dailyStreak.currentStreak} Hari</span>
                </button>

                <button
                  type="button"
                  className="stat-chip stat-chip-xp mono-num"
                  onClick={() => setView('history')}
                  aria-label={`Total ${dailyStreak.totalXp} XP`}
                >
                  <XpBoltGlyph size={18} />
                  <span>{dailyStreak.totalXp} XP</span>
                </button>

                <button
                  type="button"
                  className="duo-btn duo-btn-icon"
                  onClick={handleQuickThemeToggle}
                  aria-label={renderedIsDark ? 'Ganti ke tema putih terang' : 'Ganti ke tema gelap'}
                  title={renderedIsDark ? 'Ganti ke tema putih terang' : 'Ganti ke tema gelap'}
                >
                  {renderedIsDark ? <SunGlyph /> : <MoonGlyph />}
                </button>

                <button
                  type="button"
                  className="duo-btn"
                  style={{ minHeight: '44px', padding: '0.4rem 0.72rem' }}
                  onClick={() => setSettingsOpen(true)}
                  aria-label="Pengaturan"
                >
                  <SlidersGlyph size={17} />
                  <span className="hide-xs-label">Pengaturan</span>
                </button>
              </div>
            </div>
          </header>
        ) : null}

        <main id="main-content" tabIndex={-1} className="main-stage">
          {view === 'studio' ? (
            <StudioSetup
              blueprint={blueprint}
              onBlueprintChange={(val) => {
                setBlueprint(val);
                setActivePresetId(null);
              }}
              countMode={countMode}
              onCountModeChange={setCountMode}
              manualCount={manualCount}
              onManualCountChange={setManualCount}
              difficulty={difficulty}
              onDifficultyChange={setDifficulty}
              gameInterval={gameInterval}
              onGameIntervalChange={setGameInterval}
              optionCount={optionCount}
              onOptionCountChange={setOptionCount}
              activePresetId={activePresetId}
              onSelectPreset={handleSelectPreset}
              isGenerating={isGenerating}
              loadingStage={loadingStage}
              errorMessage={errorMessage}
              canFallbackDemo={canFallbackDemo}
              onSubmitGenerate={handleGenerateFromStudio}
              onCancelGenerate={handleCancelGenerate}
              hasActiveAiKey={hasActiveAiKey}
              onOpenSettings={() => setSettingsOpen(true)}
            />
          ) : null}

          {view === 'explore' ? (
            <>
              {errorMessage ? (
                <div className="status-banner status-banner-error" role="alert" style={{ marginBottom: '1rem' }}>
                  <div style={{ flex: '1 1 240px' }}>
                    <p style={{ fontWeight: 700, color: 'var(--danger-text)' }}>Gagal menyiapkan materi</p>
                    <p style={{ fontSize: '0.9rem', marginTop: '0.2rem' }}>{errorMessage}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button type="button" className="duo-btn" onClick={() => setSettingsOpen(true)}>
                      Cek Pengaturan
                    </button>
                    <button type="button" className="duo-btn" onClick={() => setErrorMessage(null)}>
                      Tutup
                    </button>
                  </div>
                </div>
              ) : null}
              <ExploreTracks
                completedUnitIds={dailyStreak.completedUnitIds}
                isGenerating={isGenerating}
                onStartUnit={handleStartUnit}
                onStartCustomTopic={handleStartCustomTopic}
              />
            </>
          ) : null}

          {view === 'history' ? (
            <HistoryView
              streak={dailyStreak}
              sessions={history}
              onLoadBlueprint={(bp) => {
                setActivePresetId(null);
                setBlueprint(bp);
                setCountMode('auto_1x');
                setView('studio');
              }}
              onClearHistory={() => {
                setHistory([]);
                try {
                  localStorage.removeItem(STORAGE_HISTORY);
                } catch {
                  // Ignore storage errors.
                }
              }}
              onGoStudio={() => setView('studio')}
              onGoExplore={() => setView('explore')}
            />
          ) : null}

          {view === 'quiz' && bundle ? (
            <QuizStage
              bundle={bundle}
              currentIndex={currentIndex}
              answers={answers}
              gameInterval={gameInterval}
              quizPoints={quizPoints}
              gamePoints={gamePoints}
              streak={streak}
              soundEnabled={soundEnabled}
              onToggleSound={() => setSoundEnabled((s) => !s)}
              onAnswerSubmit={handleAnswerSubmit}
              onAdvanceNext={handleAdvanceNext}
              onRequestExit={() => setView('studio')}
            />
          ) : null}

          {view === 'game' && bundle ? (
            <MiniGameArena
              bundle={bundle}
              gameCycle={gameCycle}
              nextQuestionNumber={currentIndex + 2}
              soundEnabled={soundEnabled}
              onToggleSound={() => setSoundEnabled((s) => !s)}
              onCompleteGame={handleCompleteGame}
            />
          ) : null}

          {view === 'report' && bundle ? (
            <ResultReport
              bundle={bundle}
              answers={answers}
              quizPoints={quizPoints}
              gamePoints={gamePoints}
              xpEarned={lastXpEarned}
              currentStreak={dailyStreak.currentStreak}
              bestStreak={bestStreak}
              topicStats={topicStats}
              onRetryWeakTopics={(weakTopics) => {
                setActivePresetId(null);
                setBlueprint(weakTopics.map((t, i) => `${i + 1}. ${t}`).join('\n'));
                setCountMode('auto_1x');
                setView('studio');
              }}
              onReplaySameSet={() => startSessionWithBundle(bundle)}
              onBackToStudio={() => setView('studio')}
              onGoExplore={() => setView('explore')}
            />
          ) : null}
        </main>
      </div>

      {!inFocusedArena ? (
        <nav className="mobile-bottom-nav" aria-label="Menu bawah mobile">
          <button
            type="button"
            className="mobile-tab-btn"
            aria-current={navSelection === 'studio' ? 'page' : undefined}
            onClick={() => setView('studio')}
          >
            <BlueprintGlyph size={20} />
            <span>Kisi-Kisi</span>
          </button>
          <button
            type="button"
            className="mobile-tab-btn"
            aria-current={navSelection === 'explore' ? 'page' : undefined}
            onClick={() => setView('explore')}
          >
            <CompassPathGlyph size={20} />
            <span>Materi</span>
          </button>
          <button
            type="button"
            className="mobile-tab-btn"
            aria-current={navSelection === 'history' ? 'page' : undefined}
            onClick={() => setView('history')}
          >
            <TrophyHistoryGlyph size={20} />
            <span>Streak</span>
          </button>
        </nav>
      ) : null}

      <ThemeSettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        theme={theme}
        onThemeChange={handleThemeChange}
        apiKey={apiKey}
        onSaveApiKey={handleSaveApiKey}
        model={model}
        onModelChange={handleModelChange}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((s) => !s)}
        dailyGoalXp={dailyStreak.dailyGoalXp}
        onDailyGoalChange={handleDailyGoalChange}
        serverGeminiConfigured={serverGeminiConfigured}
      />
    </div>
  );
}
