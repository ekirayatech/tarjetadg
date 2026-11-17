import {
  doc,
  setDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp,
  Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  BitacoraEntry,
  TTSEngine,
  VoiceTone,
  QuizResultRecord,
  TeacherEvaluation,
  TeacherEvaluationStatus,
} from '../types';

export interface NotebookPreferences {
  fontSizeLevel: number;
  ttsEngine: TTSEngine;
  voiceTone: VoiceTone;
  speechSpeed: number;
  speechPitch: number;
  voiceName: string;
  autoRead: boolean;
}

export interface NotebookPayload {
  studentName: string;
  brandName: string;
  completedSessions: number[];
  completedChecklist: string[];
  completedExercises: string[];
  quizResults: Record<number, QuizResultRecord>;
  evidences: Record<number, string>;
  validatedCheckpoints: string[];
  bitacora: BitacoraEntry[];
  teacherEvaluations: Record<number, TeacherEvaluation>;
  preferences: NotebookPreferences;
}

const VALID_SESSION_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8'];
const MAX_BITACORA_ENTRIES = 60;
const MAX_BITACORA_JSON = 60000;

export function sanitizeEvidences(evidences: Record<number, string>): Record<string, string> {
  const sanitized: Record<string, string> = {};
  for (const key of VALID_SESSION_KEYS) {
    const numKey = Number(key);
    const val = evidences[numKey];
    if (typeof val === 'string' && val.length > 0) {
      sanitized[key] = val.slice(0, 3000);
    }
  }
  return sanitized;
}

export function sanitizeQuizResults(
  quizResults: Record<number, QuizResultRecord>
): Record<string, QuizResultRecord> {
  const sanitized: Record<string, QuizResultRecord> = {};
  for (const key of VALID_SESSION_KEYS) {
    const numKey = Number(key);
    const rec = quizResults[numKey];
    if (rec && typeof rec === 'object') {
      const score = Math.min(100, Math.max(0, Math.round(Number(rec.score) || 0)));
      const answers = Array.isArray(rec.answers)
        ? rec.answers.slice(0, 10).map((a) => (Number.isFinite(Number(a)) ? Number(a) : -1))
        : [];
      const passed = Boolean(rec.passed);
      sanitized[key] = { score, answers, passed };
    }
  }
  return sanitized;
}

const cleanText = (value: unknown, max: number): string =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

const VALID_TEACHER_STATUSES: TeacherEvaluationStatus[] = [
  'pending',
  'in_review',
  'approved',
  'needs_work',
];

/** Sanitiza las fichas de evaluación docente; siempre deja claves '1' a '8'. */
export function sanitizeTeacherEvaluations(
  evaluations: Record<number, TeacherEvaluation> | Record<string, TeacherEvaluation>
): Record<string, TeacherEvaluation> {
  const sanitized: Record<string, TeacherEvaluation> = {};
  for (const key of VALID_SESSION_KEYS) {
    const rec = (evaluations as Record<string, TeacherEvaluation | undefined>)[key];
    if (!rec || typeof rec !== 'object') continue;

    const status: TeacherEvaluationStatus = VALID_TEACHER_STATUSES.includes(rec.status)
      ? rec.status
      : 'pending';
    sanitized[key] = {
      sessionId: Number(key),
      status,
      score: Math.min(100, Math.max(0, Math.round(Number(rec.score) || 0))),
      strengths: cleanText(rec.strengths, 1000),
      improvements: cleanText(rec.improvements, 1000),
      feedback: cleanText(rec.feedback, 2000),
      reviewedChecklist: Boolean(rec.reviewedChecklist),
      reviewedQuiz: Boolean(rec.reviewedQuiz),
      reviewedBitacora: Boolean(rec.reviewedBitacora),
      evaluatedAt: cleanText(rec.evaluatedAt, 30),
      updatedAt: cleanText(rec.updatedAt, 30) || new Date().toISOString(),
    };
  }
  return sanitized;
}

/** Sanitiza entradas de bitácora y elimina duplicados por id. */
export function sanitizeBitacora(entries: BitacoraEntry[]): BitacoraEntry[] {
  if (!Array.isArray(entries)) return [];
  const seen = new Set<string>();
  const clean: BitacoraEntry[] = [];

  for (const entry of entries) {
    if (!entry || typeof entry !== 'object') continue;
    const sessionId = Math.round(Number(entry.sessionId));
    if (!Number.isInteger(sessionId) || sessionId < 1 || sessionId > 8) continue;

    const id = cleanText(entry.id, 80) || `s${sessionId}_${cleanText(entry.date, 10)}`;
    if (seen.has(id)) continue;
    seen.add(id);

    clean.push({
      id,
      sessionId,
      date: cleanText(entry.date, 10) || new Date().toISOString().slice(0, 10),
      whatIDid: cleanText(entry.whatIDid, 2000),
      whatILearned: cleanText(entry.whatILearned, 2000),
      difficulty: cleanText(entry.difficulty, 1000),
      link: cleanText(entry.link, 500),
      updatedAt: cleanText(entry.updatedAt, 30) || new Date().toISOString(),
    });

    if (clean.length >= MAX_BITACORA_ENTRIES) break;
  }

  return clean.sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt));
}

/** Convierte las evidencias antiguas (un texto por sesión) en entradas de bitácora. */
export function migrateEvidencesToBitacora(
  evidences: Record<number, string>,
  existing: BitacoraEntry[]
): BitacoraEntry[] {
  const migrated = [...existing];
  const hasContent = (sessionId: number, text: string) =>
    migrated.some((e) => e.sessionId === sessionId && e.whatIDid.includes(text.slice(0, 60)));

  for (const key of VALID_SESSION_KEYS) {
    const sessionId = Number(key);
    const text = evidences[sessionId];
    if (typeof text === 'string' && text.trim() && !hasContent(sessionId, text.trim())) {
      migrated.push({
        id: `legacy_s${sessionId}`,
        sessionId,
        date: new Date().toISOString().slice(0, 10),
        whatIDid: text,
        whatILearned: '',
        difficulty: '',
        link: '',
        updatedAt: new Date().toISOString(),
      });
    }
  }

  return sanitizeBitacora(migrated);
}

/**
 * Serializa la bitácora sin cortar un JSON a medias: si se supera el límite,
 * descarta las entradas más antiguas y conserva las recientes.
 */
function serializeBitacora(entries: BitacoraEntry[]): string {
  let kept = entries;
  let json = JSON.stringify(kept);
  while (json.length > MAX_BITACORA_JSON && kept.length > 0) {
    kept = kept.slice(0, -1);
    json = JSON.stringify(kept);
  }
  return json;
}

/** Formato enviado a Firestore: la bitácora viaja como JSON validado por reglas. */
function toFirestoreData(clean: ReturnType<typeof sanitizeNotebookPayload>) {
  const { bitacora, ...rest } = clean;
  return {
    ...rest,
    bitacoraJson: serializeBitacora(bitacora),
  };
}

function parseBitacoraJson(raw: unknown): BitacoraEntry[] {
  if (typeof raw !== 'string') return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? sanitizeBitacora(parsed as BitacoraEntry[]) : [];
  } catch {
    return [];
  }
}

export function sanitizeNotebookPayload(payload: NotebookPayload) {
  const cleanName = cleanText(payload.studentName, 100) || 'Estudiante Ekirayá';
  const cleanBrand = cleanText(payload.brandName, 120) || 'Mi Marca Personal 2025';

  const cleanSessions = Array.from(
    new Set((payload.completedSessions || []).filter((id) => Number.isInteger(id) && id >= 1 && id <= 8))
  ).slice(0, 8);

  const cleanChecklist = Array.from(
    new Set((payload.completedChecklist || []).filter((id) => typeof id === 'string' && id.length > 0))
  ).slice(0, 50);

  const cleanExercises = Array.from(
    new Set((payload.completedExercises || []).filter((id) => typeof id === 'string' && id.length > 0))
  ).slice(0, 40);

  const cleanCheckpoints = Array.from(
    new Set((payload.validatedCheckpoints || []).filter((c) => typeof c === 'string' && c.length > 0))
  ).slice(0, 10);

  const cleanFont = Math.min(2, Math.max(-1, Math.round(payload.preferences.fontSizeLevel || 0)));
  const cleanEngine: TTSEngine = payload.preferences.ttsEngine === 'browser' ? 'browser' : 'gemini';
  const cleanTone: VoiceTone =
    payload.preferences.voiceTone === 'enthusiastic' || payload.preferences.voiceTone === 'calm'
      ? payload.preferences.voiceTone
      : 'warm_educator';
  const cleanSpeed = Math.min(2.0, Math.max(0.5, Number(payload.preferences.speechSpeed) || 1.0));
  const cleanPitch = Math.min(2.0, Math.max(0.5, Number(payload.preferences.speechPitch) || 1.05));

  return {
    studentName: cleanName,
    brandName: cleanBrand,
    completedSessions: cleanSessions,
    completedChecklist: cleanChecklist,
    completedExercises: cleanExercises,
    quizResults: sanitizeQuizResults(payload.quizResults || {}),
    evidences: sanitizeEvidences(payload.evidences || {}),
    validatedCheckpoints: cleanCheckpoints,
    bitacora: sanitizeBitacora(payload.bitacora || []),
    teacherEvaluations: sanitizeTeacherEvaluations(payload.teacherEvaluations || {}),
    preferences: {
      fontSizeLevel: cleanFont,
      ttsEngine: cleanEngine,
      voiceTone: cleanTone,
      speechSpeed: cleanSpeed,
      speechPitch: cleanPitch,
      voiceName: cleanText(payload.preferences.voiceName, 120),
      autoRead: Boolean(payload.preferences.autoRead),
    },
  };
}

export function subscribeToStudentNotebook(
  uid: string,
  onData: (exists: boolean, data: NotebookPayload | null) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const path = `notebooks/${uid}`;
  const docRef = doc(db, 'notebooks', uid);

  return onSnapshot(
    docRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(false, null);
        return;
      }

      const raw = snapshot.data();
      const evidencesMap: Record<number, string> = {};
      if (raw.evidences && typeof raw.evidences === 'object') {
        for (const key of VALID_SESSION_KEYS) {
          if (typeof raw.evidences[key] === 'string') {
            evidencesMap[Number(key)] = raw.evidences[key];
          }
        }
      }

      const quizResultsMap: Record<number, QuizResultRecord> = {};
      if (raw.quizResults && typeof raw.quizResults === 'object') {
        for (const key of VALID_SESSION_KEYS) {
          const item = raw.quizResults[key];
          if (item && typeof item === 'object') {
            quizResultsMap[Number(key)] = {
              score: typeof item.score === 'number' ? item.score : 0,
              answers: Array.isArray(item.answers) ? item.answers : [],
              passed: Boolean(item.passed),
            };
          }
        }
      }

      const teacherEvaluationsMap: Record<number, TeacherEvaluation> = {};
      if (raw.teacherEvaluations && typeof raw.teacherEvaluations === 'object') {
        const clean = sanitizeTeacherEvaluations(
          raw.teacherEvaluations as Record<string, TeacherEvaluation>
        );
        for (const key of VALID_SESSION_KEYS) {
          if (clean[key]) teacherEvaluationsMap[Number(key)] = clean[key];
        }
      }

      const parsed: NotebookPayload = {
        studentName: typeof raw.studentName === 'string' ? raw.studentName : 'Estudiante Ekirayá',
        brandName: typeof raw.brandName === 'string' ? raw.brandName : 'Mi Marca Personal 2025',
        completedSessions: Array.isArray(raw.completedSessions) ? raw.completedSessions : [],
        completedChecklist: Array.isArray(raw.completedChecklist) ? raw.completedChecklist : [],
        completedExercises: Array.isArray(raw.completedExercises) ? raw.completedExercises : [],
        quizResults: quizResultsMap,
        evidences: evidencesMap,
        validatedCheckpoints: Array.isArray(raw.validatedCheckpoints) ? raw.validatedCheckpoints : [],
        bitacora: migrateEvidencesToBitacora(evidencesMap, parseBitacoraJson(raw.bitacoraJson)),
        teacherEvaluations: teacherEvaluationsMap,
        preferences: {
          fontSizeLevel:
            typeof raw.preferences?.fontSizeLevel === 'number' ? raw.preferences.fontSizeLevel : 0,
          ttsEngine: raw.preferences?.ttsEngine === 'browser' ? 'browser' : 'gemini',
          voiceTone:
            raw.preferences?.voiceTone === 'enthusiastic' || raw.preferences?.voiceTone === 'calm'
              ? raw.preferences.voiceTone
              : 'warm_educator',
          speechSpeed:
            typeof raw.preferences?.speechSpeed === 'number' ? raw.preferences.speechSpeed : 1.0,
          speechPitch:
            typeof raw.preferences?.speechPitch === 'number' ? raw.preferences.speechPitch : 1.05,
          voiceName: typeof raw.preferences?.voiceName === 'string' ? raw.preferences.voiceName : 'Kore',
          autoRead: Boolean(raw.preferences?.autoRead),
        },
      };

      onData(true, parsed);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrappedError) {
        onError(wrappedError);
      }
    }
  );
}

export async function createStudentNotebook(uid: string, payload: NotebookPayload): Promise<void> {
  const path = `notebooks/${uid}`;
  const docRef = doc(db, 'notebooks', uid);
  const clean = sanitizeNotebookPayload(payload);

  try {
    await setDoc(docRef, {
      studentUid: uid,
      ...toFirestoreData(clean),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateStudentNotebook(uid: string, payload: NotebookPayload): Promise<void> {
  const path = `notebooks/${uid}`;
  const docRef = doc(db, 'notebooks', uid);
  const clean = sanitizeNotebookPayload(payload);

  try {
    await updateDoc(docRef, {
      ...toFirestoreData(clean),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
