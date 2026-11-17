import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  KeyRound,
  Lock,
  NotebookPen,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  BitacoraEntry,
  QuizResultRecord,
  SessionData,
  TeacherEvaluation,
  TeacherEvaluationStatus,
} from '../types';
import {
  createDefaultTeacherEvaluation,
  getTeacherEvaluationSummary,
  mergeTeacherEvaluations,
  TEACHER_EVALUATION_STATUSES,
} from '../utils/teacherTracking';

interface TeacherTrackingModalProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: SessionData[];
  evaluations: Record<number, TeacherEvaluation>;
  onChangeEvaluations: (evaluations: Record<number, TeacherEvaluation>) => void;
  studentName: string;
  completedChecklist: string[];
  quizResults: Record<number, QuizResultRecord>;
  bitacora: BitacoraEntry[];
  availabilityLabel: string;
  /** Cuando es true se muestra como vista de la app, sin overlay ni botón de cierre. */
  embedded?: boolean;
}

const today = (): string => new Date().toISOString().slice(0, 10);
const stamp = (): string => new Date().toISOString();

const STATUS_STYLES: Record<TeacherEvaluationStatus, string> = {
  pending: 'bg-slate-100 text-slate-700 border-slate-200',
  in_review: 'bg-sky-50 text-sky-800 border-sky-200',
  approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  needs_work: 'bg-amber-50 text-amber-800 border-amber-200',
};

const labelForStatus = (status: TeacherEvaluationStatus): string =>
  TEACHER_EVALUATION_STATUSES.find((item) => item.id === status)?.label || 'Pendiente';

export const TeacherTrackingModal: React.FC<TeacherTrackingModalProps> = ({
  isOpen,
  onClose,
  sessions,
  evaluations,
  onChangeEvaluations,
  studentName,
  completedChecklist,
  quizResults,
  bitacora,
  availabilityLabel,
  embedded = false,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState<number | null>(sessions[0]?.id ?? null);
  const pinRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setUnlocked(false);
      setPin('');
      setError('');
      return;
    }
    if (embedded) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose, embedded]);

  useEffect(() => {
    if (unlocked) pinRef.current?.focus();
  }, [unlocked]);

  const allEvaluations = useMemo(
    () => mergeTeacherEvaluations(sessions, evaluations),
    [sessions, evaluations]
  );
  const summary = useMemo(
    () => getTeacherEvaluationSummary(sessions, allEvaluations),
    [sessions, allEvaluations]
  );

  if (!isOpen) return null;

  const getEvaluation = (sessionId: number): TeacherEvaluation =>
    allEvaluations[sessionId] || createDefaultTeacherEvaluation(sessionId);

  const handleUnlock = () => {
    if (pin === '2025' || pin === '1234') {
      setUnlocked(true);
      setPin('');
      setError('');
      setExpandedId((current) => current ?? sessions[0]?.id ?? null);
    } else {
      setError('Clave incorrecta. Solicítala al docente guía.');
      setPin('');
      pinRef.current?.focus();
    }
  };

  const handleUpdate = (sessionId: number, patch: Partial<TeacherEvaluation>) => {
    const current = getEvaluation(sessionId);
    const next: TeacherEvaluation = {
      ...current,
      ...patch,
      sessionId,
      updatedAt: stamp(),
    };
    if (
      patch.evaluatedAt === undefined &&
      current.status === 'pending' &&
      next.status !== 'pending' &&
      !next.evaluatedAt
    ) {
      next.evaluatedAt = today();
    }
    onChangeEvaluations({ ...evaluations, [sessionId]: next });
  };

  const handleApprove = (session: SessionData) => {
    const current = getEvaluation(session.id);
    handleUpdate(session.id, {
      status: 'approved',
      evaluatedAt: today(),
      score: Math.max(current.score, 80),
      reviewedChecklist: true,
      reviewedQuiz: true,
      reviewedBitacora: true,
    });
  };

  return (
    <div
      className={
        embedded
          ? ''
          : 'fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-slate-900/70 backdrop-blur-xs overflow-y-auto print:static print:inset-auto print:p-0 print:bg-white print:overflow-visible'
      }
      role={embedded ? undefined : 'dialog'}
      aria-modal={embedded ? undefined : true}
      aria-label="Seguimiento del docente"
      onClick={embedded ? undefined : onClose}
    >
      <div
        className={
          embedded
            ? 'bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden w-full'
            : 'bg-white rounded-2xl shadow-2xl border border-sky-200 max-w-4xl w-full overflow-hidden flex flex-col my-auto max-h-[95vh] print:max-h-none print:max-w-none print:shadow-none print:border-0'
        }
        onClick={embedded ? undefined : (event) => event.stopPropagation()}
      >
        <div className="px-4 sm:px-5 py-3 bg-sky-700 text-white flex items-center justify-between gap-3 border-b border-sky-800/40 flex-none">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-5 h-5 text-sky-200 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-widest text-sky-200">
                Espacio docente · CV-1.1
              </p>
              <h3 className="text-sm sm:text-base font-black truncate">
                Seguimiento de {studentName}
              </h3>
            </div>
          </div>
          {!embedded && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar seguimiento docente"
              className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-white/10 text-sky-100 flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {!unlocked ? (
          <div className="p-6 sm:p-8 bg-sky-50/60 dark:bg-slate-800/50 space-y-4">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-white border-2 border-sky-200 text-sky-700 flex items-center justify-center shadow-sm">
              <Lock className="w-7 h-7" aria-hidden="true" />
            </div>
            <div className="text-center space-y-1.5">
              <h4 className="text-lg font-black text-slate-900">Ingreso docente</h4>
              <p className="text-sm text-slate-600 max-w-md mx-auto leading-snug">
                Esta sección contiene las evaluaciones de las 8 sesiones. Ingresa la clave que usa
                el docente guía para revisar o actualizar cada ficha.
              </p>
            </div>

            <form
              className="max-w-sm mx-auto space-y-3"
              onSubmit={(event) => {
                event.preventDefault();
                handleUnlock();
              }}
            >
              <label className="block">
                <span className="block text-xs font-bold text-slate-700 mb-1">Clave docente</span>
                <div className="flex items-center gap-2 rounded-xl border-2 border-sky-200 bg-white px-3">
                  <KeyRound className="w-4 h-4 text-sky-600 shrink-0" aria-hidden="true" />
                  <input
                    ref={pinRef}
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={pin}
                    onChange={(event) => {
                      setPin(event.target.value.replace(/\D/g, ''));
                      setError('');
                    }}
                    placeholder="4 dígitos"
                    aria-label="Clave docente de 4 dígitos"
                    className="w-full min-h-[46px] bg-transparent text-sm font-black tracking-[0.3em] text-slate-900 outline-none"
                  />
                </div>
              </label>

              {error && (
                <p className="flex items-center gap-1.5 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2" role="alert">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={pin.length !== 4}
                className="w-full min-h-[46px] rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                Ver seguimiento
              </button>
              <p className="text-[11px] text-center text-slate-500">
                La clave es la misma que se usa en los puntos de control CP-1, CP-2 y CP-3.
              </p>
            </form>
          </div>
        ) : (
          <div className="overflow-y-auto p-4 sm:p-5 space-y-4 bg-slate-50 dark:bg-slate-800/40">
            <div className="rounded-2xl border border-sky-200 bg-white p-4 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-sky-700">
                    Resumen del curso
                  </p>
                  <h4 className="text-base font-black text-slate-900">
                    {summary.completed} de {summary.total} sesiones con evaluación
                  </h4>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {summary.approved} aprobadas
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { label: 'Evaluadas', value: `${summary.completed}/${summary.total}`, tone: 'text-sky-800' },
                  { label: 'Pendientes', value: String(summary.pending), tone: 'text-slate-700' },
                  { label: 'Promedio', value: summary.averageScore ? `${summary.averageScore}%` : '—', tone: 'text-sky-800' },
                  { label: 'Con ajustes', value: String(summary.needsWork), tone: 'text-amber-700' },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                      {item.label}
                    </p>
                    <p className={`text-sm font-black tabular-nums ${item.tone}`}>{item.value}</p>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                <ClipboardCheck className="w-3.5 h-3.5 text-sky-600" aria-hidden="true" />
                {availabilityLabel}
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-800 flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-sky-700" aria-hidden="true" />
                  Evaluación por sesión
                </h4>
                <span className="text-[11px] font-bold text-slate-500">
                  {sessions.length} fichas disponibles
                </span>
              </div>

              {sessions.map((session) => {
                const evaluation = getEvaluation(session.id);
                const isOpen = expandedId === session.id;
                const checklistDone = session.checklist.filter((item) =>
                  completedChecklist.includes(item.id)
                ).length;
                const quiz = quizResults[session.id];
                const bitacoraCount = bitacora.filter((entry) => entry.sessionId === session.id).length;
                const statusLabel = labelForStatus(evaluation.status);

                return (
                  <article
                    key={session.id}
                    className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : session.id)}
                      aria-expanded={isOpen}
                      className="w-full min-h-[60px] px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-sky-50/60 transition"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 rounded-xl bg-sky-600 text-white text-xs font-black flex items-center justify-center shrink-0 tabular-nums">
                          S{session.id}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">
                            {session.title.split('·')[1]?.trim() || session.title}
                          </p>
                          <p className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span>{checklistDone}/{session.checklist.length} fases</span>
                            <span aria-hidden="true">·</span>
                            <span>Quiz {quiz ? `${quiz.score}%` : 'sin registrar'}</span>
                            <span aria-hidden="true">·</span>
                            <span className="flex items-center gap-1">
                              <NotebookPen className="w-3 h-3" aria-hidden="true" />
                              {bitacoraCount} {bitacoraCount === 1 ? 'entrada' : 'entradas'}
                            </span>
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`text-[10px] font-bold px-2 py-1 rounded-full border ${STATUS_STYLES[evaluation.status]}`}
                        >
                          {statusLabel}
                        </span>
                        {evaluation.score > 0 && (
                          <span className="text-xs font-black text-sky-800 tabular-nums">
                            {evaluation.score}%
                          </span>
                        )}
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-slate-400" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400" aria-hidden="true" />
                        )}
                      </div>
                    </button>

                    {isOpen && (
                      <div className="border-t border-slate-200 p-3.5 sm:p-4 space-y-3.5 bg-white">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <label className="block">
                            <span className="block text-[11px] font-bold text-slate-700 mb-1">
                              Estado de la evaluación
                            </span>
                            <select
                              value={evaluation.status}
                              onChange={(event) =>
                                handleUpdate(session.id, {
                                  status: event.target.value as TeacherEvaluationStatus,
                                })
                              }
                              className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-sky-500"
                            >
                              {TEACHER_EVALUATION_STATUSES.map((item) => (
                                <option key={item.id} value={item.id}>
                                  {item.label}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="block">
                            <span className="block text-[11px] font-bold text-slate-700 mb-1">
                              Nota (0 a 100)
                            </span>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={evaluation.score}
                              onChange={(event) =>
                                handleUpdate(session.id, {
                                  score: Math.min(100, Math.max(0, Number(event.target.value) || 0)),
                                })
                              }
                              className="w-full min-h-[42px] rounded-xl border border-slate-200 px-2.5 text-xs font-bold text-slate-800 tabular-nums outline-none focus:border-sky-500"
                            />
                          </label>

                          <label className="block">
                            <span className="block text-[11px] font-bold text-slate-700 mb-1">
                              Fecha de revisión
                            </span>
                            <input
                              type="date"
                              value={evaluation.evaluatedAt}
                              onChange={(event) =>
                                handleUpdate(session.id, { evaluatedAt: event.target.value })
                              }
                              className="w-full min-h-[42px] rounded-xl border border-slate-200 px-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-sky-500"
                            />
                          </label>
                        </div>

                        <div className="flex flex-wrap gap-x-4 gap-y-2 rounded-xl border border-sky-100 bg-sky-50/60 px-3 py-2.5">
                          {[
                            {
                              key: 'reviewedChecklist' as const,
                              label: 'Revisé las 5 fases',
                            },
                            { key: 'reviewedQuiz' as const, label: 'Revisé el quiz' },
                            {
                              key: 'reviewedBitacora' as const,
                              label: 'Revisé la bitácora',
                            },
                          ].map((item) => (
                            <label
                              key={item.key}
                              className="flex items-center gap-2 text-[11px] font-bold text-slate-700"
                            >
                              <input
                                type="checkbox"
                                checked={evaluation[item.key]}
                                onChange={(event) =>
                                  handleUpdate(session.id, { [item.key]: event.target.checked })
                                }
                                className="w-4 h-4 accent-sky-600"
                              />
                              {item.label}
                            </label>
                          ))}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <label className="block">
                            <span className="block text-[11px] font-bold text-slate-700 mb-1">
                              Fortalezas observadas
                            </span>
                            <textarea
                              value={evaluation.strengths}
                              onChange={(event) =>
                                handleUpdate(session.id, { strengths: event.target.value })
                              }
                              rows={3}
                              placeholder="Ej: organizó las capas y aplicó correctamente el modo Multiplicar."
                              className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-800 outline-none focus:border-sky-500"
                            />
                          </label>
                          <label className="block">
                            <span className="block text-[11px] font-bold text-slate-700 mb-1">
                              Aspectos a mejorar
                            </span>
                            <textarea
                              value={evaluation.improvements}
                              onChange={(event) =>
                                handleUpdate(session.id, { improvements: event.target.value })
                              }
                              rows={3}
                              placeholder="Ej: revisar la resolución antes de imprimir."
                              className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-800 outline-none focus:border-sky-500"
                            />
                          </label>
                        </div>

                        <label className="block">
                          <span className="block text-[11px] font-bold text-slate-700 mb-1">
                            Retroalimentación para el estudiante
                          </span>
                          <textarea
                            value={evaluation.feedback}
                            onChange={(event) =>
                              handleUpdate(session.id, { feedback: event.target.value })
                            }
                            rows={2}
                            placeholder="Mensaje breve y claro: qué hizo bien y qué probará en la próxima sesión."
                            className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-800 outline-none focus:border-sky-500"
                          />
                        </label>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                          <p className="text-[11px] text-slate-400">
                            Última edición: {new Date(evaluation.updatedAt).toLocaleString('es-CO')}
                            <span className="block text-sky-700 font-semibold">
                              Se guarda automáticamente
                            </span>
                          </p>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdate(session.id, { status: 'needs_work', evaluatedAt: today() })
                              }
                              className="min-h-[40px] px-3 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 text-[11px] font-bold hover:bg-amber-100"
                            >
                              Requiere ajustes
                            </button>
                            <button
                              type="button"
                              onClick={() => handleApprove(session)}
                              className="min-h-[40px] px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-bold flex items-center gap-1.5"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              Registrar aprobación
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>

            <p className="text-[11px] text-slate-500 text-center">
              Las fichas de las 8 sesiones se guardan con el cuaderno y se sincronizan cuando el
              estudiante ingresa con su cuenta de Google.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
