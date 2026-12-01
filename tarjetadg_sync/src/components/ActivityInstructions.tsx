import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  ListOrdered,
  Sparkles,
  Square,
  Volume2,
  Loader2,
} from 'lucide-react';
import { SessionData } from '../types';
import { ttsService } from '../utils/ttsService';
import { TTSEngine, VoiceTone } from '../types';
import { getSessionPlan } from '../utils/sessionPlan';

export type ActivityKey =
  | 'theory'
  | 'exercises'
  | 'visual'
  | 'simulator'
  | 'quiz'
  | 'bitacora'
  | 'plan'
  | 'checkpoint';

export interface ActivityInstruction {
  label: string;
  minutes?: string;
  goal: string;
  steps: string[];
  done: string;
  example?: string;
  watchOut?: string;
  tip?: string;
}

/* Lenguaje pensado para estudiantes de 12 a 15 años:
   frases cortas, una acción por paso y una meta visible al final. */
const buildInstructions = (
  activityId: ActivityKey,
  session?: SessionData
): ActivityInstruction => {
  const plan = session ? getSessionPlan(session) : null;
  const tool = session?.tool || 'la herramienta de la sesión';
  const firstPhase = plan?.phases[0];

  switch (activityId) {
    case 'theory':
      return {
        label: 'Paso 1 · Aprende las ideas clave',
        minutes: firstPhase ? `${firstPhase.minutes} min (fase 1)` : undefined,
        goal: 'Lee y mira los ejemplos antes de practicar. No necesitas memorizar: busca entender.',
        steps: [
          'Abre la cápsula que aparece primero y lee el texto principal.',
          'Mira el ejemplo aplicado y el error frecuente para compararlos.',
          'Pulsa «Escuchar» si prefieres oír la cápsula.',
          'Responde el chequeo rápido y lee la explicación, incluso si acertaste.',
          'Cuando termines, pasa a los ejercicios con el botón azul.',
        ],
        done: 'El chequeo rápido queda respondido y aparece su explicación.',
        example:
          session?.slides[0]?.keyExample ||
          'Ejemplo: leo la idea → miro el gráfico → respondo la pregunta corta.',
        watchOut: 'No saltes directo al quiz: los ejemplos te ayudan a responder mejor.',
        tip: 'Si una palabra no queda clara, usa el botón de voz y vuelve a leerla con calma.',
      };

    case 'exercises':
      return {
        label: 'Paso 1 · Ejercita lo aprendido',
        minutes: firstPhase ? `${firstPhase.minutes} min (fase 1)` : undefined,
        goal: 'Tres juegos cortos para fijar los conceptos de esta sesión.',
        steps: [
          'Tarjetas: gira todas las tarjetas y lee la respuesta de cada una.',
          'Empareja: toca una idea de la izquierda y su pareja de la derecha.',
          'Clasifica: coloca cada elemento en el grupo A o en el grupo B.',
          'Revisa el contador «bloques logrados» hasta que muestre 3 de 3.',
        ],
        done: 'Aparece «3 / 3 bloques logrados» y puedes continuar con la guía.',
        example: 'Tarjeta girada → pareja encontrada → elemento clasificado → contador 3/3.',
        watchOut: 'Si te equivocas en el clasificador, vuelve a intentarlo: no hay castigo.',
        tip: 'Haz los bloques en orden. Cada uno practica una parte distinta del tema.',
      };

    case 'visual':
      return {
        label: `Paso 2 · Sigue la guía en ${tool}`,
        minutes: plan?.phases[1] ? `${plan.phases[1].minutes} min (fase 2)` : undefined,
        goal: 'Haz en la herramienta externa los pasos que aparecen aquí.',
        steps: [
          'Si aparece un botón azul «Abrir…», úsalo para ir a la herramienta de la sesión.',
          'Deja esta pestaña abierta y alterna entre la guía y tu diseño.',
          'Lee un paso, hazlo en la herramienta y marca «Paso completado».',
          'Si algo no sale como esperabas, lee el tip de ese paso antes de seguir.',
        ],
        done: 'Los pasos de la guía aparecen marcados y tu archivo está guardado.',
        example: 'Abrir herramienta → leer paso 1 → hacerlo → marcar paso completado.',
        watchOut: 'Cierra tu diseño solo después de guardarlo en la herramienta externa.',
        tip: 'Los atajos de teclado que aparecen en cada tarjeta te ayudan a trabajar más rápido.',
      };

    case 'simulator':
      return {
        label: 'Paso 3 · Prueba en el laboratorio',
        minutes: plan?.phases[2] ? `${plan.phases[2].minutes} min (fase 3)` : undefined,
        goal: 'Cambia los controles y observa qué pasa antes de aplicarlo a tu trabajo.',
        steps: [
          'Mueve los controles del simulador lentamente.',
          'Compara el antes y el después en el dibujo.',
          'Lee el mensaje de retroalimentación que aparece abajo.',
          'Cuando entiendas el efecto, anótalo en tu bitácora.',
        ],
        done: 'Probaste los controles y puedes explicar qué cambió y por qué.',
        example: 'Mover el control → observar el cambio → leer el resultado → escribirlo.',
        watchOut: 'No copies un valor sin mirar qué hace: la idea es entender el efecto.',
        tip: 'El simulador es un espacio seguro: prueba cuantas veces quieras.',
      };

    case 'quiz':
      return {
        label: 'Paso 4 · Comprueba lo aprendido',
        minutes: plan?.phases[4] ? `${plan.phases[4].minutes} min (fase 5)` : undefined,
        goal: 'Un repaso corto para ver qué quedó claro. Equivocarte también ayuda a aprender.',
        steps: [
          'Responde una pregunta a la vez, con calma.',
          'Marca todas las respuestas antes de enviar.',
          'Pulsa «Enviar Intento Único y Calificar» y lee la retroalimentación de cada pregunta.',
          'Descarga el PDF con tus resultados y guárdalo en tu bitácora.',
        ],
        done: 'Aparece tu puntaje, el PDF está descargado y el resultado quedó guardado.',
        example: 'Pregunta 1 → respuesta elegida → explicación leída → puntaje guardado.',
        watchOut: 'El quiz tiene un solo intento oficial: verifica tus respuestas antes de enviar.',
        tip: 'Si no llegas al 80%, vuelve a la teoría y usa el PDF para repasar.',
      };

    case 'bitacora':
      return {
        label: 'Paso 5 · Escribe tu bitácora',
        minutes: '5 min',
        goal: 'Deja un registro claro de lo que hiciste para tu docente y para ti.',
        steps: [
          'Escribe una entrada nueva con la fecha y el número de sesión.',
          'Cuenta qué hiciste, qué aprendiste y qué te costó trabajo.',
          'Pega el enlace de tu archivo o una nota corta si aún no tienes enlace.',
          'Revisa la lista: tus entradas se guardan solas y se sincronizan en la nube.',
        ],
        done: 'Tu entrada aparece en la lista y el estado dice «Guardado en la nube».',
        example: 'Sesión 2: «Aprendí a nombrar capas. Me costó elegir el modo de fusión; lo resolví probando Multiplicar».',
        watchOut: 'Si ves «Guardando…», espera un segundo antes de cerrar la pestaña.',
        tip: 'Una bitácora breve y honesta vale más que un texto largo sin detalles.',
      };

    case 'plan':
      return {
        label: 'Tu plan de 70 minutos',
        minutes: plan?.isValid ? '70 min' : undefined,
        goal: 'Cada sesión tiene cinco fases. Marca cada fase cuando termines.',
        steps: (plan?.phases || []).map(
          (p) => `Fase ${p.index} (${p.minutes} min): ${p.text}`
        ),
        done: 'Las cinco fases aparecen marcadas y el quiz y la bitácora están listos.',
        example: 'Fase 1 ✓ → Fase 2 ✓ → Fase 3 ✓ → Fase 4 ✓ → Fase 5 ✓ = 70 minutos.',
        watchOut: 'El temporizador es una guía: si necesitas más tiempo, pausa y sigue cuando puedas.',
        tip: 'Puedes volver a cualquier fase cuando quieras desde las pestañas azules.',
      };

    case 'checkpoint':
      return {
        label: 'Validación con el docente',
        minutes: '10 min',
        goal: 'Tu docente revisa el trabajo antes de continuar. Necesitas la clave que él o ella te dé.',
        steps: [
          'Termina las fases anteriores y ten tu archivo abierto.',
          'Pulsa «Ingresar clave docente».',
          'Escribe la clave que te dio tu docente y confirma.',
          'Si aparece «Aprobado», ya puedes continuar.',
        ],
        done: 'La validación aparece como «APROBADO» en tu plan y en tu dossier.',
        watchOut: 'No intentes adivinar la clave: pídela a tu docente.',
        tip: 'Si la clave no funciona, revisa espacios y mayúsculas.',
      };

    default:
      return {
        label: 'Actividad',
        goal: 'Sigue los pasos para completar esta actividad.',
        steps: ['Lee las instrucciones.', 'Haz cada paso en orden.', 'Revisa el mensaje final.'],
        done: 'La actividad aparece marcada como completada.',
        tip: 'Usa el botón de voz si quieres escuchar las instrucciones.',
      };
  }
};

interface ReadInstructionsButtonProps {
  text: string;
}

const ReadInstructionsButton: React.FC<ReadInstructionsButtonProps> = ({ text }) => {
  const [busy, setBusy] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      ttsService.stop();
    };
  }, []);

  const handleClick = async () => {
    if (speaking || busy) {
      ttsService.stop();
      setSpeaking(false);
      setBusy(false);
      return;
    }

    setBusy(true);
    const engine = (localStorage.getItem('ekiraya_tts_engine') as TTSEngine) || 'gemini';
    const tone = (localStorage.getItem('ekiraya_voice_tone') as VoiceTone) || 'warm_educator';

    try {
      await ttsService.speak({
        text,
        engine,
        voiceName: localStorage.getItem('ekiraya_voice_name') || 'Kore',
        tone,
        speed: Number(localStorage.getItem('ekiraya_speech_speed') || 1),
        pitch: Number(localStorage.getItem('ekiraya_speech_pitch') || 1.05),
        onEnd: () => {
          if (mounted.current) {
            setSpeaking(false);
            setBusy(false);
          }
        },
      });
      if (mounted.current) setSpeaking(true);
    } catch {
      if (mounted.current) {
        setSpeaking(false);
        setBusy(false);
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`min-h-[44px] px-3 py-2 rounded-xl border text-[11px] font-bold flex items-center gap-1.5 transition active:scale-95 ${
        speaking
          ? 'bg-sky-700 text-white border-sky-700'
          : 'bg-white hover:bg-sky-100 text-sky-800 border-sky-200'
      }`}
      title="Escuchar estas instrucciones en voz alta"
    >
      {busy ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : speaking ? (
        <Square className="w-3.5 h-3.5 fill-current" />
      ) : (
        <Volume2 className="w-3.5 h-3.5" />
      )}
      <span>{speaking ? 'Detener' : 'Escuchar instrucciones'}</span>
    </button>
  );
};

interface ActivityInstructionsProps {
  activityId: ActivityKey;
  session?: SessionData;
  compact?: boolean;
  defaultOpen?: boolean;
  className?: string;
}

export const ActivityInstructions: React.FC<ActivityInstructionsProps> = ({
  activityId,
  session,
  compact = false,
  defaultOpen,
  className = '',
}) => {
  const instruction = buildInstructions(activityId, session);
  const [open, setOpen] = useState<boolean>(defaultOpen ?? !compact);

  useEffect(() => {
    setOpen(defaultOpen ?? !compact);
  }, [activityId, compact, defaultOpen]);

  const speechText = [
    `Instrucciones: ${instruction.label}.`,
    instruction.goal,
    'Pasos:',
    ...instruction.steps.map((step, idx) => `${idx + 1}. ${step}`),
    `Ya terminé cuando: ${instruction.done}.`,
    instruction.example ? `Ejemplo: ${instruction.example}` : '',
    instruction.watchOut ? `Ojo con esto: ${instruction.watchOut}` : '',
    instruction.tip ? `Un tip: ${instruction.tip}` : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section
      data-activity-id={activityId}
      className={`dua-surface rounded-2xl border-2 border-sky-200 bg-sky-50/70 p-4 sm:p-5 ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <span className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <ListOrdered className="w-5 h-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wide text-sky-800 dua-muted">
              Instrucciones {instruction.minutes ? `· ${instruction.minutes}` : ''}
            </div>
            <h4 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
              {instruction.label}
            </h4>
            <p className="text-sm text-slate-700 mt-1 leading-snug">{instruction.goal}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <ReadInstructionsButton text={speechText} />
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-sky-300 bg-white text-xs sm:text-sm font-semibold text-sky-800 hover:bg-sky-100 transition"
          >
            {open ? 'Ocultar pasos' : 'Ver pasos'}
            {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <ol className="space-y-2.5">
            {instruction.steps.map((step, idx) => (
              <li key={`${idx}-${step}`} className="flex items-start gap-2.5 text-sm text-slate-800">
                <span className="w-6 h-6 rounded-full bg-sky-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span className="leading-snug">{step}</span>
              </li>
            ))}
          </ol>

          <div className="space-y-2.5">
            {instruction.example && (
              <div className="p-3 rounded-xl border border-sky-300 bg-sky-100/70 flex items-start gap-2.5">
                <Sparkles className="w-5 h-5 text-sky-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-sm text-sky-950">
                  <div className="font-bold">Así se ve</div>
                  <p className="leading-snug">{instruction.example}</p>
                </div>
              </div>
            )}

            <div className="p-3 rounded-xl border border-emerald-300 bg-emerald-50/80 flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-sm text-emerald-900">
                <div className="font-bold">Ya terminé cuando…</div>
                <p className="leading-snug">{instruction.done}</p>
              </div>
            </div>

            {instruction.watchOut && (
              <div className="p-3 rounded-xl border border-rose-300 bg-rose-50/80 flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-sm text-rose-900">
                  <div className="font-bold">Ojo con esto</div>
                  <p className="leading-snug">{instruction.watchOut}</p>
                </div>
              </div>
            )}

            {instruction.tip && (
              <div className="p-3 rounded-xl border border-amber-300 bg-amber-50/80 flex items-start gap-2.5">
                <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-sm text-amber-900">
                  <div className="font-bold">Un tip</div>
                  <p className="leading-snug">{instruction.tip}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
