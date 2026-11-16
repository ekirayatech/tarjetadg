import React, { useState, useEffect } from 'react';
import {
  LogIn,
  Volume2,
  Square,
  Loader2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { ttsService } from '../utils/ttsService';
import { TTSEngine, VoiceTone } from '../types';

interface LoginScreenProps {
  onGoogleSignIn: () => Promise<void>;
  authLoading: boolean;
  authError: string | null;
  onClearError: () => void;
  ttsEngine: TTSEngine;
  voiceTone: VoiceTone;
  speechSpeed: number;
  speechPitch: number;
  voiceName: string;
}

const WELCOME_SPEECH =
  '¡Bienvenido al Cuaderno Virtual de Campo del Colegio Bilingüe Ekirayá! Estás en el módulo CV 1.1: Diseño Gráfico y Marca Personal. Aquí recorrerás ocho sesiones interactivas de setenta minutos con ejemplos gráficos en tiempo real, simuladores de Photopea, Penpot y contraste WCAG, ejercicios prácticos, insignias de logros y quizzes exportables en PDF. Para comenzar y guardar tu progreso en la nube, presiona el botón Ingresar con cuenta institucional Google.';

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onGoogleSignIn,
  authLoading,
  authError,
  onClearError,
  ttsEngine,
  voiceTone,
  speechSpeed,
  speechPitch,
  voiceName,
}) => {
  const [isSpeakingWelcome, setIsSpeakingWelcome] = useState(false);
  const [isLoadingWelcome, setIsLoadingWelcome] = useState(false);
  const [isInIframe, setIsInIframe] = useState(false);

  const cancelledRef = React.useRef(false);

  useEffect(() => {
    try {
      setIsInIframe(window.self !== window.top);
    } catch {
      setIsInIframe(true);
    }

    if (ttsEngine === 'gemini') {
      ttsService.prefetch(WELCOME_SPEECH, voiceName, voiceTone);
    }

    return () => {
      cancelledRef.current = true;
      ttsService.stop();
    };
  }, [ttsEngine, voiceName, voiceTone]);

  const handleToggleWelcomeAudio = async () => {
    if (isSpeakingWelcome || isLoadingWelcome) {
      cancelledRef.current = true;
      ttsService.stop();
      setIsSpeakingWelcome(false);
      setIsLoadingWelcome(false);
      return;
    }

    cancelledRef.current = false;
    setIsLoadingWelcome(true);
    setIsSpeakingWelcome(true);

    try {
      await ttsService.speak({
        text: WELCOME_SPEECH,
        engine: ttsEngine,
        voiceName,
        tone: voiceTone,
        speed: speechSpeed,
        pitch: speechPitch,
        onEnd: () => {
          setIsLoadingWelcome(false);
          setIsSpeakingWelcome(false);
        },
      });
      if (!cancelledRef.current) {
        setIsLoadingWelcome(false);
      }
    } catch {
      setIsLoadingWelcome(false);
      setIsSpeakingWelcome(false);
    }
  };

  const handleSignInClick = async () => {
    onClearError();
    if (isSpeakingWelcome) {
      ttsService.stop();
      setIsSpeakingWelcome(false);
    }
    await onGoogleSignIn();
  };

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-slate-800 flex items-center justify-center p-4 sm:p-6 md:p-10 font-sans">
      <div className="w-full max-w-5xl bg-white rounded-3xl border border-[#dce8f3] shadow-xs p-6 sm:p-10 md:p-14 transition-all">
        {/* Kicker institucional sin cápsulas */}
        <p className="text-xs sm:text-sm font-medium text-[#0369a1] mb-3 tracking-tight">
          Colegio Bilingüe Ekirayá — Educación Montessori · Código CV-1.1
        </p>

        {/* Título principal */}
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight mb-4 [text-wrap:balance]">
          CV-1.1 Diseño Gráfico y Marca Personal
        </h1>

        {/* Descripción del entorno de aprendizaje */}
        <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed mb-7">
          Cuaderno virtual autoguiado con lectura en voz latina, 8 sesiones interactivas de
          70 minutos con ejemplos gráficos manipulables, simuladores de capas, máscaras y
          contraste en tiempo real, evaluaciones de intento único exportables en PDF,
          insignias digitales y seguimiento académico en Cloud Firestore.
        </p>

        {/* Acciones principales */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            type="button"
            onClick={handleSignInClick}
            disabled={authLoading}
            className="px-6 py-3 rounded-xl bg-[#00669e] hover:bg-[#005280] disabled:opacity-65 text-white font-bold text-sm flex items-center justify-center gap-2.5 shadow-xs transition active:scale-[0.99] whitespace-nowrap cursor-pointer"
          >
            {authLoading ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            ) : (
              <LogIn className="w-4 h-4 shrink-0" />
            )}
            <span>
              {authLoading
                ? 'Conectando con Google...'
                : 'Ingresar con cuenta institucional Google'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleToggleWelcomeAudio}
            className={`px-5 py-3 rounded-xl border font-semibold text-sm flex items-center justify-center gap-2 transition active:scale-[0.99] whitespace-nowrap cursor-pointer ${
              isSpeakingWelcome
                ? 'bg-[#0369a1] border-[#0369a1] text-white'
                : 'bg-white hover:bg-[#f0f7fc] border-[#bae0f5] text-slate-800'
            }`}
          >
            {isLoadingWelcome ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            ) : isSpeakingWelcome ? (
              <Square className="w-3.5 h-3.5 fill-current shrink-0" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#00669e] shrink-0" />
            )}
            <span>
              {isSpeakingWelcome
                ? 'Detener bienvenida'
                : 'Escuchar bienvenida en voz latina'}
            </span>
          </button>
        </div>

        {/* Alerta de error clara y accionable si el navegador bloquea el popup */}
        {authError && (
          <div className="mt-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{authError}</span>
            </div>
            {isInIframe && (
              <a
                href={window.location.href}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-white border border-rose-300 text-rose-800 font-bold text-xs flex items-center gap-1.5 hover:bg-rose-100/60 transition whitespace-nowrap shrink-0 self-start sm:self-center"
              >
                <span>Abrir en pestaña nueva</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        )}

        {/* Divisor editorial */}
        <hr className="border-t border-slate-200/80 my-8 sm:my-10" />

        {/* Tres pilares de valor del cuaderno */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
          <div className="space-y-1.5">
            <h2 className="text-sm font-bold text-slate-900">
              Voz Latina y Modo Concentración
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Lectura en pantalla en español latinoamericano, ajuste tipográfico accesible
              (90% a 125%), modo concentración sin distracciones y guías visuales paso a paso.
            </p>
          </div>

          <div className="space-y-1.5">
            <h2 className="text-sm font-bold text-slate-900">
              8 Sesiones de 70 Minutos
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Teoría interactiva con ejemplos gráficos en vivo, laboratorios de Photopea,
              Penpot y WCAG, cronómetro Montessori y reto final de marca personal y website.
            </p>
          </div>

          <div className="space-y-1.5">
            <h2 className="text-sm font-bold text-slate-900">
              Quizzes en PDF, Logros y Nube
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Evaluaciones de intento único exportables en PDF, Dossier técnico A4, 8
              insignias digitales desbloqueables y respaldo automático en Cloud Firestore.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
