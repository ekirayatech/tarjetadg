import React, { useEffect, useRef } from 'react';
import { CheckCircle2, Clock, Map } from 'lucide-react';
import { BitacoraEntry, QuizResultRecord, SessionData } from '../types';
import { getSessionPlan } from '../utils/sessionPlan';
import { getSessionProgress } from '../utils/sessionProgress';

interface MissionRibbonProps {
  sessions: SessionData[];
  activeSessionId: number;
  completedSessions: number[];
  completedChecklist: string[];
  completedExercises: string[];
  quizResults: Record<number, QuizResultRecord>;
  quickChecks: Record<number, number>;
  bitacora: BitacoraEntry[];
  evidences: Record<number, string>;
  onSelect: (sessionId: number) => void;
}

export const MissionRibbon: React.FC<MissionRibbonProps> = ({
  sessions,
  activeSessionId,
  completedSessions,
  completedChecklist,
  completedExercises,
  quizResults,
  quickChecks,
  bitacora,
  evidences,
  onSelect,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const active = scrollRef.current?.querySelector<HTMLButtonElement>(
      `[data-session-id="${activeSessionId}"]`
    );
    active?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [activeSessionId]);

  const progressInput = {
    completedSessions,
    completedChecklist,
    completedExercises,
    quizResults,
    quickChecks,
    bitacora,
    evidences,
  };

  return (
    <div className="space-y-2 no-print">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <Map className="w-4 h-4 text-sky-600" aria-hidden="true" />
          Elige tu sesión
        </div>
        <span className="sm:hidden text-[11px] text-slate-500 dark:text-slate-400">
          Desliza para ver más →
        </span>
      </div>

      <div
        ref={scrollRef}
        className="no-scrollbar flex gap-3 overflow-x-auto pb-2 snap-x"
        aria-label="Mapa de las ocho sesiones"
      >
        {sessions.map((session) => {
          const isActive = session.id === activeSessionId;
          const prog = getSessionProgress(session, progressInput);

          return (
            <button
              key={session.id}
              type="button"
              data-session-id={session.id}
              onClick={() => onSelect(session.id)}
              aria-current={isActive ? 'step' : undefined}
              className={`w-[180px] min-h-[138px] p-3.5 rounded-2xl border-2 text-left flex flex-col justify-between shrink-0 snap-start cursor-pointer transition-colors ${
                isActive
                  ? 'border-sky-600 bg-sky-600 text-white shadow-lg shadow-sky-600/20'
                  : prog.isCompleted
                  ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30 text-slate-900 dark:text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white hover:border-sky-400'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className={`text-[11px] uppercase tracking-wide font-bold ${isActive ? 'text-sky-100' : 'text-slate-500 dark:text-slate-400'}`}>
                    Sesión {session.id}
                  </p>
                  <p className="text-2xl font-display font-bold tabular-nums leading-tight">
                    {String(session.id).padStart(2, '0')}
                  </p>
                </div>
                {prog.isCompleted ? (
                  <CheckCircle2 className={`w-5 h-5 ${isActive ? 'text-white' : 'text-emerald-600'}`} aria-hidden="true" />
                ) : (
                  <Clock className={`w-4 h-4 ${isActive ? 'text-sky-100' : 'text-slate-400'}`} aria-hidden="true" />
                )}
              </div>

              <p className={`text-xs font-semibold line-clamp-2 ${isActive ? 'text-white' : ''}`}>
                {session.title.split('·')[1]?.trim() || session.title}
              </p>

              <div className="space-y-1">
                <div className={`h-1.5 rounded-full overflow-hidden ${isActive ? 'bg-sky-800/60' : 'bg-slate-200 dark:bg-slate-800'}`}>
                  <div
                    className={`h-full rounded-full transition-all ${
                      isActive ? 'bg-white' : prog.isCompleted ? 'bg-emerald-500' : 'bg-sky-600'
                    }`}
                    style={{ width: `${prog.percent}%` }}
                  />
                </div>
                <p className={`text-[11px] tabular-nums ${isActive ? 'text-sky-100' : 'text-slate-500 dark:text-slate-400'}`}>
                  {getSessionPlan(session).totalMinutes}m · {prog.percent}% · {prog.checklistDone}/{prog.checklistTotal} fases
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
