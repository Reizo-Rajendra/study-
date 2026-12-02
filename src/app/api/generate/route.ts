import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';
import { generateDemoQuiz } from '@/lib/demo-generator';
import {
  computeTargetQuestionCount,
  getAllowedKeys,
  normalizeBundle,
  parseBlueprintLines,
} from '@/lib/quiz-helpers';
import type {
  CountMode,
  DifficultyLevel,
  GenerateQuizRequest,
  OptionCount,
  QuizBundle,
} from '@/lib/types';

const ALLOWED_MODELS = new Set(['gemini-4-hydrogen', 'gemini-3.5-flash-lite']);

const DIFFICULTY_GUIDANCE: Record<DifficultyLevel, string> = {
  dasar: 'Tingkat dasar: uji pemahaman definisi inti, identifikasi konsep langsung, dan contoh sederhana.',
  menengah: 'Tingkat menengah: uji penerapan konsep, perbandingan antar-istilah, dan hubungan sebab-akibat.',
  hots: 'Tingkat HOTS (analitis): gunakan skenario kasus, studi singkat, atau evaluasi kesalahan konsep dengan pengecoh yang masuk akal.',
};

function buildQuizSchema(optionCount: OptionCount) {
  const allowedKeys = getAllowedKeys(optionCount);
  return {
    type: 'object',
    properties: {
      title: { type: 'string' },
      blueprintItems: {
        type: 'array',
        items: { type: 'string' },
      },
      flashcards: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            front: { type: 'string' },
            back: { type: 'string' },
          },
          required: ['id', 'front', 'back'],
        },
      },
      questions: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            topicTag: { type: 'string' },
            question: { type: 'string' },
            options: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  key: { type: 'string', enum: allowedKeys },
                  text: { type: 'string' },
                },
                required: ['key', 'text'],
              },
            },
            correctKey: { type: 'string', enum: allowedKeys },
            explanation: { type: 'string' },
            memoryTip: { type: 'string' },
          },
          required: ['id', 'topicTag', 'question', 'options', 'correctKey', 'explanation', 'memoryTip'],
        },
      },
      trueFalseBank: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            topicTag: { type: 'string' },
            statement: { type: 'string' },
            isTrue: { type: 'boolean' },
            correction: { type: 'string' },
          },
          required: ['id', 'topicTag', 'statement', 'isTrue', 'correction'],
        },
      },
      matchPairs: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            term: { type: 'string' },
            definition: { type: 'string' },
          },
          required: ['id', 'term', 'definition'],
        },
      },
      catchRounds: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            prompt: { type: 'string' },
            correctChip: { type: 'string' },
            distractors: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: ['id', 'prompt', 'correctChip', 'distractors'],
        },
      },
    },
    required: [
      'title',
      'blueprintItems',
      'flashcards',
      'questions',
      'trueFalseBank',
      'matchPairs',
      'catchRounds',
    ],
  };
}

export async function POST(req: Request) {
  let body: GenerateQuizRequest;
  try {
    body = (await req.json()) as GenerateQuizRequest;
  } catch {
    return NextResponse.json({ error: 'Format permintaan tidak valid.' }, { status: 400 });
  }

  const blueprint = typeof body.blueprint === 'string' ? body.blueprint.trim() : '';
  if (blueprint.length < 6) {
    return NextResponse.json(
      { error: 'Isi kisi-kisi atau nama topik minimal 6 karakter agar soal dapat disusun.' },
      { status: 400 }
    );
  }
  if (blueprint.length > 8000) {
    return NextResponse.json(
      { error: 'Kisi-kisi terlalu panjang (maksimal 8.000 karakter).' },
      { status: 400 }
    );
  }

  const parsedLines = parseBlueprintLines(blueprint);
  const countMode: CountMode =
    body.countMode === 'auto_2x' || body.countMode === 'manual' ? body.countMode : 'auto_1x';
  const questionCount = computeTargetQuestionCount(
    parsedLines.length,
    countMode,
    Number(body.questionCount) || 6
  );

  const difficulty: DifficultyLevel =
    body.difficulty === 'dasar' || body.difficulty === 'hots' ? body.difficulty : 'menengah';
  const optionCount: OptionCount = body.optionCount === 5 ? 5 : 4;
  const requestedModel = typeof body.model === 'string' && ALLOWED_MODELS.has(body.model)
    ? body.model
    : 'gemini-4-hydrogen';

  if (body.forceDemo) {
    const demo = generateDemoQuiz(
      blueprint,
      questionCount,
      difficulty,
      optionCount,
      'Dijalankan pada Mode Demo Lokal sesuai pilihanmu.',
      body.customTitle,
      body.unitId
    );
    return NextResponse.json(demo);
  }

  const userKey = typeof body.apiKey === 'string' ? body.apiKey.trim() : '';
  const serverKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
  const activeKey = userKey || serverKey;

  if (!activeKey) {
    const demo = generateDemoQuiz(
      blueprint,
      questionCount,
      difficulty,
      optionCount,
      undefined,
      body.customTitle,
      body.unitId
    );
    return NextResponse.json(demo);
  }

  const allowedKeys = getAllowedKeys(optionCount);
  const systemInstruction = [
    'Kamu adalah penyusun soal ujian profesional dan perancang mini-game edukasi berbahasa Indonesia.',
    'Tugasmu menyusun paket latihan soal pilihan ganda yang akurat, bebas ambiguitas, dan mengikuti setiap indikator kisi-kisi yang diberikan pengguna.',
    'Aturan penulisan:',
    '1. Gunakan bahasa Indonesia yang natural dan jelas (kecuali jika kisi-kisi meminta mata pelajaran bahasa asing).',
    '2. Jangan pernah memakai karakter em dash (\u2014). Gunakan koma, titik, titik dua, atau tanda kurung.',
    '3. Pastikan setiap indikator pada kisi-kisi terwakili secara merata dalam soal.',
    '4. Acak posisi jawaban benar (correctKey) secara seimbang antar opsi agar tidak monoton.',
    '5. Semua pengecoh harus masuk akal secara materi.',
    '6. Sertakan pula flashcards (4-6 kartu ringkasan konsep untuk dipelajari sebelum kuis) serta materi 3 mini-game dari kisi-kisi yang sama: trueFalseBank (minimal 6 pernyataan Benar/Salah), matchPairs (minimal 6 pasangan istilah dan definisi singkat), dan catchRounds (minimal 4 pertanyaan cepat dengan 1 jawaban singkat dan 3 pengecoh singkat maksimal 28 karakter).',
  ].join('\n');

  const prompt = [
    `Susun tepat ${questionCount} soal pilihan ganda (${allowedKeys.join(', ')}) berdasarkan kisi-kisi atau topik berikut:`,
    `"""\n${blueprint}\n"""`,
    '',
    `Panduan kesulitan: ${DIFFICULTY_GUIDANCE[difficulty]}`,
    `Setiap soal wajib memiliki tepat ${optionCount} opsi (${allowedKeys.join(', ')}), 1 correctKey yang valid, topicTag singkat sesuai indikator kisi-kisi, explanation yang jelas, serta memoryTip 1 kalimat pendek.`,
  ].join('\n');

  try {
    const ai = new GoogleGenAI({ apiKey: activeKey });
    const interaction = await ai.interactions.create({
      model: requestedModel,
      system_instruction: systemInstruction,
      input: prompt,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: buildQuizSchema(optionCount),
      },
    });

    const rawText = interaction.output_text;
    if (!rawText) {
      throw new Error('Respons Gemini kosong.');
    }

    const parsed = JSON.parse(rawText) as Partial<QuizBundle>;
    if (!Array.isArray(parsed.questions) || parsed.questions.length === 0) {
      throw new Error('Gemini tidak mengembalikan daftar soal.');
    }

    const normalized = normalizeBundle(
      {
        ...parsed,
        title: body.customTitle || parsed.title,
      },
      blueprint,
      questionCount,
      optionCount,
      'gemini',
      requestedModel,
      undefined,
      body.unitId
    );

    return NextResponse.json(normalized);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal menghubungi Gemini API.';
    const looksLikeAuth = /api.?key|unauthorized|permission|401|403/i.test(message);
    return NextResponse.json(
      {
        error: looksLikeAuth
          ? 'Gemini API key tidak valid atau ditolak. Periksa API key di Pengaturan atau gunakan Mode Demo Lokal.'
          : `Gagal membuat soal lewat Gemini API: ${message}`,
        canFallbackDemo: true,
      },
      { status: looksLikeAuth ? 401 : 502 }
    );
  }
}
