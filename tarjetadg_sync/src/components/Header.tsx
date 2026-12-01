import React from 'react';
import {
  GraduationCap,
  Volume2,
  Square,
  SlidersHorizontal,
  ZoomIn,
  ZoomOut,
  CircleHelp,
  Cloud,
  CloudOff,
  LogIn,
  LogOut,
  CheckCircle2,
  Loader2,
  Contrast,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { TTSEngine } from '../types';

export type SyncStatus = 'local' | 'loading' | 'saving' | 'synced' | 'error';

interface HeaderProps {
  fontSizeLevel: number;
  setFontSizeLevel: React.Dispatch<React.SetStateAction<number>>;
  isPlaying: boolean;
  isLoading: boolean;
  onToggleTTS: () => void;
  openAudioSettings: () => void;
  engine: TTSEngine;
  completedSessionsCount: number;
  totalSessionsCount: number;
  highContrast: boolean;
  setHighContrast: React.Dispatch<React.SetStateAction<boolean>>;
  user: User | null;
  authLoading: boolean;
  syncStatus: SyncStatus;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenHelp: () => void;
}

const iconButton =
  'min-h-[40px] h-10 w-10 inline-flex items-center justify-center rounded-xl border border-sky-200 bg-white text-sky-800 hover:bg-sky-100 transition disabled:opacity-40';

export const Header: React.FC<HeaderProps> = ({
  fontSizeLevel,
  setFontSizeLevel,
  isPlaying,
  isLoading,
  onToggleTTS,
  openAudioSettings,
  engine,
  completedSessionsCount,
  totalSessionsCount,
  highContrast,
  setHighContrast,
  user,
  authLoading,
  syncStatus,
  onSignIn,
  onSignOut,
  onOpenHelp,
}) => {
  const firstName = user?.displayName?.split(' ')[0] || user?.email?.split('@')[0] || 'Estudiante';

  return (
    <header className="no-print bg-white/95 backdrop-blur border-b-2 border-sky-200 px-3 sm:px-4 py-2 flex-none z-30 shadow-sm">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-stretch md:items-center gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div className="bg-sky-600 text-white p-2.5 rounded-2xl shadow-sm shrink-0">
            <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xs sm:text-sm font-black tracking-wide text-slate-900 uppercase truncate">
                Colegio Bilingüe Ekirayá
              </h1>
              <span className="hidden sm:inline-flex text-[10px] bg-sky-50 text-sky-800 border border-sky-200 px-2 py-0.5 rounded-full font-bold">
                Educación Montessori
              </span>
            </div>
            <h2 className="text-[11px] sm:text-xs font-semibold text-slate-600 truncate">
              <span className="hidden sm:inline">Tecnología e Innovación · </span>
              <span className="text-sky-700 font-bold">CV-1.1 Diseño Gráfico y Marca Personal</span>
            </h2>
          </div>
          <span
            className="hidden sm:flex items-center gap-1.5 bg-sky-50 text-sky-800 border border-sky-200 px-2.5 py-1.5 rounded-xl text-xs font-bold tabular-nums shrink-0"
            title="Sesiones completadas"
          >
            <CheckCircle2 className="w-4 h-4" />
            {completedSessionsCount}/{totalSessionsCount}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 w-full md:w-auto justify-between sm:justify-end flex-wrap">
          <div className="flex items-center gap-1 rounded-xl border border-sky-200 bg-sky-50 p-1">
            <button
              type="button"
              onClick={onToggleTTS}
              disabled={isLoading}
              className={`min-h-[36px] px-2.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition ${
                isPlaying
                  ? 'bg-sky-700 text-white'
                  : 'bg-white text-sky-800 hover:bg-sky-100'
              }`}
            >
              {isPlaying ? <Square className="w-3.5 h-3.5 fill-current" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Detener' : isLoading ? 'Cargando…' : 'Escuchar'}</span>
            </button>
            <button
              type="button"
              onClick={openAudioSettings}
              aria-label="Configurar voz"
              title={`Voz: ${engine === 'gemini' ? 'IA' : 'del navegador'}`}
              className="min-h-[36px] w-8 inline-flex items-center justify-center rounded-lg bg-white text-slate-600 hover:bg-sky-100 transition"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-sky-200 bg-sky-50 p-1">
            <button
              type="button"
              onClick={() => setFontSizeLevel((prev) => Math.max(-1, prev - 1))}
              disabled={fontSizeLevel <= -1}
              aria-label="Disminuir tamaño de letra"
              className={iconButton}
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setFontSizeLevel(0)}
              title="Tamaño de letra predeterminado"
              className="min-h-[40px] px-2 rounded-xl bg-white text-slate-700 text-[11px] font-bold border border-sky-200 tabular-nums"
            >
              {fontSizeLevel === 0 ? '100%' : fontSizeLevel === 1 ? '112%' : fontSizeLevel === 2 ? '125%' : '90%'}
            </button>
            <button
              type="button"
              onClick={() => setFontSizeLevel((prev) => Math.min(2, prev + 1))}
              disabled={fontSizeLevel >= 2}
              aria-label="Aumentar tamaño de letra"
              className={iconButton}
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setHighContrast((value) => !value)}
            aria-label={highContrast ? 'Desactivar alto contraste' : 'Activar alto contraste'}
            className={iconButton}
          >
            <Contrast className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenHelp}
            aria-label="Abrir ayuda"
            className="min-h-[40px] h-10 w-10 hidden lg:inline-flex items-center justify-center rounded-xl border border-sky-200 bg-white text-sky-800 hover:bg-sky-100 transition"
          >
            <CircleHelp className="w-4 h-4" />
          </button>

          {user ? (
            <div className="flex items-center gap-1.5 bg-sky-50 border border-sky-200 pl-1.5 pr-1 py-1 rounded-xl">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={firstName}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full border border-sky-200 object-cover shrink-0"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-sky-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {firstName.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="hidden sm:flex flex-col leading-none pr-1">
                <span className="text-[11px] font-bold text-slate-700 truncate max-w-[90px]">{firstName}</span>
                <span className="text-[9px] flex items-center gap-1 mt-0.5 whitespace-nowrap">
                  {syncStatus === 'saving' || syncStatus === 'loading' ? (
                    <>
                      <Loader2 className="w-2.5 h-2.5 text-sky-600 animate-spin" />
                      <span className="text-sky-700 font-semibold">Guardando…</span>
                    </>
                  ) : syncStatus === 'error' ? (
                    <>
                      <CloudOff className="w-2.5 h-2.5 text-amber-600" />
                      <span className="text-amber-700 font-semibold">Solo en este equipo</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                      <span className="text-emerald-700 font-semibold">En la nube</span>
                    </>
                  )}
                </span>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                aria-label="Cerrar sesión"
                className="min-h-[36px] w-8 inline-flex items-center justify-center rounded-lg bg-white text-slate-500 hover:text-rose-600 border border-sky-200 transition"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={authLoading}
              className="min-h-[40px] px-3 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
            >
              {authLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Cloud className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">Guardar en la nube</span>
              <span className="sm:hidden">Nube</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
