import React from 'react';
import { 
  GraduationCap, 
  Volume2, 
  Square, 
  SlidersHorizontal, 
  ZoomIn, 
  ZoomOut, 
  Sparkles,
  Zap,
  Award,
  Cloud,
  CloudOff,
  LogIn,
  LogOut,
  CheckCircle2,
  Loader2,
  Focus
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { TTSEngine, VoiceTone } from '../types';

export type SyncStatus = 'local' | 'loading' | 'saving' | 'synced' | 'error';

interface HeaderProps {
  fontSizeLevel: number; // -1, 0, 1, 2
  setFontSizeLevel: React.Dispatch<React.SetStateAction<number>>;
  isPlaying: boolean;
  isLoading: boolean;
  onToggleTTS: () => void;
  openAudioSettings: () => void;
  engine: TTSEngine;
  tone: VoiceTone;
  speed: number;
  completedSessionsCount: number;
  totalSessionsCount: number;
  highContrast: boolean;
  setHighContrast: React.Dispatch<React.SetStateAction<boolean>>;
  user: User | null;
  authLoading: boolean;
  syncStatus: SyncStatus;
  onSignIn: () => void;
  onSignOut: () => void;
  onEnterFocusMode: () => void;
}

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
  user,
  authLoading,
  syncStatus,
  onSignIn,
  onSignOut,
  onEnterFocusMode,
}) => {
  const firstName = user?.displayName?.split(' ')[0] || user?.email?.split('@')[0] || 'Estudiante';

  return (
    <header className="bg-white/90 backdrop-blur-xs border-b-2 border-rose-200/60 px-3 sm:px-4 py-2 sm:py-2.5 flex-none z-30 shadow-xs transition-colors">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-stretch md:items-center gap-2 md:gap-3">
        
        {/* LOGO INSTITUCIONAL EKIRAYÁ */}
        <div className="flex items-center gap-2.5 sm:gap-3 w-full md:w-auto justify-between md:justify-start min-w-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="bg-gradient-to-br from-[#9381ff] via-[#b8b8ff] to-[#f8edeb] text-white p-2 sm:p-2.5 rounded-xl sm:rounded-2xl font-black text-xl shadow-xs border border-purple-200 flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6 text-[#4a4e69]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <h1 className="text-xs sm:text-sm font-black tracking-wider text-slate-800 uppercase font-sans truncate">
                  Colegio Bilingüe Ekirayá
                </h1>
                <span className="hidden sm:inline-flex text-[10px] bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-full font-bold items-center gap-1 shadow-2xs whitespace-nowrap">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                  Educación Montessori
                </span>
              </div>
              <h2 className="text-[11px] sm:text-xs font-semibold text-slate-600 truncate">
                <span className="hidden sm:inline">Área de Tecnología e Innovación · </span>
                <span className="text-[#e07a5f] font-bold">CV-1.1 Diseño Gráfico y Marca Personal</span>
              </h2>
              <p className="text-[10px] text-slate-400 hidden lg:block">
                Entorno de Aprendizaje Autoguiado · Cuaderno Virtual de Campo (8 Sesiones de 70 min)
              </p>
            </div>
          </div>

          {/* Progress pill on small screens */}
          <div className="md:hidden flex items-center gap-1 bg-rose-50 text-rose-800 border border-rose-200 px-2 py-1 rounded-xl text-[10px] font-bold shrink-0 tabular-nums">
            <Award className="w-3.5 h-3.5 text-[#e07a5f]" />
            <span>{completedSessionsCount}/{totalSessionsCount}</span>
          </div>
        </div>

        {/* CONTROLES DE LECTURA, AUDIO LATINO, TAMAÑO & CUENTA EN LA NUBE */}
        <div className="flex items-center gap-1.5 sm:gap-2 w-full md:w-auto justify-between sm:justify-end flex-wrap">
          
          {/* Progress badge (Desktop) */}
          <div className="hidden xl:flex items-center gap-1.5 bg-[#fbf5f3] border border-rose-100 px-2.5 py-1.5 rounded-xl text-xs text-slate-600 whitespace-nowrap shrink-0 tabular-nums">
            <Award className="w-4 h-4 text-[#e07a5f]" />
            <span className="text-[11px] font-semibold">Progreso:</span>
            <span className="font-bold text-[#e07a5f]">{completedSessionsCount}/{totalSessionsCount}</span>
          </div>

          {/* TTS Main Control Pill */}
          <div className="flex items-center bg-[#f7f4f9] p-1 rounded-xl border border-purple-100 shadow-inner gap-1 shrink-0">
            <button
              onClick={onToggleTTS}
              disabled={isLoading}
              title="Escuchar audio pedagógico con voz latina fluida"
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 sm:gap-2 transition shadow-xs active:scale-95 whitespace-nowrap shrink-0 ${
                isPlaying
                  ? 'bg-rose-500 hover:bg-rose-600 text-white animate-pulse'
                  : isLoading
                  ? 'bg-[#f4a28c] text-white cursor-wait'
                  : 'bg-[#f4978e] hover:bg-[#ea867d] text-white'
              }`}
            >
              {isPlaying ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Pausar</span>
                  <span className="flex items-end gap-0.5 h-3 ml-1">
                    <span className="w-0.5 bg-white rounded-full wave-bar"></span>
                    <span className="w-0.5 bg-white rounded-full wave-bar"></span>
                    <span className="w-0.5 bg-white rounded-full wave-bar"></span>
                    <span className="w-0.5 bg-white rounded-full wave-bar"></span>
                  </span>
                </>
              ) : isLoading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Sintetizando...</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5" />
                  <span className="sm:hidden">Escuchar</span>
                  <span className="hidden sm:inline">Escuchar Ficha</span>
                  <span className="text-[10px] bg-black/10 px-1.5 py-0.2 rounded font-normal hidden xl:inline">
                    {engine === 'gemini' ? 'IA Neuronal' : '0ms Latina'}
                  </span>
                </>
              )}
            </button>

            {/* Quick Engine Indicator & Settings Trigger */}
            <button
              onClick={openAudioSettings}
              title="Configurar Voz Latina, Tono, Velocidad y Motor"
              className="p-1.5 bg-white hover:bg-rose-50 text-slate-600 hover:text-[#e07a5f] rounded-lg text-xs border border-purple-100 transition shadow-2xs flex items-center gap-1 shrink-0"
            >
              {engine === 'gemini' ? (
                <Sparkles className="w-3.5 h-3.5 text-[#b388eb]" />
              ) : (
                <Zap className="w-3.5 h-3.5 text-amber-500" />
              )}
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* AJUSTES DE TAMAÑO ACCESIBLE */}
          <div className="hidden sm:flex items-center gap-1 bg-[#f7f4f9] p-1 rounded-xl border border-purple-100 shadow-inner shrink-0">
            <button
              onClick={() => setFontSizeLevel(prev => Math.max(-1, prev - 1))}
              disabled={fontSizeLevel <= -1}
              title="Disminuir tamaño de letra (A-)"
              className="w-7 h-7 bg-white hover:bg-rose-50 disabled:opacity-40 text-slate-700 font-bold rounded-lg text-xs border border-purple-100 flex items-center justify-center shadow-2xs transition"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setFontSizeLevel(0)}
              title="Tamaño de letra predeterminado (100%)"
              className="px-2 h-7 bg-white hover:bg-rose-50 text-slate-700 font-semibold rounded-lg text-[11px] border border-purple-100 flex items-center justify-center shadow-2xs transition tabular-nums"
            >
              {fontSizeLevel === 0 ? '100%' : fontSizeLevel === 1 ? '112%' : fontSizeLevel === 2 ? '125%' : '90%'}
            </button>
            <button
              onClick={() => setFontSizeLevel(prev => Math.min(2, prev + 1))}
              disabled={fontSizeLevel >= 2}
              title="Aumentar tamaño de letra (A+)"
              className="w-7 h-7 bg-white hover:bg-rose-50 disabled:opacity-40 text-slate-700 font-bold rounded-lg text-xs border border-purple-100 flex items-center justify-center shadow-2xs transition"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* MODO CONCENTRACIÓN */}
          <button
            type="button"
            onClick={onEnterFocusMode}
            title="Ocultar menú lateral y distracciones para concentrarse en la teoría"
            className="px-2.5 py-1.5 bg-[#f4f1fb] hover:bg-[#e8e1fa] text-[#6b5ce7] border border-purple-200 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs transition active:scale-95 whitespace-nowrap shrink-0"
          >
            <Focus className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Modo Concentración</span>
            <span className="hidden sm:inline lg:hidden">Concentración</span>
          </button>

          {/* CUENTA EN LA NUBE & ESTADO DE SINCRONIZACIÓN */}
          {user ? (
            <div className="flex items-center gap-1.5 bg-[#f4f1fb] border border-purple-200/80 pl-1.5 sm:pl-2 pr-1 py-1 rounded-xl shadow-2xs shrink-0">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={firstName}
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-full border border-purple-200 object-cover shrink-0"
                />
              ) : (
                <div className="w-6 h-6 rounded-full bg-[#9381ff] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                  {firstName.charAt(0).toUpperCase()}
                </div>
              )}

              <div className="hidden sm:flex flex-col leading-none pr-1">
                <span className="text-[11px] font-bold text-slate-700 truncate max-w-[95px]">
                  {firstName}
                </span>
                <span className="text-[9px] flex items-center gap-1 mt-0.5 whitespace-nowrap">
                  {syncStatus === 'saving' || syncStatus === 'loading' ? (
                    <>
                      <Loader2 className="w-2.5 h-2.5 text-[#9381ff] animate-spin" />
                      <span className="text-[#9381ff] font-semibold">Guardando...</span>
                    </>
                  ) : syncStatus === 'error' ? (
                    <>
                      <CloudOff className="w-2.5 h-2.5 text-rose-500" />
                      <span className="text-rose-600 font-semibold">Error de red</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-2.5 h-2.5 text-emerald-500" />
                      <span className="text-emerald-700 font-semibold">En la nube</span>
                    </>
                  )}
                </span>
              </div>

              <button
                onClick={onSignOut}
                title="Cerrar sesión (ideal al terminar en un computador compartido)"
                className="p-1.5 bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-lg border border-purple-100 transition"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={onSignIn}
              disabled={authLoading}
              title="Inicia sesión con tu cuenta Google para guardar tu avance en la nube"
              className="px-2.5 sm:px-3 py-1.5 bg-[#9381ff] hover:bg-[#7f6df2] disabled:opacity-60 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition active:scale-95 whitespace-nowrap shrink-0"
            >
              {authLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <LogIn className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">Guardar en la nube</span>
              <span className="sm:hidden">Nube</span>
              <Cloud className="w-3.5 h-3.5 hidden lg:inline opacity-80" />
            </button>
          )}

        </div>

      </div>
    </header>
  );
};

