import { BitacoraEntry, QuizResultRecord, SessionData } from '../types';

export interface SessionProgressInput {
  completedSessions: number[];
  completedChecklist: string[];
  completedExercises: string[];
  quizResults: Record<number, QuizResultRecord>;
  quickChecks?: Record<number, number>;
  bitacora: BitacoraEntry[];
  evidences?: Record<number, string>;
  validatedCheckpoints?: string[];
}

export interface SessionProgressSummary {
  sessionId: number;
  checklistDone: number;
  checklistTotal: number;
  exercisesDone: number;
  exercisesTotal: number;
  quickCheckDone: boolean;
  quizScore: number | null;
  quizPassed: boolean;
  bitacoraCount: number;
  hasEvidence: boolean;
  checkpointCode?: string;
  checkpointValidated: boolean;
  percent: number;
  isCompleted: boolean;
}

export function getSessionProgress(
  session: SessionData,
  input: SessionProgressInput
): SessionProgressSummary {
  const checklistTotal = session.checklist.length;
  const checklistDone = session.checklist.filter((item) =>
    input.completedChecklist.includes(item.id)
  ).length;

  const exercisesTotal = 3;
  const exercisesDone = ['flip', 'match', 'sort'].filter((k) =>
    input.completedExercises.includes(`s${session.id}_${k}`)
  ).length;

  const quickCheckDone = typeof input.quickChecks?.[session.id] === 'number';
  const quizRec = input.quizResults[session.id];
  const quizScore = quizRec ? quizRec.score : null;
  const quizPassed = Boolean(quizRec?.passed);

  const sessionBitacora = input.bitacora.filter(
    (entry) =>
      entry.sessionId === session.id &&
      Boolean(
        entry.whatIDid?.trim() ||
          entry.whatILearned?.trim() ||
          entry.difficulty?.trim() ||
          entry.link?.trim()
      )
  );
  const bitacoraCount = sessionBitacora.length;
  const legacyEvidence = input.evidences?.[session.id]?.trim() || '';
  const hasEvidence = bitacoraCount > 0 || legacyEvidence.length > 0;

  const checkpointCode = session.checkpoint?.code;
  const checkpointValidated = checkpointCode
    ? Boolean(input.validatedCheckpoints?.includes(checkpointCode))
    : false;

  const checklistRatio = checklistTotal > 0 ? Math.min(1, checklistDone / checklistTotal) : 0;
  const exercisesRatio = Math.min(1, exercisesDone / exercisesTotal);
  const quizRatio = quizPassed ? 1 : quizScore !== null ? 0.6 : quickCheckDone ? 0.35 : 0;
  const bitacoraRatio = hasEvidence ? 1 : 0;

  const percent = Math.min(
    100,
    Math.round((checklistRatio + exercisesRatio + quizRatio + bitacoraRatio) * 25)
  );

  const allPillarsDone =
    checklistDone >= checklistTotal && exercisesDone >= exercisesTotal && quizPassed && hasEvidence;

  const isCompleted = input.completedSessions.includes(session.id) || allPillarsDone;

  return {
    sessionId: session.id,
    checklistDone,
    checklistTotal,
    exercisesDone,
    exercisesTotal,
    quickCheckDone,
    quizScore,
    quizPassed,
    bitacoraCount,
    hasEvidence,
    checkpointCode,
    checkpointValidated,
    percent,
    isCompleted,
  };
}

export function getCourseProgressPercent(
  sessions: SessionData[],
  input: SessionProgressInput
): number {
  if (sessions.length === 0) return 0;
  const total = sessions.reduce(
    (acc, session) => acc + getSessionProgress(session, input).percent,
    0
  );
  return Math.round(total / sessions.length);
}
