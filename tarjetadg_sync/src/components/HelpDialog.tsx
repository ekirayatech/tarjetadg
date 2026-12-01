import React, { useEffect } from 'react';
import { CircleHelp, NotebookPen, X } from 'lucide-react';
import { ttsService } from '../utils/ttsService';
import { TTSEngine, VoiceTone } from '../types';

interface HelpDialogProps {
  open: boolean;
  onClose: () => void;
  tts: {
    engine: TTSEngine;
    voiceName: string;
    tone: VoiceTone;
    speed: number;
    pitch: number;
  };
}

const HELP_TEXT =
  'Cómo usar tu cuaderno. Uno: elige una sesión de las ocho. Dos: abre el plan de 70 minutos y sigue las cinco fases. Tres: lee las instrucciones de cada actividad antes de empezar. Cuatro: escribe tu bitácora, que se guarda sola y está disponible en cualquier dispositivo.';

const HELP_STEPS = [
  {
    title: 'Elige tu sesión',
    text: 'En el menú lateral verás las 8 sesiones. En el celular, pulsa «Cambiar sesión». Empieza por la sesión que te indique tu docente.',
  },
  {
    title: 'Sigue las 5 fases',
    text: 'Cada sesión dura 70 minutos. Abre «Ver plan 70m» para ver las fases y marcarlas a medida que avanzas.',
  },
  {
    title: 'Lee las instrucciones',
    text: 'Cada actividad tiene pasos cortos, un ejemplo y la meta final. Puedes escucharlos con el botón de voz.',
  },
  {
    title: 'Tu bitácora siempre está',
    text: 'Escribe entradas fechadas por sesión. Se guardan automáticamente en este equipo y se sincronizan con tu cuenta en la nube.',
  },
];

export const HelpDialog: React.FC<HelpDialogProps> = ({ open, onClose, tts }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-sky-200 bg-white shadow-2xl p-5 sm:p-7 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wide text-sky-700 flex items-center gap-1.5">
              <CircleHelp className="w-4 h-4" aria-hidden="true" />
              Guía rápida
            </div>
            <h2 id="help-title" className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
              Cómo usar tu cuaderno
            </h2>
            <p className="text-sm text-slate-600 mt-1">Cuatro ideas para que no te pierdas.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ayuda"
            className="min-h-[44px] min-w-[44px] p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {HELP_STEPS.map((step, idx) => (
            <div key={step.title} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-sky-600 text-white text-xs font-bold flex items-center justify-center">
                  {idx + 1}
                </span>
                <h3 className="font-bold text-sm text-slate-900">{step.title}</h3>
              </div>
              <p className="text-sm text-slate-700 leading-snug">{step.text}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200">
          <button
            type="button"
            onClick={() =>
              ttsService.speak({
                text: HELP_TEXT,
                engine: tts.engine,
                voiceName: tts.voiceName,
                tone: tts.tone,
                speed: tts.speed,
                pitch: tts.pitch,
              })
            }
            className="min-h-[44px] px-3 rounded-xl border border-sky-200 bg-sky-50 text-sky-800 text-sm font-bold flex items-center gap-2"
          >
            <NotebookPen className="w-4 h-4" aria-hidden="true" />
            Escuchar esta ayuda
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold"
          >
            Entendido, empezar
          </button>
        </div>
      </div>
    </div>
  );
};
