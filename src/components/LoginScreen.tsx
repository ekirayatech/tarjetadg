import React, { useState, useEffect } from 'react';
import {
  Cloud,
  Volume2,
  Square,
  Loader2,
  AlertCircle,
  ExternalLink,
  NotebookPen,
  Clock3,
  CircleHelp,
} from 'lucide-react';
import { ttsService } from '../utils/ttsService';
import { TTSEngine, VoiceTone } from '../types';

interface LoginScreenProps {
  onGoogleSignIn: () => Promise<void>;
  onGuestAccess: () => void;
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
  '¡Bienvenido al Cuaderno Virtual de Campo del Colegio Bilingüe Ekirayá! Estás en el módulo CV 1.1: Diseño Gráfico y Marca Personal. Aquí recorrerás ocho sesiones interactivas de setenta minutos. Cada actividad tiene instrucciones claras y tu bitácora se guarda sola. Puedes entrar sin cuenta para usar este equipo, o ingresar con Google para tener tu avance en cualquier dispositivo.';

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onGoogleSignIn,
  onGuestAccess,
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
      if (!cancelledRef.current) setIsLoadingWelcome(false);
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
    <div className="min-h-screen bg-slate-50 text-slate-800 flex items-center justify-center p-4 sm:p-6 md:p-10 font-sans">
      <div className="w-full max-w-5xl bg-white rounded-3xl border-2 border-sky-200 shadow-sm p-6 sm:p-10 md:p-14">
        <p className="text-xs sm:text-sm font-semibold text-sky-700 mb-3">
          Colegio Bilingüe Ekirayá — Educación Montessori · Código CV-1.1
        </p>

        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 leading-tight mb-4">
          CV-1.1 Diseño Gráfico y Marca Personal
        </h1>

        <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed mb-7">
          Cuaderno virtual autoguiado con 8 sesiones de 70 minutos, instrucciones claras para
          cada actividad, simuladores interactivos, quizzes y una bitácora que se guarda sola.
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            type="button"
            onClick={handleSignInClick}
            disabled={authLoading}
            className="min-h-[48px] px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-65 text-white font-bold text-sm flex items-center justify-center gap-2.5 shadow-sm transition active:scale-[0.99]"
          >
            {authLoading ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            ) : (
              <Cloud className="w-4 h-4 shrink-0" />
            )}
            <span>
              {authLoading
                ? 'Conectando con Google…'
                : 'Entrar con Google (avance en la nube)'}
            </span>
          </button>

          <button
            type="button"
            onClick={onGuestAccess}
            className="min-h-[48px] px-5 py-3 rounded-xl border-2 border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-900 font-bold text-sm flex items-center justify-center gap-2 transition active:scale-[0.99]"
          >
            <NotebookPen className="w-4 h-4 shrink-0" />
            Entrar sin cuenta (este equipo)
          </button>

          <button
            type="button"
            onClick={handleToggleWelcomeAudio}
            className={`min-h-[48px] px-5 py-3 rounded-xl border font-semibold text-sm flex items-center justify-center gap-2 transition active:scale-[0.99] ${
              isSpeakingWelcome
                ? 'bg-sky-700 border-sky-700 text-white'
                : 'bg-white hover:bg-sky-50 border-sky-200 text-slate-800'
            }`}
          >
            {isLoadingWelcome ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            ) : isSpeakingWelcome ? (
              <Square className="w-3.5 h-3.5 fill-current shrink-0" />
            ) : (
              <Volume2 className="w-4 h-4 text-sky-700 shrink-0" />
            )}
            <span>{isSpeakingWelcome ? 'Detener bienvenida' : 'Escuchar bienvenida'}</span>
          </button>
        </div>

        <p className="text-xs text-slate-500 mt-3">
          Con Google, tu progreso y tu bitácora se sincronizan y puedes retomarlos desde otro
          dispositivo. Sin cuenta, todo queda guardado en este navegador.
        </p>

        {authError && (
          <div className="mt-5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{authError}</span>
            </div>
            {isInIframe && (
              <a
                href={window.location.href}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-800 font-bold text-xs flex items-center gap-1.5 hover:bg-amber-100/60 transition shrink-0 self-start sm:self-center"
              >
                Abrir en pestaña nueva
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        )}

        <hr className="border-t border-slate-200 my-8 sm:my-10" />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
          <div className="space-y-1.5">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <CircleHelp className="w-4 h-4 text-sky-600" />
              Instrucciones claras
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Cada actividad dice qué hacer, cómo hacerlo y cómo saber que terminaste.
            </p>
          </div>
          <div className="space-y-1.5">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Clock3 className="w-4 h-4 text-sky-600" />
              8 sesiones de 70 minutos
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Teoría, ejercicios, guía visual, laboratorio, quiz y bitácora en cada sesión.
            </p>
          </div>
          <div className="space-y-1.5">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <NotebookPen className="w-4 h-4 text-sky-600" />
              Bitácora siempre disponible
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Entradas fechadas por sesión, con autoguardado local y respaldo en la nube.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
