'use client';

import React, { useEffect, useState } from 'react';
import type { AnswerRecord, GameInterval, OptionKey, QuizBundle } from '@/lib/types';
import { CheckGlyph, CrossGlyph, FlameGlyph, VolumeGlyph } from './Icons';

interface QuizStageProps {
  bundle: QuizBundle;
  currentIndex: number;
  answers: AnswerRecord[];
  gameInterval: GameInterval;
  quizPoints: number;
  gamePoints: number;
  streak: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onAnswerSubmit: (selectedKey: OptionKey) => void;
  onAdvanceNext: () => void;
  onRequestExit: () => void;
}

export function QuizStage({
  bundle,
  currentIndex,
  answers,
  gameInterval,
  quizPoints,
  gamePoints,
  streak,
  soundEnabled,
  onToggleSound,
  onAnswerSubmit,
  onAdvanceNext,
  onRequestExit,
}: QuizStageProps) {
  const question = bundle.questions[currentIndex];
  const existingAnswer = answers.find((a) => a.questionId === question.id);
  const [selectedKey, setSelectedKey] = useState<OptionKey | null>(existingAnswer?.selectedKey ?? null);
  const [confirmExit, setConfirmExit] = useState(false);

  useEffect(() => {
    setSelectedKey(existingAnswer?.selectedKey ?? null);
  }, [currentIndex, existingAnswer?.selectedKey]);

  const willTriggerGameNext =
    gameInterval > 0 &&
    (currentIndex + 1) % gameInterval === 0 &&
    currentIndex + 1 < bundle.questions.length;

  const isLastQuestion = currentIndex + 1 >= bundle.questions.length;
  const completedCount = existingAnswer ? currentIndex + 1 : currentIndex;
  const progressPct = Math.round((completedCount / Math.max(1, bundle.questions.length)) * 100);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const upper = e.key.toUpperCase();
      const allowed = question.options.map((o) => o.key);

      if (!existingAnswer) {
        if (allowed.includes(upper as OptionKey)) {
          e.preventDefault();
          setSelectedKey(upper as OptionKey);
          return;
        }
        const num = Number(e.key);
        if (num >= 1 && num <= allowed.length) {
          e.preventDefault();
          setSelectedKey(allowed[num - 1]);
          return;
        }
        if (e.key === 'Enter' && selectedKey) {
          e.preventDefault();
          onAnswerSubmit(selectedKey);
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        onAdvanceNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [existingAnswer, selectedKey, question.options, onAnswerSubmit, onAdvanceNext]);

  const questionsUntilGame =
    gameInterval > 0 && !isLastQuestion
      ? gameInterval - (currentIndex % gameInterval) - 1
      : null;

  return (
    <div className="arena-wrap">
      <div className="arena-top-bar">
        {!confirmExit ? (
          <button
            type="button"
            className="duo-btn duo-btn-icon"
            onClick={() => setConfirmExit(true)}
            aria-label="Keluar dari sesi latihan"
          >
            <CrossGlyph />
          </button>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
            <button type="button" className="duo-btn duo-btn-danger" onClick={onRequestExit}>
              Keluar
            </button>
            <button type="button" className="duo-btn" onClick={() => setConfirmExit(false)}>
              Lanjut
            </button>
          </div>
        )}

        <div
          className="duo-progress-track"
          role="progressbar"
          aria-label="Progres latihan soal"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="duo-progress-fill" style={{ width: `${Math.max(4, progressPct)}%` }} />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <span
            className={`stat-chip mono-num ${streak >= 2 ? 'stat-chip-streak-active' : ''}`}
            aria-label={`Kombo benar ${streak}`}
          >
            <FlameGlyph active={streak >= 2} size={17} />
            x{streak}
          </span>
          <span className="stat-chip stat-chip-xp mono-num">
            {quizPoints + gamePoints} pts
          </span>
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

      {bundle.note ? (
        <div className="status-banner" style={{ marginTop: 0 }}>
          <p style={{ fontSize: '0.86rem' }}>{bundle.note}</p>
        </div>
      ) : null}

      <article className="app-card" aria-labelledby="question-heading">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            flexWrap: 'wrap',
          }}
        >
          <span className="topic-tag">{question.topicTag}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            {questionsUntilGame !== null ? (
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--gold-text)' }}>
                {questionsUntilGame === 0
                  ? 'Mini-game setelah nomor ini'
                  : `${questionsUntilGame} soal lagi ke mini-game`}
              </span>
            ) : null}
            <span className="mono-num" style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--ink-secondary)' }}>
              {currentIndex + 1} / {bundle.questions.length}
            </span>
          </div>
        </div>

        <h1 id="question-heading" className="question-stem">
          {question.question}
        </h1>

        <div className="options-list" role="radiogroup" aria-label="Pilihan jawaban">
          {question.options.map((opt) => {
            const isSelected = selectedKey === opt.key;
            const isAnswered = Boolean(existingAnswer);
            let verdict: 'correct' | 'wrong' | undefined;
            if (isAnswered) {
              if (opt.key === question.correctKey) verdict = 'correct';
              else if (existingAnswer?.selectedKey === opt.key) verdict = 'wrong';
            }

            return (
              <button
                key={opt.key}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={isAnswered}
                className="option-btn"
                data-selected={!isAnswered && isSelected ? 'true' : undefined}
                data-verdict={verdict}
                onClick={() => setSelectedKey(opt.key)}
              >
                <span className="option-left">
                  <span className="keycap">{opt.key}</span>
                  <span className="option-text">{opt.text}</span>
                </span>

                {verdict === 'correct' ? (
                  <span className="verdict-badge" style={{ color: 'var(--green-text)' }}>
                    <CheckGlyph size={17} />
                    Benar
                  </span>
                ) : null}
                {verdict === 'wrong' ? (
                  <span className="verdict-badge" style={{ color: 'var(--danger-text)' }}>
                    <CrossGlyph size={17} />
                    Pilihanmu
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        {!existingAnswer ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              flexWrap: 'wrap',
              marginTop: '1.4rem',
            }}
          >
            <p className="field-hint" style={{ marginTop: 0 }}>
              Pintasan: tekan A sampai {question.options[question.options.length - 1].key}, lalu Enter.
            </p>
            <button
              type="button"
              className="duo-btn duo-btn-green"
              disabled={!selectedKey}
              onClick={() => selectedKey && onAnswerSubmit(selectedKey)}
              style={{ minWidth: '185px' }}
            >
              Periksa Jawaban
            </button>
          </div>
        ) : null}
      </article>

      {existingAnswer ? (
        <div
          className={`verdict-tray ${existingAnswer.isCorrect ? 'verdict-tray-correct' : 'verdict-tray-wrong'}`}
          role="status"
          aria-live="polite"
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
            <span
              className="verdict-badge"
              style={{
                color: existingAnswer.isCorrect ? 'var(--green-text)' : 'var(--danger-text)',
                fontSize: '1.05rem',
              }}
            >
              {existingAnswer.isCorrect ? <CheckGlyph /> : <CrossGlyph />}
              {existingAnswer.isCorrect
                ? `Hebat! Jawaban benar (+${existingAnswer.pointsEarned} poin)`
                : `Kurang tepat. Jawaban yang benar adalah ${question.correctKey}`}
            </span>

            <button
              type="button"
              className={`duo-btn ${
                willTriggerGameNext
                  ? 'duo-btn-gold'
                  : existingAnswer.isCorrect
                    ? 'duo-btn-green'
                    : 'duo-btn-danger'
              }`}
              onClick={onAdvanceNext}
            >
              {willTriggerGameNext
                ? 'Mainkan Mini-Game Selingan'
                : isLastQuestion
                  ? 'Lihat Rapor & Klaim XP'
                  : `Lanjut ke Soal ${currentIndex + 2}`}
            </button>
          </div>
          <p style={{ fontSize: '0.96rem', fontWeight: 500 }}>{question.explanation}</p>
          <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', fontWeight: 700 }}>
            Catatan ingat: {question.memoryTip}
          </p>
        </div>
      ) : null}
    </div>
  );
}
