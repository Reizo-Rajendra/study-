'use client';

import React, { useMemo } from 'react';
import { getLocalDateKey } from '@/lib/quiz-helpers';
import type { SessionResult, StreakState } from '@/lib/types';
import { FlameGlyph } from './Icons';

interface HistoryViewProps {
  streak: StreakState;
  sessions: SessionResult[];
  onLoadBlueprint: (blueprintText: string) => void;
  onClearHistory: () => void;
  onGoStudio: () => void;
  onGoExplore: () => void;
}

const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export function HistoryView({
  streak,
  sessions,
  onLoadBlueprint,
  onClearHistory,
  onGoStudio,
  onGoExplore,
}: HistoryViewProps) {
  const recentSevenDays = useMemo(() => {
    const days: Array<{ key: string; label: string; active: boolean }> = [];
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date();
      d.setDate(d.getDate() - offset);
      const key = getLocalDateKey(d);
      days.push({
        key,
        label: offset === 0 ? 'Hari ini' : DAY_NAMES[d.getDay()],
        active: streak.activeDates.includes(key),
      });
    }
    return days;
  }, [streak.activeDates]);

  const dailyPct = Math.min(
    100,
    Math.round((streak.todayXp / Math.max(1, streak.dailyGoalXp)) * 100)
  );

  return (
    <div className="arena-wrap">
      <section className="app-card" aria-labelledby="streak-overview-heading">
        <h1 id="streak-overview-heading" className="page-title">
          Streak Belajar &amp; Riwayat
        </h1>
        <p className="page-subtitle">
          Selesaikan minimal satu sesi latihan setiap hari agar streak beruntunmu tetap menyala.
        </p>

        <div className="report-summary-grid" style={{ marginTop: '1.2rem' }}>
          <div className="soft-card">
            <p style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-secondary)' }}>
              Streak Aktif
            </p>
            <p className="mono-num" style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <FlameGlyph active={streak.currentStreak > 0} size={24} />
              {streak.currentStreak} Hari
            </p>
            <p style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
              Rekor terbaik: {streak.longestStreak} hari
            </p>
          </div>

          <div className="soft-card">
            <p style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-secondary)' }}>
              Target XP Hari Ini
            </p>
            <p className="mono-num" style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: '0.25rem' }}>
              {streak.todayXp} / {streak.dailyGoalXp}
            </p>
            <div className="meter-track" style={{ marginTop: '0.35rem' }}>
              <div className="meter-fill" style={{ width: `${dailyPct}%` }} />
            </div>
          </div>

          <div className="soft-card">
            <p style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-secondary)' }}>
              Total Akumulasi XP
            </p>
            <p className="mono-num" style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: '0.25rem' }}>
              {streak.totalXp} XP
            </p>
            <p style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
              {streak.completedUnitIds.length} unit materi dituntaskan
            </p>
          </div>
        </div>

        <div className="soft-card" style={{ marginTop: '1rem' }}>
          <p style={{ fontWeight: 700, fontSize: '0.92rem' }}>Aktivitas 7 Hari Terakhir</p>
          <div className="week-streak-grid">
            {recentSevenDays.map((d) => (
              <div key={d.key} className="day-node" data-active={d.active ? 'true' : undefined}>
                <FlameGlyph active={d.active} size={18} />
                <span>{d.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="app-card" aria-labelledby="history-heading">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
          <div>
            <h2 id="history-heading" style={{ fontSize: '1.25rem', fontWeight: 800 }}>
              Riwayat Sesi Selesai
            </h2>
            <p style={{ color: 'var(--ink-secondary)', marginTop: '0.2rem', fontSize: '0.9rem' }}>
              Data riwayat dan streak tersimpan lokal di peramban ini.
            </p>
          </div>
          {sessions.length > 0 ? (
            <button type="button" className="duo-btn" onClick={onClearHistory}>
              Bersihkan Riwayat
            </button>
          ) : null}
        </div>

        {sessions.length === 0 ? (
          <div className="soft-card" style={{ marginTop: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'flex-start' }}>
            <p style={{ fontWeight: 700 }}>Belum ada sesi latihan yang selesai.</p>
            <p style={{ fontSize: '0.92rem', color: 'var(--ink-secondary)' }}>
              Tempel kisi-kisi dari gurumu atau pilih salah satu unit di Jelajah Materi untuk mulai mengisi streak harian.
            </p>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <button type="button" className="duo-btn duo-btn-green" onClick={onGoStudio}>
                Masukkan Kisi-Kisi Guru
              </button>
              <button type="button" className="duo-btn duo-btn-blue" onClick={onGoExplore}>
                Jelajah Materi Umum
              </button>
            </div>
          </div>
        ) : (
          <div style={{ marginTop: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {sessions.map((session) => {
              const dateLabel = new Date(session.completedAt).toLocaleString('id-ID', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              });
              return (
                <article key={session.id} className="soft-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <div>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{session.title}</h3>
                      <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                        {dateLabel} · {session.source === 'gemini' ? 'Gemini AI' : 'Mode Demo Lokal'} · Kesulitan {session.difficulty}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <span className="stat-chip mono-num">
                        Benar {session.correctAnswers}/{session.totalQuestions}
                      </span>
                      <span className="stat-chip stat-chip-streak-active mono-num">
                        +{session.xpEarned} XP
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="duo-btn duo-btn-blue"
                      onClick={() => onLoadBlueprint(session.blueprintText)}
                    >
                      Latih Ulang Kisi-Kisi Ini
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
