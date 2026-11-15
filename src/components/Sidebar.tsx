import React from 'react';
import { 
  BookMarked, 
  ShieldCheck, 
  ShieldAlert, 
  CheckCircle2, 
  ChevronRight,
  Trophy
} from 'lucide-react';
import { ChapterData, SessionData } from '../types';

interface SidebarProps {
  chapters: ChapterData[];
  currentSessionId: number;
  onSelectSession: (session: SessionData) => void;
  completedSessions: number[];
  validatedCheckpoints: string[];
  unlockedBadgesCount?: number;
  totalBadgesCount?: number;
  onOpenLogros?: () => void;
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
}) => {
  return (
    <aside className="bg-white/95 rounded-2xl p-3.5 border border-purple-100/80 flex flex-col min-h-0 shadow-xs h-full">
      {/* HEADER */}
      <div className="flex items-center justify-between border-b border-purple-100/80 pb-2.5 mb-2.5 flex-none">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-rose-50 text-[#e07a5f] rounded-xl border border-rose-100">
            <BookMarked className="w-4 h-4" />
          </div>
          <h2 className="text-xs font-black uppercase tracking-wider text-slate-800">
            Capítulos del Cuaderno
          </h2>
        </div>
        <span className="text-[10px] bg-purple-50 text-purple-900 font-bold px-2 py-0.5 rounded-full border border-purple-100">
          8 Sesiones · 70m
        </span>
      </div>

      {/* SESSIONS LIST */}
      <div className="space-y-3.5 flex-1 overflow-y-auto pr-1">
        {chapters.map((chapter) => (
          <div key={chapter.id} className="space-y-1.5">
            {/* Chapter Header Pill */}
            <div className="flex justify-between items-center px-2.5 py-1.5 bg-[#fbf8fe] hover:bg-[#f6f0fd] rounded-xl border border-purple-100/70 transition">
              <span className="text-[11px] font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#f4a28c]"></span>
                {chapter.title}
              </span>
              <span className="text-[9px] bg-rose-100/60 text-rose-900 border border-rose-200 px-1.5 py-0.5 rounded-md font-bold shrink-0">
                {chapter.badge}
              </span>
            </div>

            {/* Sessions in Chapter */}
            <div className="space-y-1 pl-1">
              {chapter.sessions.map((s) => {
                const isActive = s.id === currentSessionId;
                const isCompleted = completedSessions.includes(s.id);
                const isCheckpoint = Boolean(s.checkpoint);
                const isCheckpointValid = s.checkpoint && validatedCheckpoints.includes(s.checkpoint.code);

                return (
                  <button
                    key={s.id}
                    onClick={() => onSelectSession(s)}
                    className={`w-full text-left px-2.5 py-2 rounded-xl text-xs flex items-center justify-between border transition-all duration-150 group active:scale-[0.99] ${
                      isActive
                        ? 'bg-gradient-to-r from-[#f4978e] to-[#f7b2a9] text-white font-bold border-transparent shadow-xs ring-1 ring-rose-200'
                        : 'bg-white hover:bg-rose-50/50 border-slate-100 text-slate-600 hover:border-rose-200/60'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 pr-1">
                      {isCompleted ? (
                        <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : 'text-emerald-500'}`} />
                      ) : (
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isActive ? 'bg-white' : 'bg-slate-300 group-hover:bg-[#f4a28c]'}`}></span>
                      )}
                      <span className="truncate">{s.title}</span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {isCheckpoint && (
                        <span
                          title={isCheckpointValid ? 'Punto de control validado' : 'Requiere clave docente'}
                          className={`p-1 rounded-md text-[10px] ${
                            isCheckpointValid
                              ? isActive ? 'bg-white/20 text-white' : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                              : isActive ? 'bg-white/20 text-white' : 'bg-amber-50 text-amber-700 border border-amber-100'
                          }`}
                        >
                          {isCheckpointValid ? (
                            <ShieldCheck className="w-3 h-3" />
                          ) : (
                            <ShieldAlert className="w-3 h-3" />
                          )}
                        </span>
                      )}
                      <ChevronRight className={`w-3 h-3 transition-transform ${isActive ? 'text-white translate-x-0.5' : 'text-slate-300 group-hover:text-slate-500'}`} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* FOOTER QUICK ACCESS TO DOSSIER & LOGROS */}
      {onOpenLogros && (
        <div className="pt-2.5 mt-2.5 border-t border-purple-100/80 flex-none">
          <button
            type="button"
            onClick={onOpenLogros}
            className="w-full px-3 py-2 rounded-xl bg-gradient-to-r from-[#f4f1fb] to-[#fdf4f2] hover:from-[#ece6fa] hover:to-[#fbeae6] border border-purple-200/80 flex items-center justify-between text-xs font-bold text-slate-800 transition active:scale-[0.99]"
          >
            <span className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" />
              <span>Dossier & Logros</span>
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white text-[#9381ff] border border-purple-200 font-black">
              {unlockedBadgesCount}/{totalBadgesCount}
            </span>
          </button>
        </div>
      )}
    </aside>
  );
};
