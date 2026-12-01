import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  BitacoraEntry,
  ChapterData,
  QuizResultRecord,
  SessionData,
  TeacherEvaluation,
} from '../types';
import { getSessionPlan } from '../utils/sessionPlan';
import { getSessionProgress } from '../utils/sessionProgress';

interface OverviewViewProps {
  chapters: ChapterData[];
  sessions: SessionData[];
  currentSessionId: number;
  completedSessions: number[];
  completedChecklist: string[];
  completedExercises: string[];
  quizResults: Record<number, QuizResultRecord>;
  quickChecks: Record<number, number>;
  bitacora: BitacoraEntry[];
  evidences: Record<number, string>;
  validatedCheckpoints: string[];
  teacherEvaluations: Record<number, TeacherEvaluation>;
  totalProgressPct: number;
  rankTitle: string;
  onOpenSession: (sessionId: number) => void;
  onNavigateProgress: () => void;
}

const EVAL_STATUS_LABELS: Record<TeacherEvaluation['status'], string> = {
  pending: '',
  in_review: 'En revisión docente',
  approved: 'Aprobada por docente',
  needs_work: 'Ajustes sugeridos',
};

export const OverviewView: React.FC<OverviewViewProps> = ({
  chapters,
  sessions,
  currentSessionId,
  completedSessions,
  completedChecklist,
  completedExercises,
  quizResults,
  quickChecks,
  bitacora,
  evidences,
  validatedCheckpoints,
  teacherEvaluations,
  totalProgressPct,
  rankTitle,
  onOpenSession,
  onNavigateProgress,
}) => {
  const currentSession = sessions.find((session) => session.id === currentSessionId) || sessions[0];
  const progressInput = {
    completedSessions,
    completedChecklist,
    completedExercises,
    quizResults,
    quickChecks,
    bitacora,
    evidences,
    validatedCheckpoints,
  };
  const completedCount = sessions.filter((s) => getSessionProgress(s, progressInput).isCompleted).length;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 dua-surface p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs font-medium text-sky-700 dark:text-sky-300">
            Tecnología e Innovación · {completedCount} de {sessions.length} sesiones completadas
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-display text-slate-900 dark:text-white">
            {currentSession.title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {currentSession.subtitle}
          </p>
          <div className="pt-2 space-y-1.5">
            <div className="w-full max-w-md h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-sky-600 transition-all"
                style={{ width: `${totalProgressPct}%` }}
              />
            </div>
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
              {rankTitle} · {totalProgressPct}% de avance global
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenSession(currentSessionId)}
            className="inline-flex items-center gap-2 px-5 py-3 min-h-[48px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer"
          >
            Continuar Sesión {currentSessionId}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onNavigateProgress}
            className="px-4 py-3 min-h-[48px] rounded-xl border border-slate-300 dark:border-slate-600 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            Mi Progreso
          </button>
        </div>
      </section>

      {chapters.map((chapter) => (
        <section key={chapter.id} className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm sm:text-base font-bold font-display text-slate-900 dark:text-white">
              {chapter.title}
            </h2>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 px-2.5 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              {chapter.badge}
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 -mt-1">{chapter.subtitle}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {chapter.sessions.map((session) => {
              const prog = getSessionProgress(session, progressInput);
              const isCurrent = session.id === currentSessionId;
              const teacherEval = teacherEvaluations[session.id];
              const evalLabel = teacherEval ? EVAL_STATUS_LABELS[teacherEval.status] : '';

              return (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => onOpenSession(session.id)}
                  className={`text-left p-5 rounded-xl border transition-colors bg-white dark:bg-slate-900 dua-surface hover:border-sky-500 flex flex-col justify-between gap-4 cursor-pointer ${
                    isCurrent
                      ? 'border-sky-600 ring-1 ring-sky-200 dark:ring-sky-900'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs flex-wrap">
                      <span className="font-mono text-slate-500 dark:text-slate-400">
                        Sesión {session.id} · {getSessionPlan(session).totalMinutes} min
                        {session.checkpoint ? ` · ${session.checkpoint.code}` : ''}
                      </span>
                      {prog.isCompleted ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-4 h-4" /> Completada ({prog.percent}%)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-sky-700 dark:text-sky-300 tabular-nums">
                          <Clock className="w-3.5 h-3.5" /> Avance: {prog.percent}%
                        </span>
                      )}
                    </div>

                    <div className="font-bold text-base text-slate-900 dark:text-white">
                      {session.title}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                      {session.subtitle}
                    </p>

                    {/* Barra de progreso por sesión */}
                    <div className="space-y-1.5 pt-0.5">
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            prog.isCompleted || prog.percent === 100 ? 'bg-emerald-500' : 'bg-sky-600'
                          }`}
                          style={{ width: `${prog.percent}%` }}
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        <span>Fases: <strong>{prog.checklistDone}/{prog.checklistTotal}</strong></span>
                        <span>Ejercicios: <strong>{prog.exercisesDone}/{prog.exercisesTotal}</strong></span>
                        <span>
                          Quiz:{' '}
                          <strong className={prog.quizPassed ? 'text-emerald-700 dark:text-emerald-400' : ''}>
                            {prog.quizScore !== null ? `${prog.quizScore}%` : '—'}
                          </strong>
                        </span>
                        <span>Bitácora: <strong>{prog.bitacoraCount}</strong></span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs flex-wrap">
                    <span className="font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1.5 flex-wrap">
                      {evalLabel ? (
                        <span className="font-sans font-semibold text-sky-700 dark:text-sky-300">
                          {evalLabel}
                          {teacherEval.score > 0 ? ` (${teacherEval.score}%)` : ''}
                        </span>
                      ) : session.checkpoint ? (
                        <span className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-300">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          {prog.checkpointValidated
                            ? `${session.checkpoint.code} validado`
                            : `Incluye ${session.checkpoint.code}`}
                        </span>
                      ) : (
                        <span>Guardado automático en la nube</span>
                      )}
                    </span>
                    <span className="font-semibold text-sky-700 dark:text-sky-300 inline-flex items-center gap-1">
                      {isCurrent ? 'Entrar ahora' : 'Abrir sesión'}
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
};
