import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock3,
  KeyRound,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  ShieldAlert,
  X,
} from 'lucide-react';
import { SessionData } from '../types';
import { SESSION_DURATION_MINUTES, getSessionPlan } from '../utils/sessionPlan';
import { ActivityInstructions } from './ActivityInstructions';

interface PlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: SessionData;
  completedChecklist: string[];
  onToggleChecklistItem: (id: string) => void;
  isCheckpointValidated: boolean;
  onOpenCheckpointModal: () => void;
  onGoToLab: () => void;
}

const formatClock = (seconds: number): string => {
  const safe = Math.max(0, seconds);
  return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`;
};

export const PlanModal: React.FC<PlanModalProps> = ({
  isOpen,
  onClose,
  session,
  completedChecklist,
  onToggleChecklistItem,
  isCheckpointValidated,
  onOpenCheckpointModal,
  onGoToLab,
}) => {
  const plan = getSessionPlan(session);
  const totalSeconds = SESSION_DURATION_MINUTES * 60;
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setSecondsLeft(totalSeconds);
    setRunning(false);
  }, [session.id, isOpen, totalSeconds]);

  useEffect(() => {
    if (!isOpen || !running) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isOpen, running]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const doneCount = session.checklist.filter((item) => completedChecklist.includes(item.id)).length;
  const doneMinutes = session.checklist
    .filter((item) => completedChecklist.includes(item.id))
    .reduce((sum, item) => sum + Number(item.time.match(/\d+/)?.[0] || 0), 0);
  const progressPct = session.checklist.length
    ? Math.round((doneCount / session.checklist.length) * 100)
    : 0;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="plan-modal-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl border border-sky-200 bg-white shadow-2xl p-5 sm:p-7 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wide text-sky-700">
              Sesión {session.id} · Plan de trabajo
            </div>
            <h2 id="plan-modal-title" className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
              Tu plan de {SESSION_DURATION_MINUTES} minutos
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Marca cada fase cuando termines. Puedes pausar el temporizador cuando lo necesites.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar plan"
            className="min-h-[44px] min-w-[44px] p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <ActivityInstructions activityId="plan" session={session} defaultOpen />

        <section className="rounded-2xl border-2 border-sky-200 bg-sky-50/60 p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center">
                <Clock3 className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <div className="font-bold text-slate-900">
                  Temporizador de la sesión
                </div>
                <div className="text-xs text-slate-600">
                  {doneMinutes} de {plan.totalMinutes} minutos marcados
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xl font-black text-sky-800 tabular-nums">
                {formatClock(secondsLeft)}
              </span>
              <button
                type="button"
                onClick={() => setRunning((value) => !value)}
                className="min-h-[44px] px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5"
              >
                {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {running ? 'Pausar' : secondsLeft === totalSeconds ? 'Iniciar' : 'Reanudar'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(totalSeconds);
                }}
                aria-label="Reiniciar temporizador"
                className="min-h-[44px] px-3 rounded-xl border border-sky-200 bg-white text-sky-800 text-xs font-bold flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="hidden sm:inline">Reiniciar</span>
              </button>
            </div>
          </div>

          <div className="h-2 rounded-full bg-white overflow-hidden border border-sky-200">
            <div
              className="h-full bg-sky-600 rounded-full transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </section>

        <section className="space-y-2.5">
          <h3 className="text-sm font-bold text-slate-900">Las {plan.phases.length} fases</h3>
          {plan.phases.map((phase) => {
            const item = session.checklist[phase.index - 1];
            const done = item ? completedChecklist.includes(item.id) : false;
            return (
              <label
                key={item?.id || phase.index}
                className={`flex items-start gap-3 p-3 rounded-2xl border-2 cursor-pointer transition ${
                  done
                    ? 'bg-emerald-50/70 border-emerald-300'
                    : 'bg-white border-slate-200 hover:border-sky-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={done}
                  onChange={() => item && onToggleChecklistItem(item.id)}
                  className="w-5 h-5 mt-0.5 accent-sky-600 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-lg bg-sky-100 text-sky-800 text-[11px] font-bold">
                      Fase {phase.index} · {phase.minutes} min
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      {phase.phase}
                    </span>
                  </div>
                  <p className={`text-sm mt-1 leading-snug ${done ? 'text-slate-500 line-through' : 'text-slate-800'}`}>
                    {phase.text}
                  </p>
                </div>
              </label>
            );
          })}
        </section>

        {session.checkpoint && (
          <section
            className={`rounded-2xl border-2 p-4 ${
              isCheckpointValidated
                ? 'border-emerald-300 bg-emerald-50/70'
                : 'border-amber-300 bg-amber-50/70'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                {isCheckpointValidated ? (
                  <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0" />
                ) : (
                  <ShieldAlert className="w-6 h-6 text-amber-600 shrink-0" />
                )}
                <div>
                  <h3 className="font-bold text-slate-900">{session.checkpoint.title}</h3>
                  <p className="text-sm text-slate-700">{session.checkpoint.description}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenCheckpointModal}
                className="min-h-[44px] px-4 rounded-xl bg-white border border-slate-300 text-slate-800 text-sm font-bold flex items-center gap-2 hover:bg-slate-50"
              >
                <KeyRound className="w-4 h-4" />
                {isCheckpointValidated ? 'Ver validación' : 'Ingresar clave docente'}
              </button>
            </div>
          </section>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-200">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" aria-hidden="true" />
            {doneCount} de {session.checklist.length} fases completadas
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onGoToLab();
            }}
            className="min-h-[44px] px-5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold"
          >
            Ir al laboratorio
          </button>
        </div>
      </div>
    </div>
  );
};
