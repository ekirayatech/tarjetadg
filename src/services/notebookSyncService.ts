import {
  collection,
  doc,
  setDoc,
  updateDoc,
  getDocFromServer,
  getDocs,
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
  quickChecks?: Record<number, number>;
  evidences: Record<number, string>;
  validatedCheckpoints: string[];
  bitacora: BitacoraEntry[];
  teacherEvaluations: Record<number, TeacherEvaluation>;
  preferences: NotebookPreferences;
}

const VALID_SESSION_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8'];
const MAX_BITACORA_ENTRIES = 60;
const MAX_BITACORA_JSON = 60000;

const utf8Encoder = new TextEncoder();

/** Recorta un texto garantizando que no supere maxBytes en UTF-8 (compatible con size() de Firestore Rules). */
function truncateUtf8(str: string, maxBytes: number): string {
  if (utf8Encoder.encode(str).length <= maxBytes) return str;
  let low = 0;
  let high = str.length;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (utf8Encoder.encode(str.slice(0, mid)).length <= maxBytes) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }
  return str.slice(0, low);
}

/** Limpia texto general recortando espacios en los extremos (usado para IDs, nombres y fechas). */
const cleanText = (value: unknown, max: number): string =>
  typeof value === 'string' ? truncateUtf8(value.trim(), max) : '';

/**
 * Limpia textos de redacción y reflexiones de los estudiantes.
 * IMPORTANTE: NO hace .trim() en los extremos para no eliminar espacios ni saltos de línea
 * mientras el estudiante está escribiendo activamente.
 */
const cleanContentText = (value: unknown, max: number): string =>
  typeof value === 'string' ? truncateUtf8(value, max) : '';

export function sanitizeEvidences(evidences: Record<number, string>): Record<string, string> {
  const sanitized: Record<string, string> = {};
  for (const key of VALID_SESSION_KEYS) {
    const numKey = Number(key);
    const val = evidences[numKey];
    if (typeof val === 'string' && val.length > 0) {
      sanitized[key] = truncateUtf8(val, 3000);
    }
  }
  return sanitized;
}

/**
 * Mantiene sincronizado el mapa de evidencias con la bitácora de campo.
 * Si el estudiante escribió en la bitácora de una sesión, su escrito o enlace se refleja
 * en el campo de evidencias para garantizar redundancia y compatibilidad con el dossier.
 */
export function syncEvidencesWithBitacora(
  evidences: Record<number, string>,
  bitacora: BitacoraEntry[]
): Record<string, string> {
  const result: Record<string, string> = { ...sanitizeEvidences(evidences) };
  for (const key of VALID_SESSION_KEYS) {
    const sId = Number(key);
    if (!result[key] || !result[key].trim()) {
      const sessionEntries = bitacora.filter(
        (e) => e.sessionId === sId && (e.whatIDid?.trim() || e.link?.trim())
      );
      if (sessionEntries.length > 0) {
        const latest = sessionEntries[0];
        const parts = [latest.whatIDid, latest.link ? `Enlace: ${latest.link}` : ''].filter(
          Boolean
        );
        if (parts.length > 0) {
          result[key] = truncateUtf8(parts.join(' | '), 3000);
        }
      }
    }
  }
  return result;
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

export function sanitizeQuickChecks(
  quickChecks: Record<number, number> = {}
): Record<string, number> {
  const sanitized: Record<string, number> = {};
  for (const key of VALID_SESSION_KEYS) {
    const val = (quickChecks as Record<string, unknown>)[key];
    if (typeof val === 'number' && Number.isFinite(val) && val >= 0 && val <= 10) {
      sanitized[key] = Math.round(val);
    }
  }
  return sanitized;
}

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
      strengths: cleanContentText(rec.strengths, 1000),
      improvements: cleanContentText(rec.improvements, 1000),
      feedback: cleanContentText(rec.feedback, 2000),
      reviewedChecklist: Boolean(rec.reviewedChecklist),
      reviewedQuiz: Boolean(rec.reviewedQuiz),
      reviewedBitacora: Boolean(rec.reviewedBitacora),
      evaluatedAt: cleanText(rec.evaluatedAt, 30),
      updatedAt: cleanText(rec.updatedAt, 30) || new Date().toISOString(),
    };
  }
  return sanitized;
}

/**
 * Sanitiza entradas de bitácora y elimina duplicados por ID.
 * Preserva espacios y párrafos que el estudiante escribe.
 */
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
      whatIDid: cleanContentText(entry.whatIDid, 2000),
      whatILearned: cleanContentText(entry.whatILearned, 2000),
      difficulty: cleanContentText(entry.difficulty, 1000),
      link: cleanContentText(entry.link, 500),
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
 * Fusiona de forma inteligente los datos locales (por ejemplo hechos en modo invitado
 * o sin conexión) con los datos descargados de la nube, para NUNCA perder escritos
 * ni avances del estudiante.
 */
export function mergeNotebooks(local: NotebookPayload, cloud: NotebookPayload): NotebookPayload {
  // 1. Bitácora: unir por id, prefiriendo la versión con updatedAt más reciente
  const bitacoraMap = new Map<string, BitacoraEntry>();
  for (const entry of cloud.bitacora || []) {
    bitacoraMap.set(entry.id, entry);
  }
  for (const entry of local.bitacora || []) {
    const existingCloud = bitacoraMap.get(entry.id);
    if (!existingCloud) {
      bitacoraMap.set(entry.id, entry);
    } else {
      const localTime = new Date(entry.updatedAt).getTime() || 0;
      const cloudTime = new Date(existingCloud.updatedAt).getTime() || 0;
      if (localTime >= cloudTime) {
        bitacoraMap.set(entry.id, entry);
      }
    }
  }
  const mergedBitacora = sanitizeBitacora(Array.from(bitacoraMap.values()));

  // 2. Sesiones, checklists, ejercicios, checkpoints: unión de conjuntos
  const completedSessions = Array.from(
    new Set([...(local.completedSessions || []), ...(cloud.completedSessions || [])])
  ).filter((s) => s >= 1 && s <= 8);

  const completedChecklist = Array.from(
    new Set([...(local.completedChecklist || []), ...(cloud.completedChecklist || [])])
  );

  const completedExercises = Array.from(
    new Set([...(local.completedExercises || []), ...(cloud.completedExercises || [])])
  );

  const validatedCheckpoints = Array.from(
    new Set([...(local.validatedCheckpoints || []), ...(cloud.validatedCheckpoints || [])])
  );

  // 3. Quizzes y verificaciones rápidas: unir
  const quizResults: Record<number, QuizResultRecord> = { ...(cloud.quizResults || {}) };
  for (const [keyStr, localRec] of Object.entries(local.quizResults || {})) {
    const sId = Number(keyStr);
    const cloudRec = quizResults[sId];
    if (!cloudRec || (localRec.passed && !cloudRec.passed) || localRec.score > cloudRec.score) {
      quizResults[sId] = localRec;
    }
  }

  const quickChecks: Record<number, number> = { ...(cloud.quickChecks || {}) };
  for (const [keyStr, localVal] of Object.entries(local.quickChecks || {})) {
    const sId = Number(keyStr);
    if (typeof quickChecks[sId] !== 'number' && typeof localVal === 'number') {
      quickChecks[sId] = localVal;
    }
  }

  // 4. Evidencias: unir
  const evidences: Record<number, string> = { ...(cloud.evidences || {}) };
  for (const [keyStr, localEv] of Object.entries(local.evidences || {})) {
    const sId = Number(keyStr);
    if (!evidences[sId] || (!evidences[sId].trim() && localEv.trim())) {
      evidences[sId] = localEv;
    }
  }

  // 5. Evaluaciones docentes: conservar fichas con contenido real o estado avanzado
  const hasEvalData = (ev: TeacherEvaluation) =>
    ev.status !== 'pending' ||
    ev.score > 0 ||
    Boolean(ev.strengths?.trim()) ||
    Boolean(ev.improvements?.trim()) ||
    Boolean(ev.feedback?.trim()) ||
    ev.reviewedChecklist ||
    ev.reviewedQuiz ||
    ev.reviewedBitacora;

  const teacherEvaluations: Record<number, TeacherEvaluation> = { ...(cloud.teacherEvaluations || {}) };
  for (const [keyStr, localEval] of Object.entries(local.teacherEvaluations || {})) {
    const sId = Number(keyStr);
    const cloudEval = teacherEvaluations[sId];
    if (!cloudEval) {
      if (hasEvalData(localEval)) {
        teacherEvaluations[sId] = localEval;
      }
      continue;
    }
    const localHasData = hasEvalData(localEval);
    const cloudHasData = hasEvalData(cloudEval);
    if (
      (localHasData && !cloudHasData) ||
      (localEval.status !== 'pending' && cloudEval.status === 'pending') ||
      (localHasData && new Date(localEval.updatedAt).getTime() > new Date(cloudEval.updatedAt).getTime())
    ) {
      teacherEvaluations[sId] = localEval;
    }
  }

  // 6. Nombres del estudiante y marca personal
  const studentName =
    local.studentName && local.studentName !== 'Estudiante Ekirayá'
      ? local.studentName
      : cloud.studentName || 'Estudiante Ekirayá';

  const brandName =
    local.brandName && local.brandName !== 'Mi Marca Personal 2025'
      ? local.brandName
      : cloud.brandName || 'Mi Marca Personal 2025';

  return {
    studentName,
    brandName,
    completedSessions,
    completedChecklist,
    completedExercises,
    quizResults,
    quickChecks,
    evidences,
    validatedCheckpoints,
    bitacora: mergedBitacora,
    teacherEvaluations,
    preferences: {
      ...cloud.preferences,
      ...local.preferences,
    },
  };
}

/**
 * Serializa la bitácora sin cortar un JSON a medias: si se supera el límite,
 * descarta las entradas más antiguas y conserva las recientes.
 */
function serializeBitacora(entries: BitacoraEntry[]): string {
  let kept = entries;
  let json = JSON.stringify(kept);
  while (utf8Encoder.encode(json).length > MAX_BITACORA_JSON && kept.length > 0) {
    kept = kept.slice(0, -1);
    json = JSON.stringify(kept);
  }
  return json;
}

/** Formato enviado a Firestore: la bitácora viaja como JSON validado por reglas. */
function toFirestoreData(clean: ReturnType<typeof sanitizeNotebookPayload>) {
  const { bitacora, evidences, ...rest } = clean;
  // Sincronizar evidencias con bitácora para que ningún escrito quede vacío
  const syncedEvidences = syncEvidencesWithBitacora(evidences, bitacora);
  return {
    ...rest,
    evidences: syncedEvidences,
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

  const cleanFont = Math.min(2, Math.max(-1, Math.round(payload.preferences?.fontSizeLevel || 0)));
  const cleanEngine: TTSEngine = payload.preferences?.ttsEngine === 'browser' ? 'browser' : 'gemini';
  const cleanTone: VoiceTone =
    payload.preferences?.voiceTone === 'enthusiastic' || payload.preferences?.voiceTone === 'calm'
      ? payload.preferences.voiceTone
      : 'warm_educator';
  const cleanSpeed = Math.min(2.0, Math.max(0.5, Number(payload.preferences?.speechSpeed) || 1.0));
  const cleanPitch = Math.min(2.0, Math.max(0.5, Number(payload.preferences?.speechPitch) || 1.05));

  return {
    studentName: cleanName,
    brandName: cleanBrand,
    completedSessions: cleanSessions,
    completedChecklist: cleanChecklist,
    completedExercises: cleanExercises,
    quizResults: sanitizeQuizResults(payload.quizResults || {}),
    quickChecks: sanitizeQuickChecks(payload.quickChecks || {}),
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
      voiceName: cleanText(payload.preferences?.voiceName, 120),
      autoRead: Boolean(payload.preferences?.autoRead),
    },
  };
}

export function subscribeToStudentNotebook(
  uid: string,
  onData: (exists: boolean, data: NotebookPayload | null, hasPendingWrites: boolean) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const path = `notebooks/${uid}`;
  const docRef = doc(db, 'notebooks', uid);

  return onSnapshot(
    docRef,
    (snapshot) => {
      const hasPendingWrites = snapshot.metadata.hasPendingWrites;

      if (!snapshot.exists()) {
        // Si el documento no existe aún en caché local y seguimos esperando al servidor,
        // no disparar creación prematura que podría chocar con el documento real en la nube.
        if (snapshot.metadata.fromCache) return;
        onData(false, null, hasPendingWrites);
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

      const quickChecksMap: Record<number, number> = {};
      if (raw.quickChecks && typeof raw.quickChecks === 'object') {
        for (const key of VALID_SESSION_KEYS) {
          const val = (raw.quickChecks as Record<string, unknown>)[key];
          if (typeof val === 'number' && Number.isFinite(val)) {
            quickChecksMap[Number(key)] = val;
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
        quickChecks: quickChecksMap,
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

      onData(true, parsed, hasPendingWrites);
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
  const firestoreData = toFirestoreData(clean);

  try {
    await updateDoc(docRef, {
      studentUid: uid,
      ...firestoreData,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    const code = (error as { code?: string })?.code || '';
    if (code === 'not-found' || code === 'permission-denied') {
      let existsOnServer = true;
      try {
        const serverSnap = await getDocFromServer(docRef);
        existsOnServer = serverSnap.exists();
      } catch {
        existsOnServer = true;
      }

      if (!existsOnServer) {
        try {
          await setDoc(docRef, {
            studentUid: uid,
            ...firestoreData,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          return;
        } catch (createErr) {
          handleFirestoreError(createErr, OperationType.CREATE, path);
        }
      }
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export const TEACHER_EMAIL = 'mebolanos@cem.edu.co';

export function isTeacherEmail(email?: string | null, emailVerified?: boolean | null): boolean {
  if (!email || emailVerified === false) return false;
  return email.trim().toLowerCase() === TEACHER_EMAIL;
}

export function formatFirestoreSyncError(error: unknown): string {
  const rawMessage = error instanceof Error ? error.message : String(error || 'Error desconocido');
  let detail = rawMessage;
  let errorCode = '';
  let opInfo = '';
  let accountInfo = '';
  try {
    const parsed = JSON.parse(rawMessage) as {
      error?: string;
      errorCode?: string | null;
      operationType?: string;
      path?: string;
      authInfo?: { userId?: string | null; email?: string | null; emailVerified?: boolean | null };
    };
    if (parsed && typeof parsed.error === 'string') {
      detail = parsed.error;
    }
    if (parsed?.errorCode) {
      errorCode = parsed.errorCode;
    }
    if (parsed?.operationType && parsed?.path) {
      opInfo = ` (${parsed.operationType} en ${parsed.path})`;
    }
    if (parsed?.authInfo?.email || parsed?.authInfo?.userId) {
      accountInfo = ` [sesión: ${parsed.authInfo.email || 'sin correo'}, uid: ${parsed.authInfo.userId || 'n/a'}, verificado: ${parsed.authInfo.emailVerified ? 'sí' : 'no'}]`;
    }
  } catch {
    // Usar rawMessage directamente si no es JSON
  }

  const lower = `${errorCode} ${detail}`.toLowerCase();
  if (lower.includes('permission') || lower.includes('insufficient')) {
    const codeTag = errorCode ? ` [${errorCode}]` : '';
    return `Sin permisos en Firestore${codeTag}${opInfo}${accountInfo}. Detalle: ${detail}`;
  }
  if (lower.includes('offline') || lower.includes('network') || lower.includes('unavailable')) {
    return 'No hay conexión estable con la nube en este momento. Reintenta cuando recuperes internet.';
  }
  return `${detail || 'Ocurrió un error al sincronizar con la nube.'}${errorCode ? ` [${errorCode}]` : ''}${opInfo}`;
}

export interface StudentNotebookRecord {
  uid: string;
  studentName: string;
  brandName: string;
  completedSessions: number[];
  completedChecklist: string[];
  completedExercises: string[];
  quizResults: Record<number, QuizResultRecord>;
  quickChecks: Record<number, number>;
  evidences: Record<number, string>;
  validatedCheckpoints: string[];
  bitacora: BitacoraEntry[];
  teacherEvaluations: Record<number, TeacherEvaluation>;
  updatedAtIso: string;
}

function parseRawNotebookDoc(uid: string, raw: Record<string, unknown>): StudentNotebookRecord {
  const evidencesMap: Record<number, string> = {};
  if (raw.evidences && typeof raw.evidences === 'object') {
    const evObj = raw.evidences as Record<string, unknown>;
    for (const key of VALID_SESSION_KEYS) {
      if (typeof evObj[key] === 'string') {
        evidencesMap[Number(key)] = evObj[key] as string;
      }
    }
  }

  const quizResultsMap: Record<number, QuizResultRecord> = {};
  if (raw.quizResults && typeof raw.quizResults === 'object') {
    const qrObj = raw.quizResults as Record<string, unknown>;
    for (const key of VALID_SESSION_KEYS) {
      const item = qrObj[key];
      if (item && typeof item === 'object') {
        const rec = item as Record<string, unknown>;
        quizResultsMap[Number(key)] = {
          score: typeof rec.score === 'number' ? rec.score : 0,
          answers: Array.isArray(rec.answers) ? (rec.answers as number[]) : [],
          passed: Boolean(rec.passed),
        };
      }
    }
  }

  const quickChecksMap: Record<number, number> = {};
  if (raw.quickChecks && typeof raw.quickChecks === 'object') {
    const qcObj = raw.quickChecks as Record<string, unknown>;
    for (const key of VALID_SESSION_KEYS) {
      const val = qcObj[key];
      if (typeof val === 'number' && Number.isFinite(val)) {
        quickChecksMap[Number(key)] = val;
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

  let updatedAtIso = '';
  const rawUpdated = raw.updatedAt as { toDate?: () => Date } | string | undefined;
  if (rawUpdated && typeof rawUpdated === 'object' && typeof rawUpdated.toDate === 'function') {
    updatedAtIso = rawUpdated.toDate().toISOString();
  } else if (typeof rawUpdated === 'string') {
    updatedAtIso = rawUpdated;
  }

  return {
    uid,
    studentName: typeof raw.studentName === 'string' ? raw.studentName : 'Estudiante Ekirayá',
    brandName: typeof raw.brandName === 'string' ? raw.brandName : 'Mi Marca Personal 2025',
    completedSessions: Array.isArray(raw.completedSessions) ? (raw.completedSessions as number[]) : [],
    completedChecklist: Array.isArray(raw.completedChecklist) ? (raw.completedChecklist as string[]) : [],
    completedExercises: Array.isArray(raw.completedExercises) ? (raw.completedExercises as string[]) : [],
    quizResults: quizResultsMap,
    quickChecks: quickChecksMap,
    evidences: evidencesMap,
    validatedCheckpoints: Array.isArray(raw.validatedCheckpoints) ? (raw.validatedCheckpoints as string[]) : [],
    bitacora: migrateEvidencesToBitacora(evidencesMap, parseBitacoraJson(raw.bitacoraJson)),
    teacherEvaluations: teacherEvaluationsMap,
    updatedAtIso,
  };
}

export async function fetchAllStudentNotebooks(): Promise<StudentNotebookRecord[]> {
  const path = 'notebooks';
  try {
    const snapshot = await getDocs(collection(db, path));
    const records: StudentNotebookRecord[] = [];
    snapshot.forEach((docSnap) => {
      records.push(parseRawNotebookDoc(docSnap.id, docSnap.data() as Record<string, unknown>));
    });
    return records;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveTeacherNotebookReview(
  studentUid: string,
  teacherEvaluations: Record<number, TeacherEvaluation>,
  validatedCheckpoints?: string[]
): Promise<void> {
  const path = `notebooks/${studentUid}`;
  const docRef = doc(db, 'notebooks', studentUid);
  const cleanEvaluations = sanitizeTeacherEvaluations(teacherEvaluations);

  const updatePayload: Record<string, unknown> = {
    teacherEvaluations: cleanEvaluations,
    updatedAt: serverTimestamp(),
  };

  if (validatedCheckpoints) {
    updatePayload.validatedCheckpoints = Array.from(
      new Set(validatedCheckpoints.filter((c) => typeof c === 'string' && c.length > 0))
    ).slice(0, 10);
  }

  try {
    await updateDoc(docRef, updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
