import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Crown,
  Download,
  FileText,
  Globe,
  Layers,
  Lock,
  NotebookPen,
  Puzzle,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { BitacoraEntry, ChapterData, QuizResultRecord, TeacherEvaluation } from '../types';
import {
  BadgeCategory,
  BadgeIconKey,
  DigitalBadge,
  Session8ChallengeStatus,
} from '../utils/badges';
import { getSessionPlan } from '../utils/sessionPlan';
import { getSessionProgress } from '../utils/sessionProgress';

interface ProgressViewProps {
  chapters: ChapterData[];
  completedSessions: number[];
  completedChecklist: string[];
  completedExercises: string[];
  quizResults: Record<number, QuizResultRecord>;
  quickChecks?: Record<number, number>;
  bitacora?: BitacoraEntry[];
  evidences?: Record<number, string>;
  bitacoraCountBySession: Record<number, number>;
  validatedCheckpoints: string[];
  teacherEvaluations?: Record<number, TeacherEvaluation>;
  badges: DigitalBadge[];
  unlockedCount: number;
  rankTitle: string;
  s8Status: Session8ChallengeStatus;
  totalProgressPct: number;
  studentName: string;
  setStudentName: (name: string) => void;
  brandName: string;
  setBrandName: (name: string) => void;
  teacherFeedback: string;
  onOpenSession: (sessionId: number) => void;
  onOpenDossier: () => void;
  onExportJson: () => void;
}

const renderBadgeIcon = (iconKey: BadgeIconKey, className: string) => {
  switch (iconKey) {
    case 'puzzle':
      return <Puzzle className={className} />;
    case 'layers':
      return <Layers className={className} />;
    case 'clock':
      return <Clock className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'award':
      return <Award className={className} />;
    case 'shield':
      return <ShieldCheck className={className} />;
    case 'globe':
      return <Globe className={className} />;
    case 'crown':
      return <Crown className={className} />;
  }
};

const TIER_STYLES: Record<
  DigitalBadge['tier'],
  { medalBg: string; pill: string; label: string }
> = {
  bronze: {
    medalBg: 'bg-gradient-to-br from-orange-300 to-orange-500',
    pill: 'bg-orange-100 text-orange-900 border-orange-200',
    label: 'Bronce',
  },
  silver: {
    medalBg: 'bg-gradient-to-br from-slate-400 to-slate-600',
    pill: 'bg-slate-100 text-slate-800 border-slate-300',
    label: 'Plata',
  },
  gold: {
    medalBg: 'bg-gradient-to-br from-amber-300 to-amber-500',
    pill: 'bg-amber-100 text-amber-900 border-amber-300',
    label: 'Oro',
  },
  master: {
    medalBg: 'bg-gradient-to-br from-sky-500 to-indigo-600',
    pill: 'bg-sky-100 text-sky-900 border-sky-300',
    label: 'Maestra',
  },
};

const FILTERS: Array<{ id: 'all' | BadgeCategory; label: string }> = [
  { id: 'all', label: 'Todas' },
  { id: 'ejercicios', label: 'Ejercicios' },
  { id: 'actividades', label: 'Actividades' },
  { id: 'evaluacion', label: 'Evaluación' },
  { id: 'reto_final', label: 'Reto Final S8' },
];

export const ProgressView: React.FC<ProgressViewProps> = ({
  chapters,
  completedSessions,
  completedChecklist,
  completedExercises,
  quizResults,
  quickChecks = {},
  bitacora = [],
  evidences = {},
  bitacoraCountBySession,
  validatedCheckpoints,
  teacherEvaluations = {},
  badges,
  unlockedCount,
  rankTitle,
  s8Status,
  totalProgressPct,
  studentName,
  setStudentName,
  brandName,
  setBrandName,
  teacherFeedback,
  onOpenSession,
  onOpenDossier,
  onExportJson,
}) => {
  const [badgeFilter, setBadgeFilter] = useState<'all' | BadgeCategory>('all');
  const sessions = chapters.flatMap((chapter) => chapter.sessions);

  const quizScores = Object.values(quizResults).map((result) => result.score || 0);
  const averageScore = quizScores.length
    ? Math.round(quizScores.reduce((sum, score) => sum + score, 0) / quizScores.length)
    : 0;
  const unlockedPct = badges.length ? Math.round((unlockedCount / badges.length) * 100) : 0;

  const filteredBadges = useMemo(
    () => (badgeFilter === 'all' ? badges : badges.filter((badge) => badge.category === badgeFilter)),
    [badges, badgeFilter]
  );

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            label: 'Progreso del curso',
            value: `${totalProgressPct}%`,
            note: `${completedSessions.length}/${sessions.length} sesiones`,
            tone: 'text-sky-700 dark:text-sky-300',
            icon: CheckCircle2,
          },
          {
            label: 'Promedio de quizzes',
            value: averageScore ? `${averageScore}%` : '—',
            note: `${quizScores.length} resultados guardados`,
            tone: 'text-sky-700 dark:text-sky-300',
            icon: BookOpen,
          },
          {
            label: 'Insignias desbloqueadas',
            value: `${unlockedCount}/${badges.length}`,
            note: rankTitle,
            tone: 'text-amber-600 dark:text-amber-400',
            icon: Trophy,
          },
          {
            label: 'Puntos de control',
            value: `${validatedCheckpoints.length}/3`,
            note: validatedCheckpoints.length === 3 ? 'Ruta completa' : 'CP-1 · CP-2 · CP-3',
            tone: 'text-emerald-700 dark:text-emerald-400',
            icon: ShieldCheck,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 dua-surface p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {kpi.label}
                </p>
                <Icon className="w-4 h-4 text-sky-600 shrink-0" aria-hidden="true" />
              </div>
              <p className={`text-2xl font-bold font-mono tabular-nums mt-1 ${kpi.tone}`}>{kpi.value}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{kpi.note}</p>
            </div>
          );
        })}
      </section>

      {teacherFeedback && (
        <div className="rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 p-4 text-sm text-sky-900 dark:text-sky-100">
          <p className="text-[11px] font-bold uppercase tracking-wide flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            Retroalimentación de tu docente
          </p>
          <p className="mt-1 leading-relaxed">{teacherFeedback}</p>
        </div>
      )}

      <section className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 dua-surface p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-widest text-sky-700 dark:text-sky-300">
            01 · Mis datos
          </span>
          <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
            Tu nombre y tu marca
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Estos datos aparecen en el dossier imprimible y en los PDF del quiz.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block">
            <span className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
              Nombre del estudiante
            </span>
            <input
              value={studentName}
              onChange={(event) => setStudentName(event.target.value)}
              className="w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white outline-none focus:border-sky-500"
            />
          </label>
          <label className="block">
            <span className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
              Nombre de tu marca personal
            </span>
            <input
              value={brandName}
              onChange={(event) => setBrandName(event.target.value)}
              className="w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white outline-none focus:border-sky-500"
            />
          </label>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={onOpenDossier}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold"
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            Ver dossier A4
          </button>
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Exportar todo (JSON)
          </button>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 dua-surface p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-widest text-sky-700 dark:text-sky-300">
              02 · Vitrina de logros
            </span>
            <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
              Rango: {rankTitle}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {unlockedCount} de {badges.length} insignias desbloqueadas ({unlockedPct}%)
            </p>
          </div>
          <div className="w-full sm:w-48 space-y-1">
            <div className="flex justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300">
              <span>Insignias</span>
              <span className="text-sky-700 dark:text-sky-300">{unlockedPct}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-sky-100 dark:border-slate-700 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-700 via-sky-400 to-sky-600 transition-all"
                style={{ width: `${unlockedPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
          {[
            {
              label: '1. Ejercicios S8',
              value: `${s8Status.s8ExercisesCount}/3 bloques`,
              done: s8Status.s8ExercisesDone,
            },
            {
              label: '2. Plan 70m S8',
              value: `${s8Status.s8ChecklistCount}/${s8Status.s8ChecklistTotal} fases`,
              done: s8Status.s8ChecklistDone,
            },
            {
              label: '3. URL Website',
              value: s8Status.s8EvidenceDone ? 'Registrada ✓' : 'Pendiente bitácora',
              done: s8Status.s8EvidenceDone,
            },
            {
              label: '4. Quiz + CP-3',
              value: `${s8Status.s8QuizPassed ? 'Quiz ✓' : 'Quiz —'} · ${s8Status.cp3Validated ? 'CP-3 ✓' : 'CP-3 —'}`,
              done: s8Status.s8QuizPassed && s8Status.cp3Validated,
            },
          ].map((pillar) => (
            <div
              key={pillar.label}
              className={`p-2.5 rounded-xl border ${
                pillar.done
                  ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                  : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
              }`}
            >
              <span className="font-bold block">{pillar.label}</span>
              <span>{pillar.value}</span>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              onClick={() => setBadgeFilter(filter.id)}
              className={`min-h-[36px] px-3 rounded-xl text-[11px] font-bold border transition-colors ${
                badgeFilter === filter.id
                  ? 'bg-sky-700 text-white border-sky-700'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-sky-50 dark:hover:bg-slate-700'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filteredBadges.map((badge) => {
            const style = TIER_STYLES[badge.tier];
            const pct = Math.min(100, Math.round((badge.current / badge.target) * 100));
            return (
              <div
                key={badge.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                  badge.unlocked
                    ? 'bg-sky-50/60 dark:bg-sky-950/20 border-sky-200 dark:border-sky-800'
                    : 'bg-white/70 dark:bg-slate-900 border-slate-200 dark:border-slate-700 border-dashed'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 relative ${
                      badge.unlocked
                        ? `${style.medalBg} text-white shadow-sm`
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {renderBadgeIcon(badge.iconKey, 'w-6 h-6')}
                    {!badge.unlocked && (
                      <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 flex items-center justify-center text-slate-400">
                        <Lock className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${style.pill}`}>
                        {badge.categoryLabel} · {style.label}
                      </span>
                      {badge.unlocked ? (
                        <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-0.5">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Desbloqueada
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold text-slate-400">Bloqueada</span>
                      )}
                    </div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white leading-tight">
                      {badge.title}
                    </h3>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                      {badge.description}
                    </p>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    <span>{badge.subtitle}</span>
                    <span>
                      {badge.current} / {badge.target} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        badge.unlocked
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                          : 'bg-gradient-to-r from-sky-700 to-sky-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 dua-surface p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-widest text-sky-700 dark:text-sky-300">
            03 · Mapa personalizado de progreso
          </span>
          <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
            8 sesiones de 70 minutos
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Cada sesión guarda sus fases, ejercicios, quiz y bitácora de forma independiente.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs min-w-[780px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {['Sesión', 'Avance', 'Fases', 'Ejercicios', 'Quiz', 'Bitácora', 'Estado', ''].map((heading) => (
                  <th key={heading} className="text-left px-3 py-2.5 font-bold whitespace-nowrap">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {sessions.map((session) => {
                const prog = getSessionProgress(session, {
                  completedSessions,
                  completedChecklist,
                  completedExercises,
                  quizResults,
                  quickChecks,
                  bitacora,
                  evidences,
                  validatedCheckpoints,
                });
                const notes = bitacoraCountBySession[session.id] || prog.bitacoraCount;
                const evalRec = teacherEvaluations[session.id];

                return (
                  <tr key={session.id} className="hover:bg-sky-50/50 dark:hover:bg-slate-800/50">
                    <td className="px-3 py-2.5">
                      <p className="font-bold text-slate-900 dark:text-white">
                        {session.id}. {session.title.split('·')[1]?.trim() || session.title}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        {getSessionPlan(session).totalMinutes} min · {session.badge}
                      </p>
                    </td>
                    <td className="px-3 py-2.5 min-w-[110px]">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${prog.isCompleted || prog.percent === 100 ? 'bg-emerald-500' : 'bg-sky-600'}`}
                            style={{ width: `${prog.percent}%` }}
                          />
                        </div>
                        <span className="font-mono tabular-nums font-bold text-slate-700 dark:text-slate-200 w-8 text-right">
                          {prog.percent}%
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 font-mono tabular-nums">{prog.checklistDone}/{prog.checklistTotal}</td>
                    <td className="px-3 py-2.5 font-mono tabular-nums">{prog.exercisesDone}/3</td>
                    <td className="px-3 py-2.5 font-mono tabular-nums">
                      {prog.quizScore !== null ? `${prog.quizScore}% ${prog.quizPassed ? '✓' : ''}` : '—'}
                    </td>
                    <td className="px-3 py-2.5 font-mono tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <NotebookPen className="w-3.5 h-3.5 text-sky-600" aria-hidden="true" />
                        {notes}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold ${
                          prog.isCompleted
                            ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {prog.isCompleted ? 'Completada' : prog.percent > 0 ? 'En curso' : 'Pendiente'}
                      </span>
                      {evalRec && evalRec.status !== 'pending' && (
                        <p className="text-[10px] text-sky-700 dark:text-sky-300 font-semibold mt-0.5">
                          Docente: {evalRec.score > 0 ? `${evalRec.score}%` : 'Revisada'}
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenSession(session.id)}
                        className="min-h-[36px] px-3 rounded-lg border border-sky-600 text-sky-700 dark:text-sky-300 font-bold hover:bg-sky-50 dark:hover:bg-sky-950/40"
                      >
                        Abrir
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
