'use client';

import React, { useMemo, useRef } from 'react';
import { BLUEPRINT_PRESETS } from '@/lib/presets';
import { computeTargetQuestionCount, parseBlueprintLines } from '@/lib/quiz-helpers';
import type { CountMode, DifficultyLevel, GameInterval, OptionCount } from '@/lib/types';

interface StudioSetupProps {
  blueprint: string;
  onBlueprintChange: (val: string) => void;
  countMode: CountMode;
  onCountModeChange: (val: CountMode) => void;
  manualCount: number;
  onManualCountChange: (val: number) => void;
  difficulty: DifficultyLevel;
  onDifficultyChange: (val: DifficultyLevel) => void;
  gameInterval: GameInterval;
  onGameIntervalChange: (val: GameInterval) => void;
  optionCount: OptionCount;
  onOptionCountChange: (val: OptionCount) => void;
  activePresetId: string | null;
  onSelectPreset: (presetId: string) => void;
  isGenerating: boolean;
  loadingStage: string;
  errorMessage: string | null;
  canFallbackDemo: boolean;
  onSubmitGenerate: (forceDemo?: boolean) => void;
  onCancelGenerate: () => void;
  hasActiveAiKey: boolean;
  onOpenSettings: () => void;
}

const GAME_LABELS = ['Kilat Benar/Salah', 'Jodohkan Konsep', 'Tangkap Jawaban'];

export function StudioSetup({
  blueprint,
  onBlueprintChange,
  countMode,
  onCountModeChange,
  manualCount,
  onManualCountChange,
  difficulty,
  onDifficultyChange,
  gameInterval,
  onGameIntervalChange,
  optionCount,
  onOptionCountChange,
  activePresetId,
  onSelectPreset,
  isGenerating,
  loadingStage,
  errorMessage,
  canFallbackDemo,
  onSubmitGenerate,
  onCancelGenerate,
  hasActiveAiKey,
  onOpenSettings,
}: StudioSetupProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const parsedIndicators = useMemo(() => parseBlueprintLines(blueprint), [blueprint]);

  const effectiveQuestionCount = useMemo(
    () => computeTargetQuestionCount(parsedIndicators.length, countMode, manualCount),
    [parsedIndicators.length, countMode, manualCount]
  );

  const rhythmPreview = useMemo(() => {
    const nodes: Array<{ label: string; isGame: boolean }> = [];
    let gameIndex = 0;
    for (let i = 1; i <= effectiveQuestionCount; i++) {
      nodes.push({ label: `Soal ${i}`, isGame: false });
      if (gameInterval > 0 && i % gameInterval === 0 && i < effectiveQuestionCount) {
        nodes.push({
          label: `Game: ${GAME_LABELS[gameIndex % GAME_LABELS.length]}`,
          isGame: true,
        });
        gameIndex++;
      }
    }
    nodes.push({ label: 'Rapor + XP', isGame: false });
    return nodes;
  }, [effectiveQuestionCount, gameInterval]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    onBlueprintChange(text.slice(0, 7500));
    e.target.value = '';
  };

  return (
    <div>
      <header style={{ marginBottom: '1.35rem' }}>
        <h1 className="page-title">Latihan dari Kisi-Kisi Guru</h1>
        <p className="page-subtitle">
          Tempel catatan kisi-kisi dari gurumu. Sistem otomatis membaca setiap poin materi dan menyusun
          jumlah soal ABC yang pas beserta selingan mini-game.
        </p>
      </header>

      <div className="studio-layout">
        <div className="app-card">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSubmitGenerate(false);
            }}
            noValidate
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
                flexWrap: 'wrap',
                marginBottom: '0.5rem',
              }}
            >
              <label htmlFor="blueprint-input" className="field-label" style={{ marginBottom: 0 }}>
                Tempel Kisi-Kisi dari Guru
              </label>
              <button
                type="button"
                className="duo-btn"
                style={{ minHeight: '38px', padding: '0.35rem 0.75rem', fontSize: '0.84rem' }}
                onClick={() => fileInputRef.current?.click()}
              >
                Muat File .txt / .md
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,.csv"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
                aria-label="Unggah file kisi-kisi teks"
              />
            </div>

            <textarea
              id="blueprint-input"
              className="textarea-blueprint"
              value={blueprint}
              onChange={(e) => onBlueprintChange(e.target.value)}
              placeholder={
                'Tempel isi kisi-kisi dari guru di sini (tiap poin di baris baru), contoh:\n1. Pengertian dan contoh perubahan fisika dan kimia\n2. Menghitung kalor jenis pada pemanasan air\n3. Hukum kekekalan energi mekanik'
              }
              aria-describedby="blueprint-counter"
              disabled={isGenerating}
            />

            <p id="blueprint-counter" className="field-hint">
              {parsedIndicators.length > 0
                ? `${parsedIndicators.length} poin kisi-kisi terdeteksi. Paket otomatis akan membuat ${effectiveQuestionCount} soal sesuai kisi-kisimu.`
                : 'Masukkan minimal 6 karakter atau pilih salah satu contoh kisi-kisi di samping.'}
            </p>

            {parsedIndicators.length > 0 ? (
              <div className="indicator-chip-list" aria-label="Poin kisi-kisi yang terdeteksi">
                {parsedIndicators.slice(0, 8).map((item, idx) => (
                  <span key={`${item}-${idx}`} className="indicator-chip">
                    <span className="mono-num" style={{ fontWeight: 800, flexShrink: 0 }}>
                      {idx + 1}.
                    </span>
                    <span>{item.length > 48 ? `${item.slice(0, 45)}...` : item}</span>
                  </span>
                ))}
                {parsedIndicators.length > 8 ? (
                  <span className="indicator-chip">+{parsedIndicators.length - 8} poin lainnya</span>
                ) : null}
              </div>
            ) : null}

            <div className="config-grid">
              <div>
                <label htmlFor="count-mode-select" className="field-label">
                  Jumlah Soal
                </label>
                <select
                  id="count-mode-select"
                  className="select-control"
                  value={countMode}
                  onChange={(e) => onCountModeChange(e.target.value as CountMode)}
                  disabled={isGenerating}
                >
                  <option value="auto_1x">
                    Otomatis ({Math.max(3, parsedIndicators.length)} soal)
                  </option>
                  <option value="auto_2x">
                    Mendalam ({Math.min(20, Math.max(4, parsedIndicators.length * 2))} soal)
                  </option>
                  <option value="manual">Atur Manual</option>
                </select>
              </div>

              {countMode === 'manual' ? (
                <div>
                  <label htmlFor="manual-count-input" className="field-label">
                    Target Soal (3-20)
                  </label>
                  <input
                    id="manual-count-input"
                    type="number"
                    min={3}
                    max={20}
                    className="input-control"
                    value={manualCount}
                    onChange={(e) => onManualCountChange(Number(e.target.value))}
                    disabled={isGenerating}
                  />
                </div>
              ) : null}

              <div>
                <label htmlFor="difficulty-select" className="field-label">
                  Tingkat Kesulitan
                </label>
                <select
                  id="difficulty-select"
                  className="select-control"
                  value={difficulty}
                  onChange={(e) => onDifficultyChange(e.target.value as DifficultyLevel)}
                  disabled={isGenerating}
                >
                  <option value="dasar">Dasar</option>
                  <option value="menengah">Menengah</option>
                  <option value="hots">HOTS (Analitis)</option>
                </select>
              </div>

              <div>
                <label htmlFor="interval-select" className="field-label">
                  Selingan Mini-Game
                </label>
                <select
                  id="interval-select"
                  className="select-control"
                  value={gameInterval}
                  onChange={(e) => onGameIntervalChange(Number(e.target.value) as GameInterval)}
                  disabled={isGenerating}
                >
                  <option value={2}>Tiap 2 Soal</option>
                  <option value={3}>Tiap 3 Soal</option>
                  <option value={0}>Tanpa Game</option>
                </select>
              </div>

              <div>
                <label htmlFor="option-count-select" className="field-label">
                  Opsi ABC
                </label>
                <select
                  id="option-count-select"
                  className="select-control"
                  value={optionCount}
                  onChange={(e) => onOptionCountChange(Number(e.target.value) as OptionCount)}
                  disabled={isGenerating}
                >
                  <option value={4}>4 Opsi (A-D)</option>
                  <option value={5}>5 Opsi (A-E)</option>
                </select>
              </div>
            </div>

            {errorMessage ? (
              <div className="status-banner status-banner-error" role="alert">
                <div style={{ flex: '1 1 240px' }}>
                  <p style={{ fontWeight: 700, color: 'var(--danger-text)' }}>Gagal membuat paket soal</p>
                  <p style={{ fontSize: '0.9rem', marginTop: '0.2rem' }}>{errorMessage}</p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button type="button" className="duo-btn" onClick={onOpenSettings}>
                    Cek Pengaturan
                  </button>
                  {canFallbackDemo ? (
                    <button
                      type="button"
                      className="duo-btn duo-btn-blue"
                      onClick={() => onSubmitGenerate(true)}
                    >
                      Pakai Mode Demo Lokal
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}

            {isGenerating ? (
              <div
                className="status-banner status-banner-success"
                role="status"
                aria-live="polite"
                style={{ alignItems: 'center' }}
              >
                <div>
                  <p style={{ fontWeight: 700 }}>Menyusun {effectiveQuestionCount} soal &amp; mini-game...</p>
                  <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>{loadingStage}</p>
                </div>
                <button type="button" className="duo-btn" onClick={onCancelGenerate}>
                  Batalkan
                </button>
              </div>
            ) : (
              <div style={{ marginTop: '1.2rem' }}>
                <button
                  type="submit"
                  className="duo-btn duo-btn-green"
                  style={{ width: '100%', minHeight: '52px', fontSize: '1.02rem' }}
                >
                  Buat {effectiveQuestionCount} Soal &amp; Mulai Latihan
                </button>
              </div>
            )}
          </form>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <section className="app-card" aria-labelledby="presets-heading">
            <h2 id="presets-heading" style={{ fontSize: '1.08rem', fontWeight: 800 }}>
              Contoh Kisi-Kisi Siap Uji
            </h2>
            <p className="field-hint" style={{ marginTop: '0.25rem' }}>
              Pilih salah satu jika ingin langsung mencoba tanpa mengetik dari awal.
            </p>
            <div className="preset-pills">
              {BLUEPRINT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className="preset-pill-btn"
                  aria-pressed={activePresetId === preset.id}
                  onClick={() => onSelectPreset(preset.id)}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </section>

          <section className="soft-card" aria-labelledby="rhythm-heading">
            <h2 id="rhythm-heading" style={{ fontSize: '1rem', fontWeight: 800 }}>
              Alur Sesi Otomatis ({effectiveQuestionCount} Soal)
            </h2>
            <div className="rhythm-strip">
              {rhythmPreview.map((node, idx) => (
                <span
                  key={`${node.label}-${idx}`}
                  className={`rhythm-node ${node.isGame ? 'rhythm-node-game' : ''}`}
                >
                  {node.label}
                </span>
              ))}
            </div>
          </section>

          <section className="soft-card" aria-labelledby="ai-status-heading">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <div>
                <h2 id="ai-status-heading" style={{ fontSize: '0.96rem', fontWeight: 800 }}>
                  {hasActiveAiKey ? 'Mesin Gemini AI Aktif' : 'Mode Demo Lokal Aktif'}
                </h2>
                <p className="field-hint" style={{ marginTop: '0.2rem' }}>
                  {hasActiveAiKey
                    ? 'Kisi-kisi apa pun otomatis diproses menjadi soal faktual oleh Gemini.'
                    : 'Pasang Gemini API key di Pengaturan agar kisi-kisi bebas menghasilkan soal AI.'}
                </p>
              </div>
              <button type="button" className="duo-btn duo-btn-blue" onClick={onOpenSettings}>
                {hasActiveAiKey ? 'Ubah Key' : 'Pasang API Key'}
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
