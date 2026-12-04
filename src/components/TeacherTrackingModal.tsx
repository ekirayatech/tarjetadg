import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Download,
  ExternalLink,
  Loader2,
  NotebookPen,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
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
import { getCourseProgressPercent, getSessionProgress } from '../utils/sessionProgress';
import {
  fetchAllStudentNotebooks,
  formatFirestoreSyncError,
  saveTeacherNotebookReview,
  TEACHER_EMAIL,
  type StudentNotebookRecord,
} from '../services/notebookSyncService';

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
  isAuthorizedTeacher: boolean;
  teacherEmail?: string | null;
  currentUserUid?: string | null;
  onSyncOwnValidatedCheckpoints?: (checkpoints: string[]) => void;
  /** Cuando es true se muestra como vista de la app, sin overlay ni botón de cierre. */
  embedded?: boolean;
}

type DetailTab = 'evaluations' | 'bitacora' | 'summary';
type RosterFilter = 'all' | 'pending' | 'approved';

const today = (): string => new Date().toISOString().slice(0, 10);
const stamp = (): string => new Date().toISOString();

const STATUS_STYLES: Record<TeacherEvaluationStatus, string> = {
  pending: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  in_review: 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/40 dark:text-sky-200 dark:border-sky-800',
  approved: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-800',
  needs_work: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-800',
};

const labelForStatus = (status: TeacherEvaluationStatus): string =>
  TEACHER_EVALUATION_STATUSES.find((item) => item.id === status)?.label || 'Pendiente';

const CHECKPOINTS = [
  { code: 'CP-1', sessionId: 4, title: 'Póster Multicapa (S4)' },
  { code: 'CP-2', sessionId: 7, title: 'Pieza Integrada (S7)' },
  { code: 'CP-3', sessionId: 8, title: 'Marca y Website (S8)' },
];

const getQuizAverage = (quizResults: Record<number, QuizResultRecord>): number => {
  const values = Object.values(quizResults || {});
  if (!values.length) return 0;
  return Math.round(values.reduce((acc, rec) => acc + (rec.score || 0), 0) / values.length);
};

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
  isAuthorizedTeacher,
  teacherEmail,
  currentUserUid,
  onSyncOwnValidatedCheckpoints,
  embedded = false,
}) => {
  const [students, setStudents] = useState<StudentNotebookRecord[]>([]);
  const [selectedUid, setSelectedUid] = useState<string>('');
  const [loadingRoster, setLoadingRoster] = useState<boolean>(false);
  const [rosterError, setRosterError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [rosterFilter, setRosterFilter] = useState<RosterFilter>('all');
  const [detailTab, setDetailTab] = useState<DetailTab>('evaluations');
  const [bitacoraSessionFilter, setBitacoraSessionFilter] = useState<number | 'all'>('all');
  const [expandedId, setExpandedId] = useState<number | null>(sessions[0]?.id ?? null);

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingSaveRef = useRef<(() => Promise<void>) | null>(null);
  const lastSaveArgsRef = useRef<{
    targetUid: string;
    nextEvaluations: Record<number, TeacherEvaluation>;
    nextCheckpoints?: string[];
  } | null>(null);
  const isMountedRef = useRef<boolean>(true);

  const loadRoster = useCallback(async () => {
    if (!isAuthorizedTeacher) return;
    setLoadingRoster(true);
    setRosterError(null);
    try {
      const records = await fetchAllStudentNotebooks();
      const sorted = [...records].sort((a, b) => {
        const aIsSelf = currentUserUid && a.uid === currentUserUid ? 1 : 0;
        const bIsSelf = currentUserUid && b.uid === currentUserUid ? 1 : 0;
        if (aIsSelf !== bIsSelf) return aIsSelf - bIsSelf;
        return a.studentName.localeCompare(b.studentName, 'es');
      });
      setStudents(sorted);
      setSelectedUid((prev) => {
        if (prev && sorted.some((s) => s.uid === prev)) return prev;
        return sorted[0]?.uid || '';
      });
    } catch (err) {
      setRosterError(formatFirestoreSyncError(err));
    } finally {
      setLoadingRoster(false);
    }
  }, [isAuthorizedTeacher, currentUserUid]);

  useEffect(() => {
    if (!isOpen || !isAuthorizedTeacher) return;
    loadRoster();
  }, [isOpen, isAuthorizedTeacher, loadRoster]);

  useEffect(() => {
    if (!isOpen || embedded) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose, embedded]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      if (pendingSaveRef.current) {
        const flush = pendingSaveRef.current;
        pendingSaveRef.current = null;
        void flush();
      }
    };
  }, []);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((student) => {
      const matchesSearch =
        !q ||
        student.studentName.toLowerCase().includes(q) ||
        student.brandName.toLowerCase().includes(q);
      if (!matchesSearch) return false;

      if (rosterFilter === 'all') return true;
      const merged = mergeTeacherEvaluations(sessions, student.teacherEvaluations);
      const summary = getTeacherEvaluationSummary(sessions, merged);
      if (rosterFilter === 'approved') return summary.approved === sessions.length;
      return summary.approved < sessions.length;
    });
  }, [students, searchQuery, rosterFilter, sessions]);

  const selectedStudent: StudentNotebookRecord | null = useMemo(() => {
    if (students.length === 0) return null;
    return students.find((s) => s.uid === selectedUid) || students[0] || null;
  }, [students, selectedUid]);

  const selectedEvaluations = useMemo(
    () => mergeTeacherEvaluations(sessions, selectedStudent?.teacherEvaluations || {}),
    [sessions, selectedStudent]
  );

  const selectedSummary = useMemo(
    () => getTeacherEvaluationSummary(sessions, selectedEvaluations),
    [sessions, selectedEvaluations]
  );

  const groupKpis = useMemo(() => {
    const realStudents = students.filter((s) => !currentUserUid || s.uid !== currentUserUid);
    const base = realStudents.length > 0 ? realStudents : students;
    const totalStudents = base.length;
    if (totalStudents === 0) {
      return { totalStudents: 0, avgSessionsPct: 0, totalQuizzes: 0, approvedCards: 0 };
    }
    const avgSessionsPct = Math.round(
      base.reduce((acc, s) => acc + getCourseProgressPercent(sessions, s), 0) / totalStudents
    );
    const totalQuizzes = base.reduce((acc, s) => acc + Object.keys(s.quizResults || {}).length, 0);
    const approvedCards = base.reduce((acc, s) => {
      const merged = mergeTeacherEvaluations(sessions, s.teacherEvaluations);
      return acc + getTeacherEvaluationSummary(sessions, merged).approved;
    }, 0);
    return { totalStudents, avgSessionsPct, totalQuizzes, approvedCards };
  }, [students, currentUserUid, sessions]);

  if (!isOpen) return null;

  const persistStudentUpdate = (
    targetUid: string,
    nextEvaluations: Record<number, TeacherEvaluation>,
    nextCheckpoints?: string[],
    immediate = false
  ) => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    lastSaveArgsRef.current = { targetUid, nextEvaluations, nextCheckpoints };
    setSaveState('saving');
    setSaveError(null);

    const runSave = async () => {
      pendingSaveRef.current = null;
      try {
        await saveTeacherNotebookReview(targetUid, nextEvaluations, nextCheckpoints);
        if (currentUserUid && targetUid === currentUserUid) {
          onChangeEvaluations(nextEvaluations);
          if (nextCheckpoints && onSyncOwnValidatedCheckpoints) {
            onSyncOwnValidatedCheckpoints(nextCheckpoints);
          }
        }
        if (isMountedRef.current) {
          setSaveState('saved');
          setSaveError(null);
        }
      } catch (err) {
        if (isMountedRef.current) {
          setSaveState('error');
          setSaveError(formatFirestoreSyncError(err));
        }
      }
    };

    if (immediate) {
      pendingSaveRef.current = null;
      void runSave();
    } else {
      pendingSaveRef.current = runSave;
      saveTimerRef.current = setTimeout(() => {
        saveTimerRef.current = null;
        void runSave();
      }, 450);
    }
  };

  const handleUpdateEvaluation = (
    sessionId: number,
    patch: Partial<TeacherEvaluation>,
    immediate = false
  ) => {
    if (!selectedStudent) return;
    const current =
      selectedEvaluations[sessionId] || createDefaultTeacherEvaluation(sessionId);
    const nextEval: TeacherEvaluation = {
      ...current,
      ...patch,
      sessionId,
      updatedAt: stamp(),
    };
    if (
      patch.evaluatedAt === undefined &&
      current.status === 'pending' &&
      nextEval.status !== 'pending' &&
      !nextEval.evaluatedAt
    ) {
      nextEval.evaluatedAt = today();
    }

    const nextMap: Record<number, TeacherEvaluation> = {
      ...selectedEvaluations,
      [sessionId]: nextEval,
    };

    setStudents((prev) =>
      prev.map((item) =>
        item.uid === selectedStudent.uid ? { ...item, teacherEvaluations: nextMap } : item
      )
    );
    persistStudentUpdate(selectedStudent.uid, nextMap, undefined, immediate);
  };

  const handleApproveSession = (session: SessionData) => {
    const current =
      selectedEvaluations[session.id] || createDefaultTeacherEvaluation(session.id);
    handleUpdateEvaluation(
      session.id,
      {
        status: 'approved',
        evaluatedAt: today(),
        score: Math.max(current.score, 80),
        reviewedChecklist: true,
        reviewedQuiz: true,
        reviewedBitacora: true,
      },
      true
    );
  };

  const handleToggleCheckpoint = (code: string) => {
    if (!selectedStudent) return;
    const exists = selectedStudent.validatedCheckpoints.includes(code);
    const nextCheckpoints = exists
      ? selectedStudent.validatedCheckpoints.filter((c) => c !== code)
      : [...selectedStudent.validatedCheckpoints, code];

    setStudents((prev) =>
      prev.map((item) =>
        item.uid === selectedStudent.uid
          ? { ...item, validatedCheckpoints: nextCheckpoints }
          : item
      )
    );
    persistStudentUpdate(selectedStudent.uid, selectedEvaluations, nextCheckpoints, true);
  };

  const handleExportGroupCsv = () => {
    const headers = [
      'Estudiante',
      'Marca Personal',
      'Sesiones Completadas',
      'Fases Checklist',
      'Promedio Quiz (%)',
      'Entradas Bitácora',
      'Checkpoints',
      'Evaluaciones Aprobadas',
      'Promedio Docente (%)',
    ];
    const escapeCsv = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;

    const rows = students.map((student) => {
      const merged = mergeTeacherEvaluations(sessions, student.teacherEvaluations);
      const summary = getTeacherEvaluationSummary(sessions, merged);
      return [
        student.studentName,
        student.brandName,
        `${student.completedSessions.length}/${sessions.length}`,
        student.completedChecklist.length,
        getQuizAverage(student.quizResults),
        student.bitacora.length,
        student.validatedCheckpoints.join(' / ') || 'Ninguno',
        `${summary.approved}/${sessions.length}`,
        summary.averageScore,
      ]
        .map(escapeCsv)
        .join(',');
    });

    const csvContent = '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `seguimiento_docente_cv11_${today()}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const studentBitacoraEntries = (selectedStudent?.bitacora || []).filter(
    (entry) => bitacoraSessionFilter === 'all' || entry.sessionId === bitacoraSessionFilter
  );

  return (
    <div
      className={
        embedded
          ? ''
          : 'fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-slate-900/70 backdrop-blur-xs overflow-y-auto'
      }
      role={embedded ? undefined : 'dialog'}
      aria-modal={embedded ? undefined : true}
      aria-label="Panel de seguimiento docente"
      onClick={embedded ? undefined : onClose}
    >
      <div
        className={
          embedded
            ? 'bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden w-full'
            : 'bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-sky-200 dark:border-slate-700 max-w-6xl w-full overflow-hidden flex flex-col my-auto max-h-[95vh]'
        }
        onClick={embedded ? undefined : (event) => event.stopPropagation()}
      >
        {/* Cabecera docente */}
        <div className="px-4 sm:px-6 py-4 bg-sky-700 text-white flex flex-wrap items-center justify-between gap-3 border-b border-sky-800/40">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-sky-100" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-sky-100 truncate">
                Panel Docente · CV-1.1 Diseño Gráfico · {teacherEmail || TEACHER_EMAIL}
              </p>
              <h2 className="text-base sm:text-lg font-black tracking-tight truncate">
                Seguimiento y Evaluación del Grupo
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {isAuthorizedTeacher && (
              <>
                <button
                  type="button"
                  onClick={loadRoster}
                  disabled={loadingRoster}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold cursor-pointer disabled:opacity-60 transition"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingRoster ? 'animate-spin' : ''}`} />
                  Actualizar lista
                </button>
                <button
                  type="button"
                  onClick={handleExportGroupCsv}
                  disabled={students.length === 0}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-white text-sky-800 hover:bg-sky-50 text-xs font-bold cursor-pointer disabled:opacity-50 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  Exportar CSV
                </button>
              </>
            )}
            {!embedded && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar seguimiento docente"
                className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-white/10 text-sky-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {!isAuthorizedTeacher ? (
          <div className="p-8 text-center space-y-2 bg-slate-50 dark:bg-slate-900">
            <AlertCircle className="w-8 h-8 text-amber-600 mx-auto" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Acceso exclusivo para el docente titular
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
              Inicia sesión con el correo institucional autorizado ({TEACHER_EMAIL}) para
              visualizar y evaluar el progreso del grupo.
            </p>
          </div>
        ) : (
          <div className="p-4 sm:p-6 space-y-5 bg-slate-50/70 dark:bg-slate-950/40">
            {/* Resumen del grupo */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { label: 'Estudiantes en nube', value: String(groupKpis.totalStudents), tone: 'text-sky-700 dark:text-sky-300' },
                { label: 'Avance promedio', value: `${groupKpis.avgSessionsPct}%`, tone: 'text-slate-900 dark:text-white' },
                { label: 'Quizzes presentados', value: String(groupKpis.totalQuizzes), tone: 'text-sky-700 dark:text-sky-300' },
                { label: 'Fichas aprobadas', value: String(groupKpis.approvedCards), tone: 'text-emerald-700 dark:text-emerald-300' },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3"
                >
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {kpi.label}
                  </p>
                  <p className={`text-xl font-black tabular-nums mt-0.5 ${kpi.tone}`}>
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            {rosterError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 dark:bg-rose-950/30 dark:border-rose-900 px-4 py-3 text-xs text-rose-800 dark:text-rose-200 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{rosterError}</span>
                </div>
                <button
                  type="button"
                  onClick={loadRoster}
                  className="px-3 py-1 rounded-lg bg-white border border-rose-300 text-rose-800 font-bold hover:bg-rose-100 cursor-pointer shrink-0"
                >
                  Reintentar
                </button>
              </div>
            )}

            {/* Directorio + Revisión detallada */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Columna izquierda: Lista de estudiantes */}
              <aside className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-sky-600" />
                    Estudiantes ({filteredStudents.length})
                  </h3>
                  {loadingRoster && <Loader2 className="w-4 h-4 text-sky-600 animate-spin" />}
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar por nombre o marca…"
                    className="w-full min-h-[40px] pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none focus:border-sky-500"
                  />
                </div>

                <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                  {[
                    { id: 'all' as const, label: 'Todos' },
                    { id: 'pending' as const, label: 'Por revisar' },
                    { id: 'approved' as const, label: 'Al día' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setRosterFilter(tab.id)}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                        rosterFilter === tab.id
                          ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 shadow-xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-2 max-h-[540px] overflow-y-auto pr-0.5">
                  {loadingRoster && students.length === 0 ? (
                    <div className="py-10 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
                      <Loader2 className="w-5 h-5 text-sky-600 animate-spin" />
                      <span>Cargando cuadernos desde Firestore…</span>
                    </div>
                  ) : filteredStudents.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-500">
                      No hay estudiantes que coincidan con este filtro.
                    </div>
                  ) : (
                    filteredStudents.map((student) => {
                      const isSelected = selectedStudent?.uid === student.uid;
                      const isSelf = Boolean(currentUserUid && student.uid === currentUserUid);
                      const merged = mergeTeacherEvaluations(sessions, student.teacherEvaluations);
                      const summary = getTeacherEvaluationSummary(sessions, merged);
                      const quizAvg = getQuizAverage(student.quizResults);
                      const coursePct = getCourseProgressPercent(sessions, student);

                      return (
                        <button
                          key={student.uid}
                          type="button"
                          onClick={() => setSelectedUid(student.uid)}
                          className={`w-full text-left p-3 rounded-xl border transition cursor-pointer space-y-1 ${
                            isSelected
                              ? 'border-sky-600 bg-sky-50/80 dark:bg-sky-950/40 dark:border-sky-500'
                              : 'border-slate-200 dark:border-slate-800 hover:border-sky-300 bg-white dark:bg-slate-900'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                {student.studentName}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {student.brandName}
                                {isSelf ? ' · Tu cuaderno' : ''}
                              </p>
                            </div>
                            <span className="text-[11px] font-black text-sky-700 dark:text-sky-300 tabular-nums shrink-0">
                              {coursePct}%
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 tabular-nums pt-0.5">
                            <span>Quiz: {quizAvg ? `${quizAvg}%` : '—'}</span>
                            <span aria-hidden="true">·</span>
                            <span>Bitácora: {student.bitacora.length}</span>
                            <span aria-hidden="true">·</span>
                            <span className={summary.approved > 0 ? 'text-emerald-700 dark:text-emerald-300 font-semibold' : ''}>
                              {summary.approved}/{sessions.length} aprob.
                            </span>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </aside>

              {/* Columna derecha: Detalle y calificación del estudiante */}
              <section className="lg:col-span-8 space-y-4">
                {!selectedStudent ? (
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500">
                    {loadingRoster
                      ? 'Cargando cuadernos desde Firestore…'
                      : rosterError
                      ? 'Corrige el acceso en la nube y presiona Actualizar lista para ver a los estudiantes.'
                      : 'Aún no hay cuadernos de estudiantes registrados en Firestore. Cuando un estudiante ingrese con Google, aparecerá aquí.'}
                  </div>
                ) : (
                  <>
                    {/* Ficha superior del estudiante */}
                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold text-sky-700 dark:text-sky-300">
                            Marca personal: {selectedStudent.brandName}
                          </p>
                          <h3 className="text-lg font-black text-slate-900 dark:text-white truncate">
                            {selectedStudent.studentName}
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                            Avance global: {getCourseProgressPercent(sessions, selectedStudent)}%
                            {' · '}
                            {selectedStudent.completedChecklist.length} fases checklist
                            {' · '}
                            {selectedStudent.bitacora.length} entradas de bitácora
                          </p>
                        </div>

                        <div className="flex flex-col items-end gap-1 text-[11px]">
                          {saveState === 'saving' && (
                            <span className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-300 font-semibold">
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              Guardando en Firestore…
                            </span>
                          )}
                          {saveState === 'saved' && (
                            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-semibold">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Guardado en la nube
                            </span>
                          )}
                          {saveState === 'error' && (
                            <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-300 font-semibold">
                              <AlertCircle className="w-3.5 h-3.5" />
                              Error al guardar
                            </span>
                          )}
                        </div>
                      </div>

                      {saveError && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 dark:bg-rose-950/30 dark:border-rose-900 px-3 py-2 text-xs text-rose-800 dark:text-rose-200 flex items-center justify-between gap-3" role="alert">
                          <span className="break-words">{saveError}</span>
                          {lastSaveArgsRef.current && (
                            <button
                              type="button"
                              onClick={() => {
                                const last = lastSaveArgsRef.current;
                                if (last) {
                                  persistStudentUpdate(
                                    last.targetUid,
                                    last.nextEvaluations,
                                    last.nextCheckpoints,
                                    true
                                  );
                                }
                              }}
                              className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200 font-bold hover:bg-rose-100 cursor-pointer shrink-0"
                            >
                              Reintentar guardado
                            </button>
                          )}
                        </div>
                      )}

                      {/* Validación rápida de Puntos de Control sin código PIN */}
                      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                          Puntos de Control (validación directa):
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {CHECKPOINTS.map((cp) => {
                            const approved = selectedStudent.validatedCheckpoints.includes(cp.code);
                            return (
                              <button
                                key={cp.code}
                                type="button"
                                onClick={() => handleToggleCheckpoint(cp.code)}
                                className={`min-h-[36px] px-3 py-1 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                                  approved
                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-700 dark:text-emerald-200'
                                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-sky-400 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200'
                                }`}
                              >
                                <CheckCircle2
                                  className={`w-3.5 h-3.5 ${
                                    approved ? 'text-emerald-600' : 'text-slate-400'
                                  }`}
                                />
                                {cp.code}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Sub-pestañas organizadas */}
                      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                        {[
                          { id: 'evaluations' as const, label: `Evaluación S1–S8 (${selectedSummary.approved}/${sessions.length})`, icon: ClipboardCheck },
                          { id: 'bitacora' as const, label: `Bitácora (${selectedStudent.bitacora.length})`, icon: NotebookPen },
                          { id: 'summary' as const, label: 'Resumen y Quizzes', icon: BookOpen },
                        ].map(({ id, label, icon: Icon }) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setDetailTab(id)}
                            className={`flex-1 min-w-[150px] min-h-[40px] px-3 py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                              detailTab === id
                                ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 shadow-xs'
                                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Sub-tab 1: Evaluaciones por sesión */}
                    {detailTab === 'evaluations' && (
                      <div className="space-y-2.5">
                        {sessions.map((session) => {
                          const evaluation =
                            selectedEvaluations[session.id] ||
                            createDefaultTeacherEvaluation(session.id);
                          const isExpanded = expandedId === session.id;
                          const prog = getSessionProgress(session, selectedStudent);
                          const sessionEntries = selectedStudent.bitacora.filter(
                            (entry) => entry.sessionId === session.id
                          );
                          const statusLabel = labelForStatus(evaluation.status);

                          return (
                            <article
                              key={session.id}
                              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
                            >
                              <button
                                type="button"
                                onClick={() => setExpandedId(isExpanded ? null : session.id)}
                                aria-expanded={isExpanded}
                                className="w-full min-h-[60px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-sky-50/50 dark:hover:bg-slate-800/50 transition cursor-pointer"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <span className="w-9 h-9 rounded-xl bg-sky-600 text-white text-xs font-black flex items-center justify-center shrink-0 tabular-nums">
                                    S{session.id}
                                  </span>
                                  <div className="min-w-0">
                                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                      {session.title.split('·')[1]?.trim() || session.title}
                                    </p>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 tabular-nums">
                                      <span className="font-bold text-sky-700 dark:text-sky-300">Avance {prog.percent}%</span>
                                      <span aria-hidden="true">·</span>
                                      <span>{prog.checklistDone}/{prog.checklistTotal} fases</span>
                                      <span aria-hidden="true">·</span>
                                      <span>{prog.exercisesDone}/3 ejerc.</span>
                                      <span aria-hidden="true">·</span>
                                      <span>Quiz {prog.quizScore !== null ? `${prog.quizScore}%` : 'sin presentar'}</span>
                                      <span aria-hidden="true">·</span>
                                      <span>{sessionEntries.length} bitácora</span>
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <span
                                    className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border ${STATUS_STYLES[evaluation.status]}`}
                                  >
                                    {statusLabel}
                                  </span>
                                  {evaluation.score > 0 && (
                                    <span className="text-xs font-black text-sky-800 dark:text-sky-300 tabular-nums">
                                      {evaluation.score}%
                                    </span>
                                  )}
                                  {isExpanded ? (
                                    <ChevronUp className="w-4 h-4 text-slate-400" />
                                  ) : (
                                    <ChevronDown className="w-4 h-4 text-slate-400" />
                                  )}
                                </div>
                              </button>

                              {isExpanded && (
                                <div className="border-t border-slate-200 dark:border-slate-800 p-4 space-y-4">
                                  {/* Contexto rápido de evidencias del estudiante */}
                                  <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-3 space-y-1.5 text-xs">
                                    <p className="font-bold text-slate-800 dark:text-slate-200">
                                      Evidencia reciente del estudiante en Sesión {session.id}:
                                    </p>
                                    {sessionEntries.length === 0 ? (
                                      <p className="text-slate-500 dark:text-slate-400">
                                        Sin registros en la bitácora para esta sesión.
                                      </p>
                                    ) : (
                                      <div className="space-y-1 text-slate-700 dark:text-slate-300">
                                        <p>{sessionEntries[0].whatIDid || sessionEntries[0].whatILearned}</p>
                                        {sessionEntries[0].link && (
                                          <a
                                            href={sessionEntries[0].link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-300 font-semibold hover:underline"
                                          >
                                            Abrir enlace de evidencia
                                            <ExternalLink className="w-3 h-3" />
                                          </a>
                                        )}
                                      </div>
                                    )}
                                  </div>

                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <label className="block">
                                      <span className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                        Estado
                                      </span>
                                      <select
                                        value={evaluation.status}
                                        onChange={(e) =>
                                          handleUpdateEvaluation(
                                            session.id,
                                            { status: e.target.value as TeacherEvaluationStatus },
                                            true
                                          )
                                        }
                                        className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-xs font-semibold text-slate-800 dark:text-white outline-none focus:border-sky-500"
                                      >
                                        {TEACHER_EVALUATION_STATUSES.map((item) => (
                                          <option key={item.id} value={item.id}>
                                            {item.label}
                                          </option>
                                        ))}
                                      </select>
                                    </label>

                                    <label className="block">
                                      <span className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                        Nota (0 a 100)
                                      </span>
                                      <input
                                        type="number"
                                        min={0}
                                        max={100}
                                        value={evaluation.score}
                                        onChange={(e) =>
                                          handleUpdateEvaluation(session.id, {
                                            score: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                                          })
                                        }
                                        className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-xs font-bold text-slate-800 dark:text-white tabular-nums outline-none focus:border-sky-500"
                                      />
                                    </label>

                                    <label className="block">
                                      <span className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                        Fecha de revisión
                                      </span>
                                      <input
                                        type="date"
                                        value={evaluation.evaluatedAt}
                                        onChange={(e) =>
                                          handleUpdateEvaluation(
                                            session.id,
                                            { evaluatedAt: e.target.value },
                                            true
                                          )
                                        }
                                        className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-xs font-semibold text-slate-800 dark:text-white outline-none focus:border-sky-500"
                                      />
                                    </label>
                                  </div>

                                  <div className="flex flex-wrap gap-x-5 gap-y-2 rounded-xl border border-sky-100 dark:border-sky-900 bg-sky-50/50 dark:bg-sky-950/30 px-3 py-2.5">
                                    {[
                                      { key: 'reviewedChecklist' as const, label: 'Revisé las 5 fases' },
                                      { key: 'reviewedQuiz' as const, label: 'Revisé el quiz' },
                                      { key: 'reviewedBitacora' as const, label: 'Revisé la bitácora' },
                                    ].map((item) => (
                                      <label
                                        key={item.key}
                                        className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                                      >
                                        <input
                                          type="checkbox"
                                          checked={evaluation[item.key]}
                                          onChange={(e) =>
                                            handleUpdateEvaluation(
                                              session.id,
                                              { [item.key]: e.target.checked },
                                              true
                                            )
                                          }
                                          className="w-4 h-4 accent-sky-600"
                                        />
                                        {item.label}
                                      </label>
                                    ))}
                                  </div>

                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <label className="block">
                                      <span className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                        Fortalezas observadas
                                      </span>
                                      <textarea
                                        value={evaluation.strengths}
                                        onChange={(e) =>
                                          handleUpdateEvaluation(session.id, { strengths: e.target.value })
                                        }
                                        rows={2}
                                        placeholder="Ej: organizó correctamente las capas y aplicó el modo Multiplicar."
                                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-xs text-slate-800 dark:text-white outline-none focus:border-sky-500"
                                      />
                                    </label>
                                    <label className="block">
                                      <span className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                        Aspectos a mejorar
                                      </span>
                                      <textarea
                                        value={evaluation.improvements}
                                        onChange={(e) =>
                                          handleUpdateEvaluation(session.id, { improvements: e.target.value })
                                        }
                                        rows={2}
                                        placeholder="Ej: mejorar contraste WCAG antes de exportar."
                                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-xs text-slate-800 dark:text-white outline-none focus:border-sky-500"
                                      />
                                    </label>
                                  </div>

                                  <label className="block">
                                    <span className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                      Retroalimentación visible para el estudiante
                                    </span>
                                    <textarea
                                      value={evaluation.feedback}
                                      onChange={(e) =>
                                        handleUpdateEvaluation(session.id, { feedback: e.target.value })
                                      }
                                      rows={2}
                                      placeholder="Mensaje claro para el estudiante sobre su avance."
                                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-xs text-slate-800 dark:text-white outline-none focus:border-sky-500"
                                    />
                                  </label>

                                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                                    <span className="text-[11px] text-slate-400">
                                      Última edición: {new Date(evaluation.updatedAt).toLocaleString('es-CO')}
                                    </span>
                                    <div className="flex gap-2">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleUpdateEvaluation(
                                            session.id,
                                            { status: 'needs_work', evaluatedAt: today() },
                                            true
                                          )
                                        }
                                        className="min-h-[40px] px-3 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 text-xs font-bold hover:bg-amber-100 cursor-pointer"
                                      >
                                        Requiere ajustes
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleApproveSession(session)}
                                        className="min-h-[40px] px-3.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                                      >
                                        <CheckCircle2 className="w-3.5 h-3.5" />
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
                    )}

                    {/* Sub-tab 2: Bitácora y Evidencias */}
                    {detailTab === 'bitacora' && (
                      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-sm font-black text-slate-900 dark:text-white">
                            Bitácora de Campo de {selectedStudent.studentName}
                          </h4>
                          <select
                            value={bitacoraSessionFilter}
                            onChange={(e) =>
                              setBitacoraSessionFilter(
                                e.target.value === 'all' ? 'all' : Number(e.target.value)
                              )
                            }
                            className="min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-xs font-semibold text-slate-800 dark:text-white"
                          >
                            <option value="all">Todas las sesiones</option>
                            {sessions.map((s) => (
                              <option key={s.id} value={s.id}>
                                Sesión {s.id}
                              </option>
                            ))}
                          </select>
                        </div>

                        {studentBitacoraEntries.length === 0 ? (
                          <p className="py-8 text-center text-xs text-slate-500">
                            Este estudiante aún no tiene entradas registradas en esta vista.
                          </p>
                        ) : (
                          <div className="space-y-3">
                            {studentBitacoraEntries.map((entry) => (
                              <div
                                key={entry.id}
                                className="rounded-xl border border-slate-200 dark:border-slate-700 p-3.5 space-y-2 text-xs"
                              >
                                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                                  <span className="font-bold text-sky-700 dark:text-sky-300">
                                    Sesión {entry.sessionId}
                                  </span>
                                  <span className="tabular-nums">{entry.date}</span>
                                </div>
                                {entry.whatIDid && (
                                  <p className="text-slate-800 dark:text-slate-200">
                                    <strong>Qué hice:</strong> {entry.whatIDid}
                                  </p>
                                )}
                                {entry.whatILearned && (
                                  <p className="text-slate-700 dark:text-slate-300">
                                    <strong>Qué aprendí:</strong> {entry.whatILearned}
                                  </p>
                                )}
                                {entry.difficulty && (
                                  <p className="text-slate-600 dark:text-slate-400">
                                    <strong>Dificultad:</strong> {entry.difficulty}
                                  </p>
                                )}
                                {entry.link && (
                                  <a
                                    href={entry.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-300 font-bold hover:underline"
                                  >
                                    {entry.link}
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Sub-tab 3: Resumen y Quizzes */}
                    {detailTab === 'summary' && (
                      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-700 text-[11px] text-slate-500">
                              <th className="py-2 pr-3 font-bold">Sesión</th>
                              <th className="py-2 px-3 font-bold">Avance</th>
                              <th className="py-2 px-3 font-bold">Fases</th>
                              <th className="py-2 px-3 font-bold">Ejercicios</th>
                              <th className="py-2 px-3 font-bold">Quiz</th>
                              <th className="py-2 px-3 font-bold">Bitácora</th>
                              <th className="py-2 pl-3 font-bold">Evaluación</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
                            {sessions.map((session) => {
                              const prog = getSessionProgress(session, selectedStudent);
                              const quiz = selectedStudent.quizResults[session.id];
                              const evalRec =
                                selectedEvaluations[session.id] ||
                                createDefaultTeacherEvaluation(session.id);

                              return (
                                <tr key={session.id}>
                                  <td className="py-2.5 pr-3 font-bold text-slate-900 dark:text-white">
                                    S{session.id}
                                  </td>
                                  <td className="py-2.5 px-3 font-bold text-sky-700 dark:text-sky-300">
                                    {prog.percent}%
                                  </td>
                                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                                    {prog.checklistDone}/{prog.checklistTotal}
                                  </td>
                                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                                    {prog.exercisesDone}/3
                                  </td>
                                  <td className="py-2.5 px-3">
                                    {quiz ? (
                                      <span
                                        className={`font-bold ${
                                          quiz.passed
                                            ? 'text-emerald-700 dark:text-emerald-300'
                                            : 'text-amber-700 dark:text-amber-300'
                                        }`}
                                      >
                                        {quiz.score}%
                                      </span>
                                    ) : (
                                      <span className="text-slate-400">—</span>
                                    )}
                                  </td>
                                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                                    {prog.bitacoraCount}
                                  </td>
                                  <td className="py-2.5 pl-3 font-semibold text-slate-700 dark:text-slate-200">
                                    {labelForStatus(evalRec.status)}
                                    {evalRec.score > 0 ? ` (${evalRec.score}%)` : ''}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </>
                )}
              </section>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
