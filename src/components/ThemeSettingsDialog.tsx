'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { ThemePreference } from '@/lib/types';
import { CrossGlyph } from './Icons';

interface ThemeSettingsDialogProps {
  open: boolean;
  onClose: () => void;
  theme: ThemePreference;
  onThemeChange: (next: ThemePreference) => void;
  apiKey: string;
  onSaveApiKey: (nextKey: string) => void;
  model: string;
  onModelChange: (nextModel: string) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  dailyGoalXp: number;
  onDailyGoalChange: (goal: number) => void;
  serverGeminiConfigured: boolean;
}

export function ThemeSettingsDialog({
  open,
  onClose,
  theme,
  onThemeChange,
  apiKey,
  onSaveApiKey,
  model,
  onModelChange,
  soundEnabled,
  onToggleSound,
  dailyGoalXp,
  onDailyGoalChange,
  serverGeminiConfigured,
}: ThemeSettingsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [draftKey, setDraftKey] = useState(apiKey);
  const [savedFeedback, setSavedFeedback] = useState('');

  useEffect(() => {
    setDraftKey(apiKey);
  }, [apiKey]);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;

    const handleClose = () => {
      el.returnValue = '';
      setSavedFeedback('');
      onClose();
    };

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const handlePointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        el.close();
      }
      pressedOutside = false;
    };

    el.addEventListener('close', handleClose);
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      el.addEventListener('pointerdown', handlePointerDown);
      el.addEventListener('pointerup', handlePointerUp);
    }
    return () => {
      el.removeEventListener('close', handleClose);
      el.removeEventListener('pointerdown', handlePointerDown);
      el.removeEventListener('pointerup', handlePointerUp);
    };
  }, [onClose]);

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveApiKey(draftKey.trim());
    setSavedFeedback(draftKey.trim() ? 'API key disimpan di peramban ini.' : 'API key lokal dihapus.');
  };

  return (
    <dialog
      ref={dialogRef}
      className="native-dialog"
      aria-labelledby="settings-dialog-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="dialog-inner">
        <div className="dialog-header">
          <h1 id="settings-dialog-title" style={{ fontSize: '1.35rem', fontWeight: 800 }}>
            Pengaturan Belajar &amp; AI
          </h1>
          <button
            type="button"
            className="duo-btn duo-btn-icon"
            onClick={() => dialogRef.current?.close()}
            aria-label="Tutup dialog pengaturan"
          >
            <CrossGlyph />
          </button>
        </div>

        <section aria-labelledby="theme-heading">
          <h2 id="theme-heading" className="field-label">
            Tema Tampilan
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '0.5rem' }}>
            {(
              [
                { value: 'light', label: 'Putih Terang' },
                { value: 'dark', label: 'Gelap' },
                { value: 'system', label: 'Ikuti Sistem' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`duo-btn ${theme === opt.value ? 'duo-btn-blue' : ''}`}
                aria-pressed={theme === opt.value}
                onClick={() => onThemeChange(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </section>

        <section aria-labelledby="goal-heading">
          <h2 id="goal-heading" className="field-label">
            Target XP Harian
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '0.5rem' }}>
            {[50, 100, 150].map((goal) => (
              <button
                key={goal}
                type="button"
                className={`duo-btn ${dailyGoalXp === goal ? 'duo-btn-green' : ''}`}
                aria-pressed={dailyGoalXp === goal}
                onClick={() => onDailyGoalChange(goal)}
              >
                {goal} XP
              </button>
            ))}
          </div>
        </section>

        <section aria-labelledby="sound-heading">
          <h2 id="sound-heading" className="field-label">
            Efek Suara Kuis &amp; Mini-Game
          </h2>
          <button
            type="button"
            className={`duo-btn ${soundEnabled ? 'duo-btn-green' : ''}`}
            aria-pressed={soundEnabled}
            onClick={onToggleSound}
          >
            {soundEnabled ? 'Suara Aktif (Klik untuk Matikan)' : 'Suara Senyap (Klik untuk Aktifkan)'}
          </button>
        </section>

        <form onSubmit={handleSaveKey} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div>
            <label htmlFor="gemini-model-select" className="field-label">
              Model Gemini
            </label>
            <select
              id="gemini-model-select"
              className="select-control"
              value={model}
              onChange={(e) => onModelChange(e.target.value)}
            >
              <option value="gemini-4-hydrogen">Gemini 4 Hydrogen (Seimbang &amp; Akurat)</option>
              <option value="gemini-3.5-flash-lite">Gemini 3.5 Flash-Lite (Cepat &amp; Ringan)</option>
            </select>
          </div>

          <div>
            <label htmlFor="gemini-key-input" className="field-label">
              Gemini API Key Pribadi (Opsional)
            </label>
            <input
              id="gemini-key-input"
              type="password"
              className="input-control"
              value={draftKey}
              onChange={(e) => {
                setDraftKey(e.target.value);
                setSavedFeedback('');
              }}
              placeholder={
                serverGeminiConfigured
                  ? 'Server sudah memakai GEMINI_API_KEY bawaan (.env.local)'
                  : 'Tempel AIza... untuk generator AI penuh'
              }
              autoComplete="off"
            />
            <p className="field-hint">
              {serverGeminiConfigured
                ? 'Server sudah memiliki GEMINI_API_KEY aktif. Mengisi kolom ini akan menggantikan key server untuk sesimu saja.'
                : 'Jika dikosongkan dan server belum punya GEMINI_API_KEY, paket kurasi & Mode Demo Lokal tetap siap dicoba.'}
            </p>
          </div>

          {savedFeedback ? (
            <p role="status" style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--green-text)' }}>
              {savedFeedback}
            </p>
          ) : null}

          <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
            {apiKey ? (
              <button
                type="button"
                className="duo-btn"
                onClick={() => {
                  setDraftKey('');
                  onSaveApiKey('');
                  setSavedFeedback('API key lokal dihapus.');
                }}
              >
                Hapus Key Lokal
              </button>
            ) : null}
            <button type="submit" className="duo-btn duo-btn-blue">
              Simpan Pengaturan
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
