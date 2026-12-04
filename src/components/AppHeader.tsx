import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CircleHelp,
  GraduationCap,
  Home,
  Loader2,
  LogIn,
  LogOut,
  Map,
  ShieldCheck,
  Square,
  Trophy,
  Volume2,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { AppView } from '../appView';

type SyncLabel = 'local' | 'loading' | 'saving' | 'synced' | 'error';

interface AppHeaderProps {
  appView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenSession: (sessionId: number) => void;
  currentSessionId: number;
  completedCount: number;
  totalSessions: number;
  unlockedBadges: number;
  totalBadges: number;
  isPlaying: boolean;
  onToggleTTS: () => void;
  user: User | null;
  isTeacher: boolean;
  authLoading: boolean;
  syncStatus: SyncLabel;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenHelp: () => void;
}

const NAV_ITEMS: Array<{
  id: AppView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  teacherOnly?: boolean;
}> = [
  { id: 'overview', label: 'Inicio', icon: Home },
  { id: 'sessions', label: 'Sesión', icon: Map },
  { id: 'progress', label: 'Logros', icon: Trophy },
  { id: 'teacher', label: 'Docentes', icon: ShieldCheck, teacherOnly: true },
];

export const AppHeader: React.FC<AppHeaderProps> = ({
  appView,
  onNavigate,
  onOpenSession,
  currentSessionId,
  completedCount,
  totalSessions,
  unlockedBadges,
  totalBadges,
  isPlaying,
  onToggleTTS,
  user,
  isTeacher,
  authLoading,
  syncStatus,
  onSignIn,
  onSignOut,
  onOpenHelp,
}) => {
  const syncText =
    syncStatus === 'saving' || syncStatus === 'loading'
      ? 'Guardando…'
      : syncStatus === 'error'
      ? 'Error al guardar'
      : syncStatus === 'synced'
      ? 'Guardado'
      : 'Este equipo';

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur px-4 sm:px-6 lg:px-8 py-3">
      <div className="w-full flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('overview')}
          className="flex items-center gap-2.5 text-left cursor-pointer shrink-0"
          aria-label="Ir al inicio"
        >
          <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-sky-500/25">
            <GraduationCap className="w-5 h-5" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm sm:text-base font-bold font-display leading-tight text-slate-900 dark:text-white">
              Ekirayá · Diseño Gráfico
            </span>
            <span className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400">
              Tarjeta autoguiada CV-1.1
            </span>
          </span>
        </button>

        {user && (
          <nav className="hidden lg:flex items-center gap-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800 p-1.5" aria-label="Navegación principal">
            {NAV_ITEMS.filter((item) => !item.teacherOnly || isTeacher).map((item) => {
              const Icon = item.icon;
              const isActive = appView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    item.id === 'sessions' ? onOpenSession(currentSessionId) : onNavigate(item.id)
                  }
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl text-sm font-semibold cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-700/60'
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-300 tabular-nums">
            <CheckCircle2 className="w-4 h-4 text-sky-600" aria-hidden="true" />
            {completedCount}/{totalSessions}
          </span>
          <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 text-xs font-bold">
            <Trophy className="w-4 h-4 fill-current" aria-hidden="true" />
            {unlockedBadges}/{totalBadges}
          </span>
          <button
            type="button"
            onClick={onToggleTTS}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            aria-label={isPlaying ? 'Detener lectura en voz' : 'Escuchar esta sesión'}
          >
            {isPlaying ? <Square className="w-4 h-4 text-rose-600" /> : <Volume2 className="w-4 h-4 text-sky-600" />}
            <span className="hidden xl:inline">{isPlaying ? 'Detener' : 'Escuchar'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenHelp}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <CircleHelp className="w-4 h-4 text-sky-600" aria-hidden="true" />
            Ayuda
          </button>
          {user ? (
            <>
              <span
                className={`hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border ${
                  syncStatus === 'error'
                    ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                    : syncStatus === 'saving' || syncStatus === 'loading'
                    ? 'bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300'
                    : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                }`}
              >
                {syncStatus === 'saving' || syncStatus === 'loading' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : syncStatus === 'error' ? (
                  <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {syncText}
              </span>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[44px] text-xs font-semibold text-white bg-slate-900 dark:bg-sky-600 rounded-xl hover:bg-slate-800 dark:hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Salir</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={authLoading}
              onClick={onSignIn}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] text-xs font-semibold text-white bg-sky-700 rounded-xl hover:bg-sky-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-70"
            >
              {authLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
              <span>{authLoading ? 'Conectando…' : 'Ingresar'}</span>
            </button>
          )}
        </div>
      </div>
      <div className="lg:hidden mt-2 flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
        <span className="font-semibold tabular-nums">
          {completedCount}/{totalSessions} sesiones · {unlockedBadges}/{totalBadges} insignias
        </span>
        <span className={syncStatus === 'error' ? 'text-rose-600' : 'text-sky-700 dark:text-sky-300'}>
          {syncText}
        </span>
      </div>
    </header>
  );
};
