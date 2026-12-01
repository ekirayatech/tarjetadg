import React from 'react';
import { ArrowRight, CheckCircle2, ChevronRight, Clock, ShieldCheck, Sparkles, Trophy } from 'lucide-react';
import { ChapterData, QuizResultRecord, SessionData } from '../types';
import { getSessionPlan } from '../utils/sessionPlan';

interface OverviewViewProps {
  chapters: ChapterData[];
  sessions: SessionData[];
  currentSessionId: number;
  completedSessions: number[];
  completedChecklist: string[];
  quizResults: Record<number, QuizResultRecord>;
  totalProgressPct: number;
  rankTitle: string;
  onOpenSession: (sessionId: number) => void;
  onNavigateProgress: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  chapters,
  sessions,
  currentSessionId,
  completedSessions,
  completedChecklist,
  quizResults,
  totalProgressPct,
  rankTitle,
  onOpenSession,
  onNavigateProgress,
}) => {
  const currentSession = sessions.find((session) => session.id === currentSessionId) || sessions[0];
  const completedCount = completedSessions.length;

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
              {rankTitle} · {totalProgressPct}% del curso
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
              const state = completedSessions.includes(session.id);
              const done = session.checklist.filter((item) => completedChecklist.includes(item.id)).length;
              const score = quizResults[session.id]?.score || 0;
              const isCurrent = session.id === currentSessionId;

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
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs flex-wrap">
                      <span className="font-mono text-slate-500 dark:text-slate-400">
                        Sesión {session.id} · {getSessionPlan(session).totalMinutes} min
                        {session.checkpoint ? ` · ${session.checkpoint.code}` : ''}
                      </span>
                      {state ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-4 h-4" /> Completada
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <Clock className="w-3.5 h-3.5" /> {done}/5 pasos
                        </span>
                      )}
                    </div>
                    <div className="font-bold text-base text-slate-900 dark:text-white">
                      {session.title}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                      {session.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                    <span className="font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      Diagnóstico: <strong className="text-slate-800 dark:text-slate-200">{score}%</strong>
                      {session.checkpoint && (
                        <span className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-300">
                          · <ShieldCheck className="w-3.5 h-3.5" /> Punto de control
                        </span>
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
