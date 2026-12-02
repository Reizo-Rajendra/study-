'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { playCue } from '@/lib/sound';
import type { CatchRound, FlashStatement, MatchPair, QuizBundle } from '@/lib/types';
import { CheckGlyph, CrossGlyph, PauseGlyph, PlayGlyph, VolumeGlyph } from './Icons';

interface MiniGameArenaProps {
  bundle: QuizBundle;
  gameCycle: number;
  nextQuestionNumber: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onCompleteGame: (bonusPoints: number) => void;
}

function rotateSlice<T>(items: T[], offset: number, count: number): T[] {
  if (items.length === 0) return [];
  const result: T[] = [];
  for (let i = 0; i < Math.min(count, items.length); i++) {
    result.push(items[(offset + i) % items.length]);
  }
  return result;
}

function deterministicShuffle<T>(arr: T[], seed: number): T[] {
  const copy = [...arr];
  let s = seed + 17;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function MiniGameArena({
  bundle,
  gameCycle,
  nextQuestionNumber,
  soundEnabled,
  onToggleSound,
  onCompleteGame,
}: MiniGameArenaProps) {
  const mode = gameCycle % 3;
  const modeRound = Math.floor(gameCycle / 3);

  return (
    <div className="arena-wrap">
      {mode === 0 ? (
        <FlashTrueFalseGame
          items={rotateSlice(bundle.trueFalseBank, modeRound * 4, 4)}
          gameNumber={gameCycle + 1}
          nextQuestionNumber={nextQuestionNumber}
          soundEnabled={soundEnabled}
          onToggleSound={onToggleSound}
          onFinish={onCompleteGame}
        />
      ) : mode === 1 ? (
        <ConceptMatchGame
          pairs={rotateSlice(bundle.matchPairs, modeRound * 4, 4)}
          gameNumber={gameCycle + 1}
          nextQuestionNumber={nextQuestionNumber}
          soundEnabled={soundEnabled}
          onToggleSound={onToggleSound}
          onFinish={onCompleteGame}
        />
      ) : (
        <ConceptCatchGame
          rounds={rotateSlice(bundle.catchRounds, modeRound * 3, 3)}
          gameNumber={gameCycle + 1}
          nextQuestionNumber={nextQuestionNumber}
          soundEnabled={soundEnabled}
          onToggleSound={onToggleSound}
          onFinish={onCompleteGame}
        />
      )}
    </div>
  );
}

interface SubGameProps {
  gameNumber: number;
  nextQuestionNumber: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onFinish: (points: number) => void;
}

function FlashTrueFalseGame({
  items,
  gameNumber,
  nextQuestionNumber,
  soundEnabled,
  onToggleSound,
  onFinish,
}: SubGameProps & { items: FlashStatement[] }) {
  const [index, setIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(25);
  const [isPaused, setIsPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [done, setDone] = useState(items.length === 0);

  useEffect(() => {
    if (done || isPaused || feedback !== null) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setDone(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [done, isPaused, feedback]);

  const submitChoice = useCallback(
    (choice: boolean) => {
      if (done || isPaused || feedback !== null) return;
      const current = items[index];
      if (!current) return;
      const ok = choice === current.isTrue;
      if (ok) {
        playCue('correct', soundEnabled);
        setScore((s) => s + 30);
        setCorrectCount((c) => c + 1);
        setFeedback({ ok: true, text: `Tepat! +30 poin. ${current.correction}` });
      } else {
        playCue('wrong', soundEnabled);
        setFeedback({ ok: false, text: `Kurang tepat. ${current.correction}` });
      }
    },
    [done, isPaused, feedback, items, index, soundEnabled]
  );

  useEffect(() => {
    if (feedback === null) return;
    const t = window.setTimeout(() => {
      setFeedback(null);
      if (index + 1 >= items.length) {
        setDone(true);
      } else {
        setIndex((i) => i + 1);
      }
    }, 1300);
    return () => window.clearTimeout(t);
  }, [feedback, index, items.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const lower = e.key.toLowerCase();
      if (!done && feedback === null && !isPaused) {
        if (lower === 'f' || e.key === 'ArrowLeft') {
          e.preventDefault();
          submitChoice(true);
        } else if (lower === 'j' || e.key === 'ArrowRight') {
          e.preventDefault();
          submitChoice(false);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [done, feedback, isPaused, submitChoice]);

  const current = items[index];

  return (
    <section className="game-arena" aria-labelledby="tf-game-title">
      <div className="game-header">
        <div>
          <span className="topic-tag">Selingan Mini-Game #{gameNumber}</span>
          <h1 id="tf-game-title" style={{ fontSize: '1.45rem', fontWeight: 800, marginTop: '0.45rem' }}>
            Kilat Benar atau Salah
          </h1>
          <p style={{ fontSize: '0.92rem', color: 'var(--ink-secondary)' }}>
            Nilai cepat pernyataan dari kisi-kisimu sebelum waktu habis.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <div className="stat-chip mono-num">Waktu: {timeLeft}d</div>
          <div className="stat-chip stat-chip-streak-active mono-num">+{score} poin</div>
          {!done ? (
            <button
              type="button"
              className="duo-btn"
              onClick={() => setIsPaused((p) => !p)}
              aria-pressed={isPaused}
            >
              {isPaused ? <PlayGlyph size={16} /> : <PauseGlyph size={16} />}
              {isPaused ? 'Lanjut' : 'Jeda'}
            </button>
          ) : null}
          <button
            type="button"
            className="duo-btn duo-btn-icon"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Matikan efek suara' : 'Aktifkan efek suara'}
          >
            <VolumeGlyph muted={!soundEnabled} />
          </button>
        </div>
      </div>

      {done ? (
        <div className="soft-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Ronde Kilat Selesai</h2>
          <p>
            Kamu menjawab tepat {correctCount} dari {items.length} pernyataan dan meraih bonus{' '}
            <strong className="mono-num">+{score} poin</strong>.
          </p>
          <div>
            <button type="button" className="duo-btn duo-btn-green" onClick={() => onFinish(score)}>
              Lanjut ke Soal {nextQuestionNumber}
            </button>
          </div>
        </div>
      ) : isPaused ? (
        <div className="tf-arena-card" style={{ alignItems: 'center', textAlign: 'center' }}>
          <p style={{ fontWeight: 700, fontSize: '1.05rem' }}>Mini-game dijeda sementara.</p>
          <button type="button" className="duo-btn duo-btn-blue" onClick={() => setIsPaused(false)}>
            Lanjutkan Ronde
          </button>
        </div>
      ) : (
        <>
          <div className="tf-arena-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--blue-text)' }}>
                Topik: {current?.topicTag}
              </span>
              <span className="mono-num" style={{ fontSize: '0.84rem', fontWeight: 700 }}>
                Kartu {index + 1} / {items.length}
              </span>
            </div>
            <p style={{ fontSize: '1.15rem', fontWeight: 700, lineHeight: 1.45 }}>
              {current?.statement}
            </p>
          </div>

          {feedback ? (
            <div
              className={`status-banner ${feedback.ok ? 'status-banner-success' : 'status-banner-error'}`}
              role="status"
              aria-live="polite"
              style={{ marginTop: 0 }}
            >
              <span className="verdict-badge" style={{ color: feedback.ok ? 'var(--green-text)' : 'var(--danger-text)' }}>
                {feedback.ok ? <CheckGlyph /> : <CrossGlyph />}
                {feedback.text}
              </span>
            </div>
          ) : null}

          <div className="tf-actions">
            <button
              type="button"
              className="duo-btn duo-btn-green tf-btn"
              disabled={feedback !== null}
              onClick={() => submitChoice(true)}
            >
              <span className="keycap">F</span>
              <span>Benar</span>
            </button>
            <button
              type="button"
              className="duo-btn duo-btn-gold tf-btn"
              disabled={feedback !== null}
              onClick={() => submitChoice(false)}
            >
              <span className="keycap">J</span>
              <span>Salah</span>
            </button>
          </div>
        </>
      )}

      {!done ? (
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" className="duo-btn" onClick={() => onFinish(score)}>
            Lewati ke Soal {nextQuestionNumber}
          </button>
        </div>
      ) : null}
    </section>
  );
}

interface MatchCardItem {
  uid: string;
  pairId: string;
  side: 'term' | 'definition';
  text: string;
}

function ConceptMatchGame({
  pairs,
  gameNumber,
  nextQuestionNumber,
  soundEnabled,
  onToggleSound,
  onFinish,
}: SubGameProps & { pairs: MatchPair[] }) {
  const cards = useMemo<MatchCardItem[]>(() => {
    const terms: MatchCardItem[] = pairs.map((p) => ({
      uid: `t-${p.id}`,
      pairId: p.id,
      side: 'term',
      text: p.term,
    }));
    const defs: MatchCardItem[] = pairs.map((p) => ({
      uid: `d-${p.id}`,
      pairId: p.id,
      side: 'definition',
      text: p.definition,
    }));
    return deterministicShuffle([...terms, ...defs], gameNumber * 31 + pairs.length);
  }, [pairs, gameNumber]);

  const [selected, setSelected] = useState<MatchCardItem | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [errorUids, setErrorUids] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [statusMessage, setStatusMessage] = useState('Pilih 1 kartu Istilah lalu pasangkan dengan kartu Makna yang sesuai.');

  const allMatched = matchedIds.length >= pairs.length;
  const bonusScore = matchedIds.length * 35 + (allMatched && mistakes <= 1 ? 25 : 0);

  useEffect(() => {
    if (errorUids.length === 0) return;
    const t = window.setTimeout(() => setErrorUids([]), 650);
    return () => window.clearTimeout(t);
  }, [errorUids]);

  const handleCardClick = (card: MatchCardItem) => {
    if (matchedIds.includes(card.pairId) || errorUids.length > 0) return;
    if (!selected) {
      setSelected(card);
      setStatusMessage(`Kartu dipilih: "${card.text}". Sekarang pilih pasangannya.`);
      return;
    }
    if (selected.uid === card.uid) {
      setSelected(null);
      setStatusMessage('Pilihan dibatalkan.');
      return;
    }
    if (selected.side === card.side) {
      setSelected(card);
      setStatusMessage('Pilih kartu dari jenis berlawanan (Istilah dengan Makna).');
      return;
    }

    if (selected.pairId === card.pairId) {
      playCue('correct', soundEnabled);
      const nextMatched = [...matchedIds, card.pairId];
      setMatchedIds(nextMatched);
      setSelected(null);
      setStatusMessage(
        nextMatched.length >= pairs.length
          ? 'Semua pasangan cocok!'
          : `Cocok! +35 poin (${nextMatched.length}/${pairs.length} pasangan).`
      );
    } else {
      playCue('wrong', soundEnabled);
      setMistakes((m) => m + 1);
      setErrorUids([selected.uid, card.uid]);
      setSelected(null);
      setStatusMessage('Pasangan belum cocok, coba kombinasi lain.');
    }
  };

  return (
    <section className="game-arena" aria-labelledby="match-game-title">
      <div className="game-header">
        <div>
          <span className="topic-tag">Selingan Mini-Game #{gameNumber}</span>
          <h1 id="match-game-title" style={{ fontSize: '1.45rem', fontWeight: 800, marginTop: '0.45rem' }}>
            Jodohkan Konsep Kisi-Kisi
          </h1>
          <p style={{ fontSize: '0.92rem', color: 'var(--ink-secondary)' }}>
            Cocokkan kartu istilah dengan maknanya. Akurasi tinggi memberi +25 poin ekstra.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <div className="stat-chip mono-num">
            Cocok: {matchedIds.length}/{pairs.length}
          </div>
          <div className="stat-chip stat-chip-streak-active mono-num">+{bonusScore} poin</div>
          <button
            type="button"
            className="duo-btn duo-btn-icon"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Matikan efek suara' : 'Aktifkan efek suara'}
          >
            <VolumeGlyph muted={!soundEnabled} />
          </button>
        </div>
      </div>

      <p role="status" aria-live="polite" style={{ fontWeight: 700, fontSize: '0.92rem' }}>
        {statusMessage}
      </p>

      <div className="match-grid">
        {cards.map((card) => {
          const isMatched = matchedIds.includes(card.pairId);
          const isSelected = selected?.uid === card.uid;
          const isError = errorUids.includes(card.uid);

          return (
            <button
              key={card.uid}
              type="button"
              className="match-card"
              disabled={isMatched}
              data-selected={isSelected ? 'true' : undefined}
              data-matched={isMatched ? 'true' : undefined}
              data-error={isError ? 'true' : undefined}
              aria-pressed={isSelected}
              onClick={() => handleCardClick(card)}
            >
              <span
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  color: card.side === 'term' ? 'var(--blue-text)' : 'var(--green-text)',
                }}
              >
                {card.side === 'term' ? 'ISTILAH' : 'MAKNA'}
              </span>
              <span style={{ fontSize: '0.9rem', fontWeight: 600, lineHeight: 1.38 }}>
                {card.text}
              </span>
              {isMatched ? (
                <span className="verdict-badge" style={{ color: 'var(--green-text)', fontSize: '0.78rem' }}>
                  <CheckGlyph size={14} /> Cocok
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', flexWrap: 'wrap' }}>
        {allMatched ? (
          <button type="button" className="duo-btn duo-btn-green" onClick={() => onFinish(bonusScore)}>
            Ambil +{bonusScore} Poin &amp; Lanjut ke Soal {nextQuestionNumber}
          </button>
        ) : (
          <button type="button" className="duo-btn" onClick={() => onFinish(bonusScore)}>
            Lewati ke Soal {nextQuestionNumber}
          </button>
        )}
      </div>
    </section>
  );
}

function ConceptCatchGame({
  rounds,
  gameNumber,
  nextQuestionNumber,
  soundEnabled,
  onToggleSound,
  onFinish,
}: SubGameProps & { rounds: CatchRound[] }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [lane, setLane] = useState<0 | 1 | 2>(1);
  const [dropPct, setDropPct] = useState(8);
  const [isPaused, setIsPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [score, setScore] = useState(0);
  const [roundFeedback, setRoundFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [done, setDone] = useState(rounds.length === 0);

  const laneRef = useRef<0 | 1 | 2>(1);
  laneRef.current = lane;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const currentRound = rounds[roundIdx];

  const laneChips = useMemo(() => {
    if (!currentRound) return [];
    const pool = [
      { text: currentRound.correctChip, isCorrect: true },
      ...currentRound.distractors.slice(0, 2).map((d) => ({ text: d, isCorrect: false })),
    ];
    while (pool.length < 3) {
      pool.push({ text: 'Bukan pilihan ini', isCorrect: false });
    }
    return deterministicShuffle(pool, roundIdx * 47 + gameNumber * 13);
  }, [currentRound, roundIdx, gameNumber]);

  const evaluateCatch = useCallback(
    (chosenLane: 0 | 1 | 2) => {
      if (done || roundFeedback !== null || !currentRound) return;
      const picked = laneChips[chosenLane];
      const ok = Boolean(picked?.isCorrect);
      if (ok) {
        playCue('correct', soundEnabled);
        setScore((s) => s + 40);
        setRoundFeedback({ ok: true, text: `Tertangkap! "${currentRound.correctChip}" (+40 poin).` });
      } else {
        playCue('wrong', soundEnabled);
        setRoundFeedback({
          ok: false,
          text: `Meleset. Jawaban yang tepat adalah "${currentRound.correctChip}".`,
        });
      }
    },
    [done, roundFeedback, currentRound, laneChips, soundEnabled]
  );

  useEffect(() => {
    if (done || isPaused || roundFeedback !== null || reducedMotion || !currentRound) return;
    let rafId = 0;
    let lastTime = performance.now();
    let progress = 8;
    setDropPct(8);

    const step = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      progress += dt * 11.5;
      if (progress >= 74) {
        setDropPct(74);
        evaluateCatch(laneRef.current);
        return;
      }
      setDropPct(progress);
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [done, isPaused, roundFeedback, reducedMotion, roundIdx, currentRound, evaluateCatch]);

  useEffect(() => {
    if (roundFeedback === null) return;
    const t = window.setTimeout(() => {
      setRoundFeedback(null);
      if (roundIdx + 1 >= rounds.length) {
        setDone(true);
      } else {
        setRoundIdx((i) => i + 1);
      }
    }, 1350);
    return () => window.clearTimeout(t);
  }, [roundFeedback, roundIdx, rounds.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (done || isPaused || roundFeedback !== null) return;
      const lower = e.key.toLowerCase();
      if (e.key === 'ArrowLeft' || lower === 'a') {
        e.preventDefault();
        setLane((l) => (l > 0 ? ((l - 1) as 0 | 1 | 2) : 0));
      } else if (e.key === 'ArrowRight' || lower === 'd') {
        e.preventDefault();
        setLane((l) => (l < 2 ? ((l + 1) as 0 | 1 | 2) : 2));
      } else if (e.key === '1' || e.key === '2' || e.key === '3') {
        e.preventDefault();
        const target = (Number(e.key) - 1) as 0 | 1 | 2;
        setLane(target);
        if (reducedMotion) evaluateCatch(target);
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        evaluateCatch(laneRef.current);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [done, isPaused, roundFeedback, reducedMotion, evaluateCatch]);

  return (
    <section className="game-arena" aria-labelledby="catch-game-title">
      <div className="game-header">
        <div>
          <span className="topic-tag">Selingan Mini-Game #{gameNumber}</span>
          <h1 id="catch-game-title" style={{ fontSize: '1.45rem', fontWeight: 800, marginTop: '0.45rem' }}>
            Tangkap Jawaban di Lajur
          </h1>
          <p style={{ fontSize: '0.92rem', color: 'var(--ink-secondary)' }}>
            {reducedMotion
              ? 'Pilih lajur atau ketuk langsung kartu jawaban yang tepat.'
              : 'Geser kolektor ke lajur jawaban yang tepat atau ketuk langsung chip yang turun.'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <div className="stat-chip mono-num">
            Ronde {Math.min(roundIdx + 1, rounds.length)}/{rounds.length}
          </div>
          <div className="stat-chip stat-chip-streak-active mono-num">+{score} poin</div>
          {!done && !reducedMotion ? (
            <button
              type="button"
              className="duo-btn"
              onClick={() => setIsPaused((p) => !p)}
              aria-pressed={isPaused}
            >
              {isPaused ? <PlayGlyph size={16} /> : <PauseGlyph size={16} />}
              {isPaused ? 'Lanjut' : 'Jeda'}
            </button>
          ) : null}
          <button
            type="button"
            className="duo-btn duo-btn-icon"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Matikan efek suara' : 'Aktifkan efek suara'}
          >
            <VolumeGlyph muted={!soundEnabled} />
          </button>
        </div>
      </div>

      {done ? (
        <div className="soft-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Sesi Tangkap Jawaban Selesai</h2>
          <p>
            Total bonus mini-game yang terkumpul: <strong className="mono-num">+{score} poin</strong>.
          </p>
          <div>
            <button type="button" className="duo-btn duo-btn-green" onClick={() => onFinish(score)}>
              Lanjut ke Soal {nextQuestionNumber}
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="soft-card">
            <p style={{ fontSize: '1.04rem', fontWeight: 700 }}>{currentRound?.prompt}</p>
          </div>

          {roundFeedback ? (
            <div
              className={`status-banner ${roundFeedback.ok ? 'status-banner-success' : 'status-banner-error'}`}
              role="status"
              aria-live="polite"
              style={{ marginTop: 0 }}
            >
              <span className="verdict-badge" style={{ color: roundFeedback.ok ? 'var(--green-text)' : 'var(--danger-text)' }}>
                {roundFeedback.ok ? <CheckGlyph /> : <CrossGlyph />}
                {roundFeedback.text}
              </span>
            </div>
          ) : null}

          <div className="catch-board" aria-label="Papan lajur tangkap jawaban">
            {[0, 1, 2].map((lIdx) => {
              const chip = laneChips[lIdx];
              const laneNumber = lIdx as 0 | 1 | 2;
              return (
                <div key={lIdx} className="catch-lane">
                  {chip ? (
                    <button
                      type="button"
                      className="catch-chip"
                      style={{ top: reducedMotion ? '34%' : `${dropPct}%` }}
                      disabled={isPaused || roundFeedback !== null}
                      onClick={() => {
                        setLane(laneNumber);
                        evaluateCatch(laneNumber);
                      }}
                    >
                      {chip.text}
                    </button>
                  ) : null}
                  {lane === laneNumber ? (
                    <div className="catcher-bar" aria-label={`Kolektor aktif di lajur ${lIdx + 1}`}>
                      Kolektor ({lIdx + 1})
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          <div className="catch-controls">
            {[0, 1, 2].map((lIdx) => {
              const laneNumber = lIdx as 0 | 1 | 2;
              return (
                <button
                  key={lIdx}
                  type="button"
                  className={`duo-btn ${lane === laneNumber ? 'duo-btn-blue' : ''}`}
                  aria-pressed={lane === laneNumber}
                  onClick={() => {
                    setLane(laneNumber);
                    if (reducedMotion) evaluateCatch(laneNumber);
                  }}
                >
                  Lajur {lIdx + 1}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="duo-btn duo-btn-green"
              disabled={isPaused || roundFeedback !== null}
              onClick={() => evaluateCatch(lane)}
            >
              Tangkap Lajur {lane + 1} [Spasi]
            </button>
            <button type="button" className="duo-btn" onClick={() => onFinish(score)}>
              Lewati ke Soal {nextQuestionNumber}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
