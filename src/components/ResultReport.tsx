'use client';

import React from 'react';
import type { AnswerRecord, QuizBundle, TopicBreakdown } from '@/lib/types';
import { CheckGlyph, CrossGlyph, FlameGlyph } from './Icons';

interface ResultReportProps {
  bundle: QuizBundle;
  answers: AnswerRecord[];
  quizPoints: number;
  gamePoints: number;
  xpEarned: number;
  currentStreak: number;
  bestStreak: number;
  topicStats: TopicBreakdown[];
  onRetryWeakTopics: (weakTopics: string[]) => void;
  onReplaySameSet: () => void;
  onBackToStudio: () => void;
  onGoExplore: () => void;
}

export function ResultReport({
  bundle,
  answers,
  quizPoints,
  gamePoints,
  xpEarned,
  currentStreak,
  bestStreak,
  topicStats,
  onRetryWeakTopics,
  onReplaySameSet,
  onBackToStudio,
  onGoExplore,
}: ResultReportProps) {
  const correctCount = answers.filter((a) => a.isCorrect).length;
  const accuracyPct = bundle.questions.length > 0
    ? Math.round((correctCount / bundle.questions.length) * 100)
    : 0;
  const weakTopics = topicStats.filter((t) => t.correct < t.total).map((t) => t.topic);

  return (
    <div className="arena-wrap">
      <section className="app-card" aria-labelledby="report-heading">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <span className="topic-tag">Sesi Selesai</span>
          <span className="stat-chip stat-chip-streak-active mono-num">
            <FlameGlyph active={currentStreak > 0} size={17} />
            Streak {currentStreak} Hari · +{xpEarned} XP
          </span>
        </div>

        <h1 id="report-heading" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', fontWeight: 800, marginTop: '0.75rem' }}>
          {bundle.title}
        </h1>
        <p style={{ color: 'var(--ink-secondary)', marginTop: '0.35rem' }}>
          Ringkasan nilai soal pilihan ganda, bonus mini-game, serta penguasaan tiap indikator materi.
        </p>

        <div className="report-summary-grid" style={{ marginTop: '1.25rem' }}>
          <div className="soft-card">
            <p style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-secondary)' }}>Akurasi Soal ABC</p>
            <p className="mono-num" style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: '0.2rem' }}>
              {correctCount}/{bundle.questions.length} ({accuracyPct}%)
            </p>
          </div>
          <div className="soft-card">
            <p style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-secondary)' }}>Total Skor &amp; XP</p>
            <p className="mono-num" style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: '0.2rem' }}>
              +{xpEarned} XP
            </p>
            <p className="mono-num" style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
              Kuis {quizPoints} + Game {gamePoints} pts
            </p>
          </div>
          <div className="soft-card">
            <p style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-secondary)' }}>Kombo Terbaik</p>
            <p className="mono-num" style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: '0.2rem' }}>
              x{bestStreak}
            </p>
          </div>
        </div>

        <div style={{ marginTop: '1.4rem', display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          {weakTopics.length > 0 ? (
            <button
              type="button"
              className="duo-btn duo-btn-gold"
              onClick={() => onRetryWeakTopics(weakTopics)}
            >
              Latih Ulang {weakTopics.length} Topik yang Masih Salah
            </button>
          ) : null}
          <button type="button" className="duo-btn duo-btn-green" onClick={onReplaySameSet}>
            Ulangi Paket Soal Ini
          </button>
          <button type="button" className="duo-btn duo-btn-blue" onClick={onBackToStudio}>
            Masukkan Kisi-Kisi Baru
          </button>
          <button type="button" className="duo-btn" onClick={onGoExplore}>
            Jelajah Materi Lain
          </button>
        </div>
      </section>

      <section className="app-card" aria-labelledby="topic-breakdown-heading">
        <h2 id="topic-breakdown-heading" style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.85rem' }}>
          Peta Penguasaan Indikator
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {topicStats.map((stat) => {
            const pct = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
            const strong = stat.correct === stat.total;
            return (
              <div key={stat.topic} className="soft-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 700 }}>{stat.topic}</span>
                  <span className="mono-num" style={{ fontWeight: 800, color: strong ? 'var(--green-text)' : 'var(--gold-text)' }}>
                    {stat.correct}/{stat.total} ({strong ? 'Kuat' : 'Perlu Ulang'})
                  </span>
                </div>
                <div className="meter-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                  <div
                    className={`meter-fill ${strong ? '' : 'meter-fill-warn'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="app-card" aria-labelledby="review-list-heading">
        <h2 id="review-list-heading" style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.85rem' }}>
          Pembahasan Lengkap
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {bundle.questions.map((q, idx) => {
            const ans = answers.find((a) => a.questionId === q.id);
            const rightOption = q.options.find((o) => o.key === q.correctKey);
            return (
              <details key={q.id} className="soft-card">
                <summary
                  style={{
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    listStyle: 'none',
                  }}
                >
                  <span>
                    Soal {idx + 1}: {q.topicTag}
                  </span>
                  <span
                    className="verdict-badge"
                    style={{ color: ans?.isCorrect ? 'var(--green-text)' : 'var(--danger-text)' }}
                  >
                    {ans?.isCorrect ? <CheckGlyph size={15} /> : <CrossGlyph size={15} />}
                    {ans?.isCorrect ? 'Benar' : `Salah (Jawab: ${ans?.selectedKey ?? '-'})`}
                  </span>
                </summary>
                <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <p style={{ fontWeight: 600 }}>{q.question}</p>
                  <p style={{ fontSize: '0.92rem', color: 'var(--green-text)', fontWeight: 800 }}>
                    Kunci ({q.correctKey}): {rightOption?.text}
                  </p>
                  <p style={{ fontSize: '0.92rem' }}>{q.explanation}</p>
                </div>
              </details>
            );
          })}
        </div>
      </section>
    </div>
  );
}
