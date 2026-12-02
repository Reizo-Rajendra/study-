import type {
  CatchRound,
  CountMode,
  FlashStatement,
  FlashcardItem,
  MatchPair,
  OptionCount,
  OptionKey,
  QuizBundle,
  QuizQuestion,
  StreakState,
} from './types';

const ALL_KEYS: OptionKey[] = ['A', 'B', 'C', 'D', 'E'];

export function getAllowedKeys(optionCount: OptionCount): OptionKey[] {
  return ALL_KEYS.slice(0, optionCount);
}

export function parseBlueprintLines(blueprint: string): string[] {
  const rawLines = blueprint
    .split(/\r?\n/)
    .flatMap((line) => {
      const cleaned = line.trim();
      // Split single-line semicolon-separated teacher syllabi cleanly.
      if (cleaned.includes(';') && !cleaned.includes('://')) {
        return cleaned.split(';');
      }
      return [cleaned];
    })
    .map((line) => line.replace(/^\s*(?:\d+[.)]|[a-zA-Z][.)]|[-*•])\s*/, '').trim())
    .filter((line) => line.length >= 4 && !/^(kisi[- ]?kisi|materi|indikator|bab)\s*:?$/i.test(line));

  return Array.from(new Set(rawLines)).slice(0, 20);
}

export function computeTargetQuestionCount(
  indicatorsCount: number,
  countMode: CountMode,
  manualCount: number
): number {
  if (countMode === 'manual') {
    return Math.min(20, Math.max(3, Math.round(manualCount) || 6));
  }
  const safeIndicators = Math.max(1, indicatorsCount);
  if (countMode === 'auto_2x') {
    return Math.min(20, Math.max(4, safeIndicators * 2));
  }
  return Math.min(20, Math.max(3, safeIndicators));
}

export function cleanText(value: unknown, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  return value.replace(/\u2014/g, ', ').replace(/\s+/g, ' ').trim() || fallback;
}

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDefaultStreakState(): StreakState {
  return {
    currentStreak: 0,
    longestStreak: 0,
    lastActiveDate: null,
    activeDates: [],
    todayXp: 0,
    todayXpDate: null,
    dailyGoalXp: 100,
    totalXp: 0,
    completedUnitIds: [],
  };
}

export function normalizeStreakForToday(state: StreakState): StreakState {
  const today = getLocalDateKey();
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = getLocalDateKey(yesterdayDate);

  const streakBroken =
    state.lastActiveDate !== null &&
    state.lastActiveDate !== today &&
    state.lastActiveDate !== yesterday;

  return {
    ...state,
    currentStreak: streakBroken ? 0 : state.currentStreak,
    todayXp: state.todayXpDate === today ? state.todayXp : 0,
    todayXpDate: today,
  };
}

export function applySessionToStreak(
  prev: StreakState,
  xpEarned: number,
  completedUnitId?: string
): StreakState {
  const today = getLocalDateKey();
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = getLocalDateKey(yesterdayDate);

  const base = normalizeStreakForToday(prev);
  let nextStreak = base.currentStreak;
  if (base.lastActiveDate === today) {
    nextStreak = Math.max(1, base.currentStreak);
  } else if (base.lastActiveDate === yesterday) {
    nextStreak = base.currentStreak + 1;
  } else {
    nextStreak = 1;
  }

  const activeDates = base.activeDates.includes(today)
    ? base.activeDates
    : [...base.activeDates, today].slice(-30);

  const completedUnitIds =
    completedUnitId && !base.completedUnitIds.includes(completedUnitId)
      ? [...base.completedUnitIds, completedUnitId]
      : base.completedUnitIds;

  return {
    ...base,
    currentStreak: nextStreak,
    longestStreak: Math.max(base.longestStreak, nextStreak),
    lastActiveDate: today,
    activeDates,
    todayXp: base.todayXp + xpEarned,
    todayXpDate: today,
    totalXp: base.totalXp + xpEarned,
    completedUnitIds,
  };
}

export function normalizeBundle(
  raw: Partial<QuizBundle>,
  blueprintText: string,
  requestedCount: number,
  optionCount: OptionCount,
  source: 'gemini' | 'demo',
  modelUsed?: string,
  note?: string,
  unitId?: string
): QuizBundle {
  const allowedKeys = getAllowedKeys(optionCount);
  const parsedItems = parseBlueprintLines(blueprintText);
  const blueprintItems =
    Array.isArray(raw.blueprintItems) && raw.blueprintItems.length > 0
      ? raw.blueprintItems.map((item) => cleanText(item)).filter(Boolean)
      : parsedItems.length > 0
        ? parsedItems
        : ['Pemahaman Konsep Utama'];

  const rawQuestions = Array.isArray(raw.questions) ? raw.questions : [];
  const questions: QuizQuestion[] = rawQuestions.slice(0, requestedCount).map((q, idx) => {
    const incomingOptions = Array.isArray(q.options) ? q.options : [];
    const normalizedOptions = allowedKeys.map((key, optIdx) => {
      const match =
        incomingOptions.find((o) => String(o?.key).toUpperCase() === key) ?? incomingOptions[optIdx];
      return {
        key,
        text: cleanText(match?.text, `Pilihan ${key}`),
      };
    });

    const candidateCorrect = String(q.correctKey || 'A').toUpperCase() as OptionKey;
    const correctKey = allowedKeys.includes(candidateCorrect) ? candidateCorrect : 'A';
    const fallbackTopic = blueprintItems[idx % blueprintItems.length];

    return {
      id: cleanText(q.id, `q-${idx + 1}`),
      topicTag: cleanText(q.topicTag, fallbackTopic),
      question: cleanText(q.question, `Soal ${idx + 1} terkait ${fallbackTopic}`),
      options: normalizedOptions,
      correctKey,
      explanation: cleanText(
        q.explanation,
        `Jawaban yang tepat adalah ${correctKey} berdasarkan indikator ${fallbackTopic}.`
      ),
      memoryTip: cleanText(q.memoryTip, `Ingat kata kunci utama pada topik: ${fallbackTopic}.`),
    };
  });

  const derivedFlashcards: FlashcardItem[] = questions.slice(0, 6).map((q, idx) => ({
    id: `fc-derived-${idx}`,
    front: q.topicTag,
    back: q.memoryTip,
  }));

  const flashcards: FlashcardItem[] = (
    Array.isArray(raw.flashcards) && raw.flashcards.length > 0
      ? raw.flashcards.map((f, i) => ({
          id: cleanText(f.id, `fc-${i + 1}`),
          front: cleanText(f.front),
          back: cleanText(f.back),
        }))
      : derivedFlashcards
  ).filter((f) => f.front.length > 0 && f.back.length > 0);

  const derivedTrueFalse: FlashStatement[] = questions.flatMap((q, idx) => {
    const rightOpt = q.options.find((o) => o.key === q.correctKey);
    const wrongOpt = q.options.find((o) => o.key !== q.correctKey);
    const items: FlashStatement[] = [];
    if (rightOpt) {
      items.push({
        id: `tf-derived-t-${idx}`,
        topicTag: q.topicTag,
        statement: `${q.memoryTip}`,
        isTrue: true,
        correction: q.explanation,
      });
    }
    if (wrongOpt) {
      items.push({
        id: `tf-derived-f-${idx}`,
        topicTag: q.topicTag,
        statement: `Pada topik "${q.topicTag}", pernyataan yang benar adalah: ${wrongOpt.text}`,
        isTrue: false,
        correction: `Yang tepat adalah: ${rightOpt?.text ?? q.explanation}`,
      });
    }
    return items;
  });

  const trueFalseBank: FlashStatement[] = [
    ...(Array.isArray(raw.trueFalseBank) ? raw.trueFalseBank : []).map((item, i) => ({
      id: cleanText(item.id, `tf-${i + 1}`),
      topicTag: cleanText(item.topicTag, blueprintItems[i % blueprintItems.length]),
      statement: cleanText(item.statement),
      isTrue: Boolean(item.isTrue),
      correction: cleanText(item.correction, 'Periksa kembali konsep pada kisi-kisi.'),
    })),
    ...derivedTrueFalse,
  ].filter((item) => item.statement.length > 0);

  const derivedPairs: MatchPair[] = questions.map((q, i) => {
    const rightOpt = q.options.find((o) => o.key === q.correctKey);
    return {
      id: `pair-derived-${i}`,
      term: q.topicTag.length > 48 ? `${q.topicTag.slice(0, 45)}...` : q.topicTag,
      definition: rightOpt ? rightOpt.text : q.memoryTip,
    };
  });

  const matchPairs: MatchPair[] = [
    ...(Array.isArray(raw.matchPairs) ? raw.matchPairs : []).map((p, i) => ({
      id: cleanText(p.id, `pair-${i + 1}`),
      term: cleanText(p.term),
      definition: cleanText(p.definition),
    })),
    ...derivedPairs,
  ].filter((p) => p.term.length > 0 && p.definition.length > 0);

  const derivedCatch: CatchRound[] = questions.map((q, i) => {
    const rightOpt = q.options.find((o) => o.key === q.correctKey);
    const distractors = q.options.filter((o) => o.key !== q.correctKey).map((o) => o.text).slice(0, 3);
    return {
      id: `catch-derived-${i}`,
      prompt: q.question,
      correctChip: rightOpt ? rightOpt.text : q.memoryTip,
      distractors,
    };
  });

  const catchRounds: CatchRound[] = [
    ...(Array.isArray(raw.catchRounds) ? raw.catchRounds : []).map((c, i) => ({
      id: cleanText(c.id, `catch-${i + 1}`),
      prompt: cleanText(c.prompt),
      correctChip: cleanText(c.correctChip),
      distractors: Array.isArray(c.distractors)
        ? c.distractors.map((d) => cleanText(d)).filter(Boolean).slice(0, 3)
        : [],
    })),
    ...derivedCatch,
  ].filter((c) => c.prompt.length > 0 && c.correctChip.length > 0 && c.distractors.length >= 2);

  return {
    title: cleanText(raw.title, `Latihan: ${blueprintItems[0]}`),
    source,
    modelUsed,
    note,
    unitId,
    blueprintItems,
    flashcards,
    questions,
    trueFalseBank,
    matchPairs,
    catchRounds,
  };
}
