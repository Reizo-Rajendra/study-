'use client';

import React, { useState } from 'react';
import { LEARNING_TRACKS } from '@/lib/tracks';
import type { FlashcardItem, TrackUnit } from '@/lib/types';
import { CheckGlyph } from './Icons';

interface ExploreTracksProps {
  completedUnitIds: string[];
  isGenerating: boolean;
  onStartUnit: (unit: TrackUnit) => void;
  onStartCustomTopic: (topic: string, questionCount: number) => void;
}

export function ExploreTracks({
  completedUnitIds,
  isGenerating,
  onStartUnit,
  onStartCustomTopic,
}: ExploreTracksProps) {
  const [selectedTrackId, setSelectedTrackId] = useState(LEARNING_TRACKS[0].id);
  const [customTopic, setCustomTopic] = useState('');
  const [topicError, setTopicError] = useState('');
  const [topicCount, setTopicCount] = useState(6);
  const [activeFlashUnit, setActiveFlashUnit] = useState<TrackUnit | null>(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [showBack, setShowBack] = useState(false);

  const activeTrack =
    LEARNING_TRACKS.find((t) => t.id === selectedTrackId) ?? LEARNING_TRACKS[0];

  const handleOpenFlashcards = (unit: TrackUnit) => {
    if (activeFlashUnit?.id === unit.id) {
      setActiveFlashUnit(null);
      return;
    }
    setActiveFlashUnit(unit);
    setCardIndex(0);
    setShowBack(false);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customTopic.trim();
    if (cleaned.length < 4) {
      setTopicError('Tulis nama topik minimal 4 huruf, misalnya "Hukum Newton" atau "Tenses".');
      return;
    }
    setTopicError('');
    onStartCustomTopic(cleaned, topicCount);
  };

  const currentCards: FlashcardItem[] = activeFlashUnit?.flashcards ?? [];
  const currentCard = currentCards[cardIndex];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem' }}>
      <header>
        <h1 className="page-title">Jelajah Materi &amp; Topik Bebas</h1>
        <p className="page-subtitle">
          Belum ada kisi-kisi dari guru? Pilih jalur belajar terstruktur di bawah atau ketik materi
          apa pun untuk langsung belajar lewat kartu ringkasan, kuis ABC, dan mini-game.
        </p>
      </header>

      <section className="app-card" aria-labelledby="custom-topic-heading">
        <h2 id="custom-topic-heading" style={{ fontSize: '1.12rem', fontWeight: 800 }}>
          Pelajari Topik Apa Saja Sekarang
        </h2>
        <form
          onSubmit={handleCustomSubmit}
          style={{
            display: 'flex',
            gap: '0.75rem',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            marginTop: '0.85rem',
          }}
        >
          <div style={{ flex: '1 1 260px' }}>
            <label htmlFor="free-topic-input" className="field-label">
              Topik yang ingin dipelajari
            </label>
            <input
              id="free-topic-input"
              type="text"
              className="input-control"
              value={customTopic}
              onChange={(e) => {
                setCustomTopic(e.target.value);
                setTopicError('');
              }}
              placeholder="Contoh: Ikatan Kovalen, Persamaan Kuadrat, atau SQL JOIN"
              disabled={isGenerating}
            />
          </div>
          <div style={{ flex: '0 1 160px' }}>
            <label htmlFor="free-topic-count" className="field-label">
              Jumlah Soal
            </label>
            <select
              id="free-topic-count"
              className="select-control"
              value={topicCount}
              onChange={(e) => setTopicCount(Number(e.target.value))}
              disabled={isGenerating}
            >
              <option value={4}>4 Soal</option>
              <option value={6}>6 Soal</option>
              <option value={8}>8 Soal</option>
            </select>
          </div>
          <button type="submit" className="duo-btn duo-btn-blue" disabled={isGenerating}>
            {isGenerating ? 'Menyiapkan...' : 'Mulai Topik Ini'}
          </button>
        </form>
        {topicError ? (
          <p role="alert" style={{ color: 'var(--danger-text)', fontWeight: 700, marginTop: '0.5rem', fontSize: '0.88rem' }}>
            {topicError}
          </p>
        ) : null}
      </section>

      <section className="app-card" aria-labelledby="tracks-heading">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <div>
            <h2 id="tracks-heading" style={{ fontSize: '1.15rem', fontWeight: 800 }}>
              Peta Unit Belajar Terstruktur
            </h2>
            <p className="field-hint" style={{ marginTop: '0.2rem' }}>
              Selesaikan tiap unit untuk menambah XP harian dan menjaga streak belajarmu.
            </p>
          </div>
          <span className="stat-chip mono-num">
            Selesai: {completedUnitIds.length} unit
          </span>
        </div>

        <div className="track-tabs" role="tablist" aria-label="Pilih mata pelajaran">
          {LEARNING_TRACKS.map((track) => (
            <button
              key={track.id}
              type="button"
              role="tab"
              aria-selected={track.id === activeTrack.id}
              className="duo-btn track-tab-btn"
              onClick={() => {
                setSelectedTrackId(track.id);
                setActiveFlashUnit(null);
              }}
            >
              {track.subject}
            </button>
          ))}
        </div>

        <div className="unit-hero-banner">
          <div>
            <p style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.07em', opacity: 0.92 }}>
              Jalur Belajar
            </p>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 900, marginTop: '0.15rem' }}>{activeTrack.subject}</h3>
            <p style={{ fontSize: '0.92rem', marginTop: '0.2rem', opacity: 0.95 }}>{activeTrack.description}</p>
          </div>
          <span
            style={{
              padding: '0.4rem 0.85rem',
              borderRadius: '999px',
              background: 'rgb(255 255 255 / 0.18)',
              fontWeight: 800,
              fontSize: '0.86rem',
            }}
          >
            {activeTrack.units.length} Unit
          </span>
        </div>

        <div className="path-column">
          {activeTrack.units.map((unit, idx) => {
            const isCompleted = completedUnitIds.includes(unit.id);
            const isFlashOpen = activeFlashUnit?.id === unit.id;

            return (
              <div key={unit.id} className="path-node-row">
                <div className="path-badge" data-done={isCompleted ? 'true' : undefined} aria-hidden="true">
                  {isCompleted ? <CheckGlyph size={24} /> : idx + 1}
                </div>

                <article className="app-card" style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>{unit.title}</h3>
                    <span
                      className="topic-tag"
                      style={
                        isCompleted
                          ? { background: 'var(--green-soft)', color: 'var(--green-text)' }
                          : undefined
                      }
                    >
                      {isCompleted ? 'Selesai' : `Level ${unit.difficulty}`}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.94rem', color: 'var(--ink-secondary)', marginTop: '0.4rem' }}>
                    {unit.summary}
                  </p>

                  <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                    <button
                      type="button"
                      className="duo-btn duo-btn-green"
                      disabled={isGenerating}
                      onClick={() => onStartUnit(unit)}
                    >
                      {isGenerating ? 'Menyiapkan...' : 'Mulai Latihan & Game'}
                    </button>
                    {unit.flashcards.length > 0 ? (
                      <button
                        type="button"
                        className="duo-btn"
                        aria-expanded={isFlashOpen}
                        onClick={() => handleOpenFlashcards(unit)}
                      >
                        {isFlashOpen ? 'Tutup Kartu Materi' : `Kartu Ringkasan (${unit.flashcards.length})`}
                      </button>
                    ) : null}
                  </div>

                  {isFlashOpen && currentCard ? (
                    <div className="soft-card" style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="mono-num" style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--blue-text)' }}>
                          Kartu {cardIndex + 1} / {currentCards.length}
                        </span>
                        <span style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                          Ketuk kartu untuk balik jawaban
                        </span>
                      </div>

                      <button
                        type="button"
                        className="flashcard-stage"
                        onClick={() => setShowBack((s) => !s)}
                      >
                        <span style={{ fontSize: '0.78rem', fontWeight: 800, color: showBack ? 'var(--green-text)' : 'var(--blue-text)' }}>
                          {showBack ? 'PENJELASAN INTI' : 'KONSEP KUNCI'}
                        </span>
                        <span style={{ fontSize: '1.08rem', fontWeight: 700 }}>
                          {showBack ? currentCard.back : currentCard.front}
                        </span>
                      </button>

                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <button
                          type="button"
                          className="duo-btn"
                          disabled={cardIndex === 0}
                          onClick={() => {
                            setCardIndex((i) => Math.max(0, i - 1));
                            setShowBack(false);
                          }}
                        >
                          Sebelumnya
                        </button>
                        <button
                          type="button"
                          className="duo-btn duo-btn-blue"
                          disabled={cardIndex + 1 >= currentCards.length}
                          onClick={() => {
                            setCardIndex((i) => Math.min(currentCards.length - 1, i + 1));
                            setShowBack(false);
                          }}
                        >
                          Kartu Berikutnya
                        </button>
                      </div>
                    </div>
                  ) : null}
                </article>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
