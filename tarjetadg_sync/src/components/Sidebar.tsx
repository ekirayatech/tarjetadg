import React from 'react';
import {
  BookMarked,
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  ChevronRight,
  Trophy,
  NotebookPen,
  Clock3,
  ClipboardCheck,
} from 'lucide-react';
import { ChapterData, SessionData } from '../types';
import { getSessionPlan } from '../utils/sessionPlan';

interface SidebarProps {
  chapters: ChapterData[];
  currentSessionId: number;
  onSelectSession: (session: SessionData) => void;
  completedSessions: number[];
  validatedCheckpoints: string[];
  unlockedBadgesCount?: number;
  totalBadgesCount?: number;
  onOpenLogros: () => void;
  onOpenBitacora: () => void;
  onOpenTeacherTracking: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  chapters,
  currentSessionId,
  onSelectSession,
  completedSessions,
  validatedCheckpoints,
  unlockedBadgesCount = 0,
  totalBadgesCount = 8,
  onOpenLogros,
  onOpenBitacora,
  onOpenTeacherTracking,
}) => (
  <aside className="bg-white rounded-2xl p-3.5 border-2 border-sky-200 flex flex-col min-h-0 shadow-sm h-full">
    <div className="flex items-center justify-between border-b border-sky-100 pb-2.5 mb-2.5 flex-none">
      <div className="flex items-center gap-2">
        <div className="p-1.5 bg-sky-600 text-white rounded-xl">
          <BookMarked className="w-4 h-4" aria-hidden="true" />
        </div>
        <h2 className="text-xs font-black uppercase tracking-wider text-slate-800">
          Tus 8 sesiones
        </h2>
      </div>
      <span className="text-[10px] bg-sky-50 text-sky-800 font-bold px-2 py-1 rounded-full border border-sky-200 flex items-center gap-1">
        <Clock3 className="w-3 h-3" aria-hidden="true" />
        70 min c/u
      </span>
    </div>

    <div className="space-y-3 flex-1 overflow-y-auto pr-1">
      {chapters.map((chapter) => (
        <div key={chapter.id} className="space-y-1.5">
          <div className="flex justify-between items-center px-2.5 py-1.5 bg-sky-50 rounded-xl border border-sky-100">
            <span className="text-[11px] font-black uppercase text-slate-700 tracking-wide flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sky-500" aria-hidden="true" />
              {chapter.title}
            </span>
            <span className="text-[9px] bg-white text-sky-800 border border-sky-200 px-1.5 py-0.5 rounded-md font-bold shrink-0">
              {chapter.badge}
            </span>
          </div>

          <div className="space-y-1.5 pl-0.5">
            {chapter.sessions.map((session) => {
              const isActive = session.id === currentSessionId;
              const isCompleted = completedSessions.includes(session.id);
              const isCheckpointValid = session.checkpoint && validatedCheckpoints.includes(session.checkpoint.code);
              const plan = getSessionPlan(session);

              return (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => onSelectSession(session)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`w-full min-h-[52px] text-left px-2.5 py-2 rounded-xl text-xs flex items-center justify-between border-2 transition-all active:scale-[0.99] ${
                    isActive
                      ? 'bg-sky-600 text-white font-bold border-sky-600 shadow-sm'
                      : isCompleted
                      ? 'bg-emerald-50/70 border-emerald-200 text-slate-700 hover:border-emerald-400'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-sky-300 hover:bg-sky-50/60'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0 pr-1">
                    <span
                      className={`w-8 h-8 rounded-lg text-[11px] font-black flex items-center justify-center shrink-0 tabular-nums ${
                        isActive ? 'bg-white/20 text-white' : 'bg-sky-50 text-sky-700'
                      }`}
                    >
                      {String(session.id).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-bold">
                        {session.title.split('·')[1]?.trim() || session.title}
                      </div>
                      <div className={`text-[10px] ${isActive ? 'text-sky-100' : 'text-slate-500'}`}>
                        {plan.totalMinutes} min · {isCompleted ? 'Completada' : 'Pendiente'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {session.checkpoint && (
                      isCheckpointValid ? (
                        <ShieldCheck className={`w-4 h-4 ${isActive ? 'text-white' : 'text-emerald-600'}`} aria-label="Validada" />
                      ) : (
                        <ShieldAlert className={`w-4 h-4 ${isActive ? 'text-white' : 'text-amber-600'}`} aria-label="Requiere clave docente" />
                      )
                    )}
                    {isCompleted ? (
                      <CheckCircle2 className={`w-4 h-4 ${isActive ? 'text-white' : 'text-emerald-600'}`} aria-hidden="true" />
                    ) : (
                      <ChevronRight className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-300'}`} aria-hidden="true" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>

    <div className="pt-2.5 mt-2.5 border-t border-sky-100 flex-none space-y-2">
      <button
        type="button"
        onClick={onOpenBitacora}
        className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 flex items-center justify-between text-xs font-bold text-slate-800 transition"
      >
        <span className="flex items-center gap-2">
          <NotebookPen className="w-4 h-4 text-sky-700" aria-hidden="true" />
          Mi bitácora
        </span>
        <ChevronRight className="w-4 h-4 text-sky-700" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onOpenLogros}
        className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-white hover:bg-sky-50 border border-sky-200 flex items-center justify-between text-xs font-bold text-slate-800 transition"
      >
        <span className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-500" aria-hidden="true" />
          Dossier y logros
        </span>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-600 text-white font-black tabular-nums">
          {unlockedBadgesCount}/{totalBadgesCount}
        </span>
      </button>
      <button
        type="button"
        onClick={onOpenTeacherTracking}
        className="w-full min-h-[48px] px-3 py-2 rounded-xl bg-white hover:bg-sky-50 border border-sky-200 flex items-center justify-between text-xs font-bold text-slate-800 transition"
      >
        <span className="flex items-center gap-2">
          <ClipboardCheck className="w-4 h-4 text-sky-700" aria-hidden="true" />
          Seguimiento docente
        </span>
        <ShieldCheck className="w-4 h-4 text-sky-700" aria-label="Requiere clave docente" />
      </button>
    </div>
  </aside>
);
