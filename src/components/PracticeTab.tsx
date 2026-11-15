import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  ListChecks, 
  Save, 
  ShieldCheck, 
  ShieldAlert, 
  KeyRound, 
  FolderPlus,
  Play,
  Pause,
  RotateCcw,
  Timer
} from 'lucide-react';
import { SessionData } from '../types';

interface PracticeTabProps {
  session: SessionData;
  completedChecklist: string[];
  onToggleChecklistItem: (itemId: string) => void;
  evidence: string;
  onSaveEvidence: (text: string) => void;
  isCheckpointValidated: boolean;
  onOpenCheckpointModal: () => void;
}

const TOTAL_CLASS_SECONDS = 70 * 60;

const parseMinutes = (timeLabel: string): number => {
  const match = timeLabel.match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
};

const formatClock = (totalSeconds: number): string => {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export const PracticeTab: React.FC<PracticeTabProps> = ({
  session,
  completedChecklist,
  onToggleChecklistItem,
  evidence,
  onSaveEvidence,
  isCheckpointValidated,
  onOpenCheckpointModal,
}) => {
  const [localEvidence, setLocalEvidence] = useState(evidence);
  const [justSaved, setJustSaved] = useState(false);

  // Temporizador de clase de 70 minutos
  const [secondsLeft, setSecondsLeft] = useState<number>(TOTAL_CLASS_SECONDS);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  useEffect(() => {
    setLocalEvidence(evidence);
  }, [evidence]);

  useEffect(() => {
    setTimerRunning(false);
    setSecondsLeft(TOTAL_CLASS_SECONDS);
  }, [session.id]);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  const handleEvidenceChange = (val: string) => {
    setLocalEvidence(val);
    onSaveEvidence(val);
    setJustSaved(true);
    const timer = setTimeout(() => setJustSaved(false), 2000);
    return () => clearTimeout(timer);
  };

  const totalItems = session.checklist.length;
  const doneItems = session.checklist.filter(item => completedChecklist.includes(item.id)).length;
  const progressPct = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;

  // Cálculo dinámico exacto desde las fases de la sesión
  const totalMinutes = session.checklist.reduce((acc, item) => acc + parseMinutes(item.time), 0);
  const doneMinutes = session.checklist
    .filter(item => completedChecklist.includes(item.id))
    .reduce((acc, item) => acc + parseMinutes(item.time), 0);

  const theoryExerciseMins = session.checklist[0] ? parseMinutes(session.checklist[0].time) : 15;
  const closingMins = session.id === 8
    ? (parseMinutes(session.checklist[3]?.time || '15') + parseMinutes(session.checklist[4]?.time || '10'))
    : parseMinutes(session.checklist[session.checklist.length - 1]?.time || '15');
  const practiceMins = Math.max(0, totalMinutes - theoryExerciseMins - closingMins);

  // Etapa recomendada según tiempo transcurrido en el temporizador
  const elapsedSeconds = TOTAL_CLASS_SECONDS - secondsLeft;
  const elapsedMinutes = Math.floor(elapsedSeconds / 60);
  const timerProgressPct = Math.min(100, Math.round((elapsedSeconds / TOTAL_CLASS_SECONDS) * 100));

  const currentStage =
    secondsLeft === 0
      ? { label: '¡Tiempo cumplido (70:00)! Exporta tu Quiz PDF y guarda bitácora', badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200' }
      : elapsedMinutes < theoryExerciseMins
      ? { label: `Tramo 1 (0–${theoryExerciseMins}m): Teoría y Ejercicios interactivos`, badgeClass: 'bg-purple-100 text-purple-800 border-purple-200' }
      : elapsedMinutes < totalMinutes - closingMins
      ? {
          label: `Tramo 2 (${theoryExerciseMins}–${totalMinutes - closingMins}m): Práctica técnica, Simulador${session.checkpoint ? ' y Checkpoint' : ''}`,
          badgeClass: 'bg-rose-100 text-rose-800 border-rose-200'
        }
      : { label: `Tramo 3 (${totalMinutes - closingMins}–${totalMinutes}m): Quiz evaluativo, PDF y Bitácora`, badgeClass: 'bg-amber-100 text-amber-800 border-amber-200' };

  return (
    <div className="space-y-4">
      {/* 1. CRONOGRAMA 70 MIN + TEMPORIZADOR DE CLASE */}
      <div className="bg-white/85 border border-purple-100/90 rounded-2xl p-3.5 space-y-3 text-xs text-slate-700 shadow-2xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-gradient-to-br from-[#9381ff] to-[#b8c0ff] text-white rounded-lg shadow-2xs">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-slate-800">Cronograma de Trabajo Autónomo</span>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Total: {totalMinutes} min exactos
                </span>
              </div>
              <span className="text-[11px] text-slate-500">
                Tiempo ejecutado según tu checklist: <strong className="text-slate-700">{doneMinutes} / {totalMinutes} min</strong>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-purple-50/70 border border-purple-200/60 px-3 py-1.5 rounded-xl font-medium text-[11px] text-slate-700 flex-wrap">
            <span>{theoryExerciseMins}m Teoría y Ejercicios</span>
            <span>•</span>
            <span className="text-[#e07a5f] font-bold">
              {practiceMins}m Práctica{session.checkpoint ? ' y Checkpoint' : ' y Simulador'}
            </span>
            <span>•</span>
            <span>{closingMins}m {session.id === 8 ? 'Quiz y Dossier' : 'Quiz y Bitácora'}</span>
          </div>
        </div>

        {/* Temporizador Montessori interactivo 70:00 */}
        <div className="bg-[#fbf9f6] border border-purple-100 rounded-xl p-2.5 flex flex-col gap-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="flex items-center gap-1.5 font-mono font-black text-sm text-slate-800 bg-white px-2.5 py-1 rounded-lg border border-purple-200/80 shadow-2xs">
                <Timer className={`w-4 h-4 ${timerRunning ? 'text-[#f4978e] animate-pulse' : 'text-[#9381ff]'}`} />
                <span>{formatClock(secondsLeft)}</span>
              </div>
              <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border ${currentStage.badgeClass}`}>
                {currentStage.label}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition active:scale-95 ${
                  timerRunning
                    ? 'bg-[#f4978e] text-white hover:opacity-90'
                    : 'bg-[#9381ff] text-white hover:opacity-90'
                }`}
              >
                {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{timerRunning ? 'Pausar' : secondsLeft === TOTAL_CLASS_SECONDS ? 'Iniciar 70m' : 'Reanudar'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(TOTAL_CLASS_SECONDS);
                }}
                title="Reiniciar temporizador a 70:00"
                className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-white hover:bg-purple-50 text-slate-600 border border-slate-200 flex items-center gap-1 transition active:scale-95"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reiniciar</span>
              </button>
            </div>
          </div>

          <div className="w-full bg-slate-200/70 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-[#9381ff] via-[#b8c0ff] to-[#f4978e] h-full rounded-full transition-all duration-500"
              style={{ width: `${timerProgressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* 2. CHECKLIST DETALLADO CON BARRA DE PROGRESO */}
      <div className="bg-white/85 border border-purple-100 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="font-bold text-xs text-slate-700 uppercase tracking-wider flex items-center gap-2">
            <ListChecks className="w-4 h-4 text-[#9381ff] shrink-0" />
            Plan de Trabajo Técnico Paso a Paso
          </h3>
          <span className="text-xs font-bold text-[#f4978e] bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200 whitespace-nowrap">
            {doneItems} de {totalItems} completados ({progressPct}%)
          </span>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-[#9381ff] via-[#b8c0ff] to-[#f4978e] h-full rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Checklist items */}
        <div className="space-y-2 pt-1">
          {session.checklist.map((item) => {
            const isChecked = completedChecklist.includes(item.id);

            return (
              <label
                key={item.id}
                className={`flex items-start gap-3 p-3 rounded-xl border text-xs cursor-pointer transition select-none ${
                  isChecked
                    ? 'bg-purple-50/60 border-purple-200 text-slate-600'
                    : 'bg-white hover:bg-purple-50/30 border-slate-200 text-slate-700'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => onToggleChecklistItem(item.id)}
                  className="w-4 h-4 rounded mt-0.5 accent-[#9381ff] cursor-pointer shrink-0"
                />
                <div className="flex-1 space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-bold text-purple-800 bg-purple-100/70 px-1.5 py-0.2 rounded border border-purple-200">
                      {item.phase}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      ({item.time})
                    </span>
                  </div>
                  <p className={`font-medium leading-relaxed ${isChecked ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                    {item.text}
                  </p>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      {/* 3. CHECKPOINT DOCENTE OBLIGATORIO (SI APLICA) */}
      {session.checkpoint && (
        <div
          className={`border rounded-2xl p-4 transition-all duration-200 shadow-xs ${
            isCheckpointValidated
              ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950'
              : 'bg-rose-50/60 border-rose-300/80 text-slate-800'
          }`}
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div
                className={`p-2 rounded-xl text-lg shrink-0 ${
                  isCheckpointValidated ? 'bg-emerald-600 text-white' : 'bg-gradient-to-br from-[#f4978e] to-[#f7b2a9] text-white'
                }`}
              >
                {isCheckpointValidated ? (
                  <ShieldCheck className="w-5 h-5" />
                ) : (
                  <ShieldAlert className="w-5 h-5" />
                )}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-xs sm:text-sm uppercase tracking-wide">
                    {session.checkpoint.title}
                  </h4>
                  {isCheckpointValidated && (
                    <span className="text-[10px] bg-emerald-200 text-emerald-900 font-bold px-2 py-0.5 rounded-full border border-emerald-300">
                      APROBADO
                    </span>
                  )}
                </div>
                <p className="text-xs leading-relaxed opacity-90">
                  {session.checkpoint.description}
                </p>
              </div>
            </div>

            <button
              onClick={onOpenCheckpointModal}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs transition active:scale-95 shrink-0 ${
                isCheckpointValidated
                  ? 'bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300'
                  : 'bg-gradient-to-r from-[#f4978e] to-[#f7b2a9] hover:opacity-90 text-white'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>{isCheckpointValidated ? 'Ver Validación Docente' : 'Ingresar Clave Docente'}</span>
            </button>
          </div>
        </div>
      )}

      {/* 4. BITÁCORA Y EVIDENCIA */}
      <div className="bg-white/85 border border-purple-100 rounded-2xl p-4 sm:p-5 space-y-2.5 shadow-xs">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="font-bold text-xs text-slate-700 uppercase tracking-wider flex items-center gap-2">
            <FolderPlus className="w-4 h-4 text-[#9381ff] shrink-0" />
            Bitácora de Campo & Enlaces de Evidencias (.PSD, .SVG, Canva)
          </h3>
          <span className="text-[11px] text-slate-400 flex items-center gap-1 whitespace-nowrap">
            <Save className="w-3.5 h-3.5 text-slate-400" />
            {justSaved ? (
              <span className="text-emerald-600 font-bold">Guardado</span>
            ) : (
              <span>Autoguardado</span>
            )}
          </span>
        </div>

        <textarea
          value={localEvidence}
          onChange={(e) => handleEvidenceChange(e.target.value)}
          rows={3}
          placeholder="Pega aquí el enlace de tu proyecto de Google Drive, Photopea, Penpot o Canva, además de reflexiones o dificultades superadas..."
          className="w-full bg-slate-50/60 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:outline-none focus:border-[#9381ff] focus:ring-1 focus:ring-[#9381ff] font-mono leading-relaxed"
        />
        <p className="text-[10px] text-slate-400">
          Tus notas se guardan de forma local en tu navegador y quedarán consolidadas en tu Dossier Técnico Final de la Sesión 8.
        </p>
      </div>
    </div>
  );
};
