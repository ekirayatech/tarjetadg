import {
  SessionData,
  TeacherEvaluation,
  TeacherEvaluationStatus,
} from '../types';

export const TEACHER_EVALUATION_STATUSES: Array<{
  id: TeacherEvaluationStatus;
  label: string;
  tone: 'neutral' | 'busy' | 'ok' | 'warn';
}> = [
  { id: 'pending', label: 'Pendiente', tone: 'neutral' },
  { id: 'in_review', label: 'En revisión', tone: 'busy' },
  { id: 'approved', label: 'Aprobada', tone: 'ok' },
  { id: 'needs_work', label: 'Requiere ajustes', tone: 'warn' },
];

const stamp = (): string => new Date().toISOString();

export function createDefaultTeacherEvaluation(sessionId: number): TeacherEvaluation {
  const now = stamp();
  return {
    sessionId,
    status: 'pending',
    score: 0,
    strengths: '',
    improvements: '',
    feedback: '',
    reviewedChecklist: false,
    reviewedQuiz: false,
    reviewedBitacora: false,
    evaluatedAt: '',
    updatedAt: now,
  };
}

/** Garantiza una ficha de evaluación para cada sesión del curso. */
export function createDefaultTeacherEvaluations(sessions: SessionData[]): Record<number, TeacherEvaluation> {
  return sessions.reduce<Record<number, TeacherEvaluation>>((acc, session) => {
    acc[session.id] = createDefaultTeacherEvaluation(session.id);
    return acc;
  }, {});
}

/** Combina datos guardados con las 8 fichas obligatorias, sin perder evaluaciones existentes. */
export function mergeTeacherEvaluations(
  sessions: SessionData[],
  saved: Record<number, TeacherEvaluation> | Record<string, TeacherEvaluation>
): Record<number, TeacherEvaluation> {
  const defaults = createDefaultTeacherEvaluations(sessions);
  const merged = { ...defaults };

  for (const session of sessions) {
    const value = (saved as Record<string, TeacherEvaluation | undefined>)[String(session.id)];
    if (!value || typeof value !== 'object') continue;
    merged[session.id] = {
      ...defaults[session.id],
      ...value,
      sessionId: session.id,
    };
  }

  return merged;
}

export function isEvaluationComplete(evaluation: TeacherEvaluation): boolean {
  return (
    evaluation.status !== 'pending' ||
    evaluation.score > 0 ||
    Boolean(evaluation.strengths.trim()) ||
    Boolean(evaluation.improvements.trim()) ||
    Boolean(evaluation.feedback.trim())
  );
}

export function getTeacherEvaluationSummary(
  sessions: SessionData[],
  evaluations: Record<number, TeacherEvaluation>
) {
  const completed = sessions.filter((session) =>
    isEvaluationComplete(evaluations[session.id] || createDefaultTeacherEvaluation(session.id))
  );
  const scored = completed.filter((session) => (evaluations[session.id]?.score || 0) > 0);
  const averageScore = scored.length
    ? Math.round(
        scored.reduce((sum, session) => sum + (evaluations[session.id]?.score || 0), 0) /
          scored.length
      )
    : 0;

  return {
    total: sessions.length,
    completed: completed.length,
    pending: sessions.length - completed.length,
    approved: sessions.filter(
      (session) => evaluations[session.id]?.status === 'approved'
    ).length,
    needsWork: sessions.filter(
      (session) => evaluations[session.id]?.status === 'needs_work'
    ).length,
    averageScore,
  };
}
