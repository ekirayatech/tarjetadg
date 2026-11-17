import React, { useState, useEffect } from 'react';
import { 
  X, 
  Printer, 
  GraduationCap, 
  Award, 
  CheckCircle2, 
  ShieldCheck, 
  FileText,
  Palette,
  Layers,
  Sparkles,
  Trophy,
  Lock,
  Puzzle,
  Clock,
  BookOpen,
  Globe,
  Crown
} from 'lucide-react';
import { BitacoraEntry, ChapterData, QuizResultRecord } from '../types';
import {
  computeStudentBadges,
  type BadgeCategory,
  type BadgeIconKey,
  type BadgeTier,
} from '../utils/badges';

interface DossierModalProps {
  isOpen: boolean;
  onClose: () => void;
  chapters: ChapterData[];
  completedSessions: number[];
  completedChecklist: string[];
  completedExercises: string[];
  quizResults: Record<string | number, QuizResultRecord>;
  evidences: Record<string | number, string>;
  bitacora: BitacoraEntry[];
  validatedCheckpoints: string[];
  studentName: string;
  setStudentName: (name: string) => void;
  brandName: string;
  setBrandName: (name: string) => void;
  initialView?: 'dossier' | 'logros';
  onExportJson?: () => void;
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
  BadgeTier,
  { unlockedBg: string; medalBg: string; border: string; pill: string; label: string }
> = {
  bronze: {
    unlockedBg: 'bg-gradient-to-br from-[#fff8f3] to-[#fdf0e8]',
    medalBg: 'bg-gradient-to-br from-[#e9a87c] to-[#d9845b]',
    border: 'border-[#f3c6a8]',
    pill: 'bg-orange-100 text-orange-900 border-orange-200',
    label: 'Bronce',
  },
  silver: {
    unlockedBg: 'bg-gradient-to-br from-[#f8f9fc] to-[#eef1f8]',
    medalBg: 'bg-gradient-to-br from-[#94a3b8] to-[#64748b]',
    border: 'border-slate-300',
    pill: 'bg-slate-100 text-slate-800 border-slate-300',
    label: 'Plata',
  },
  gold: {
    unlockedBg: 'bg-gradient-to-br from-[#fffcf0] to-[#fdf3d7]',
    medalBg: 'bg-gradient-to-br from-[#f6bd60] to-[#e09f3e]',
    border: 'border-amber-300',
    pill: 'bg-amber-100 text-amber-900 border-amber-300',
    label: 'Oro',
  },
  master: {
    unlockedBg: 'bg-gradient-to-br from-[#f0f9ff] via-[#f8fafc] to-[#f8fafc]',
    medalBg: 'bg-gradient-to-br from-[#0284c7] to-[#0ea5e9]',
    border: 'border-sky-300',
    pill: 'bg-sky-100 text-sky-900 border-sky-300',
    label: 'Maestra',
  },
};

export const DossierModal: React.FC<DossierModalProps> = ({
  isOpen,
  onClose,
  chapters,
  completedSessions,
  completedChecklist,
  completedExercises,
  quizResults,
  evidences,
  bitacora,
  validatedCheckpoints,
  studentName,
  setStudentName,
  brandName,
  setBrandName,
  initialView = 'dossier',
  onExportJson,
}) => {
  const [activeView, setActiveView] = useState<'dossier' | 'logros'>(initialView);
  const [badgeFilter, setBadgeFilter] = useState<'all' | BadgeCategory>('all');

  useEffect(() => {
    if (isOpen) {
      setActiveView(initialView);
    }
  }, [isOpen, initialView]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePrint = () => {
    if (activeView !== 'dossier') {
      setActiveView('dossier');
      setTimeout(() => window.print(), 120);
    } else {
      window.print();
    }
  };

  const { badges, unlockedCount, rankTitle, s8Status } = computeStudentBadges({
    chapters,
    completedSessions,
    completedChecklist,
    completedExercises,
    quizResults,
    evidences,
    validatedCheckpoints,
    bitacora,
  });

  const filteredBadges =
    badgeFilter === 'all' ? badges : badges.filter((b) => b.category === badgeFilter);

  const unlockedPct = Math.round((unlockedCount / badges.length) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-slate-900/70 backdrop-blur-xs overflow-y-auto print:static print:inset-auto print:p-0 print:bg-white print:overflow-visible"
      role="dialog"
      aria-modal="true"
      aria-label="Dossier y logros"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-3xl w-full overflow-hidden flex flex-col my-auto max-h-[95vh] animate-in fade-in zoom-in-95 duration-150 print:shadow-none print:border-0 print:max-h-none print:max-w-none print:overflow-visible print:rounded-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ACTIONS BAR (NO-PRINT) */}
        <div className="px-4 sm:px-5 py-3 bg-gradient-to-r from-[#0c4a6e] via-[#075985] to-[#0284c7] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 no-print border-b border-sky-200/40">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-sky-200 shrink-0" />
              <span className="font-bold text-xs uppercase tracking-wider">
                Dossier & Logros · CV-1.1
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar dossier"
              className="sm:hidden min-h-[40px] min-w-[40px] p-1.5 hover:bg-white/10 rounded-lg text-sky-200 hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-between sm:justify-end">
            {/* Sub-view Switcher: Dossier A4 vs Logros */}
            <div className="flex items-center bg-black/20 p-0.5 rounded-xl border border-white/15">
              <button
                type="button"
                onClick={() => setActiveView('dossier')}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition ${
                  activeView === 'dossier'
                    ? 'bg-white text-slate-800 shadow-xs'
                    : 'text-white/85 hover:text-white'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Dossier A4</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveView('logros')}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition ${
                  activeView === 'logros'
                    ? 'bg-white text-slate-800 shadow-xs'
                    : 'text-white/85 hover:text-white'
                }`}
              >
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                <span>Logros ({unlockedCount}/{badges.length})</span>
              </button>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {onExportJson && (
                <button
                  type="button"
                  onClick={onExportJson}
                  title="Exportar todas las peticiones, respuestas y datos de la bitácora en JSON"
                  className="px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 transition active:scale-95"
                >
                  <span>📥 Exportar JSON</span>
                </button>
              )}
              <button
                onClick={handlePrint}
                className="px-3.5 py-1.5 bg-gradient-to-r from-[#0ea5e9] to-[#7dd3fc] hover:opacity-90 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 shadow-md transition active:scale-95"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Imprimir / PDF</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar dossier"
                className="hidden sm:inline-flex min-h-[40px] min-w-[40px] p-1.5 hover:bg-white/10 rounded-lg text-sky-200 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* VISTA 1: LOGROS E INSIGNIAS DIGITALES                        */}
        {/* ============================================================ */}
        {activeView === 'logros' && (
          <div className="p-5 sm:p-6 overflow-y-auto space-y-5 bg-[#f8fafc] text-slate-800 no-print">
            {/* Hero Rank & Progress */}
            <div className="bg-gradient-to-r from-[#f0f9ff] via-[#f8fafc] to-[#f0f9ff] border border-sky-200/80 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0284c7] to-[#0ea5e9] text-white flex items-center justify-center shadow-md shrink-0">
                  <Trophy className="w-7 h-7" />
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#0284c7] block">
                    Vitrina de Logros Digitales
                  </span>
                  <h3 className="text-base sm:text-lg font-black text-slate-800 leading-tight">
                    Rango: {rankTitle}
                  </h3>
                  <p className="text-xs text-slate-600">
                    <strong>{unlockedCount}</strong> de <strong>{badges.length}</strong> insignias desbloqueadas ({unlockedPct}%)
                  </p>
                </div>
              </div>

              <div className="w-full sm:w-44 space-y-1.5">
                <div className="flex justify-between text-[11px] font-bold text-slate-600">
                  <span>Progreso de Insignias</span>
                  <span className="text-[#0284c7]">{unlockedPct}%</span>
                </div>
                <div className="w-full h-2.5 bg-white rounded-full overflow-hidden border border-sky-100">
                  <div
                    className="h-full bg-gradient-to-r from-[#0284c7] via-[#7dd3fc] to-[#0ea5e9] rounded-full transition-all duration-300"
                    style={{ width: `${unlockedPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Rastreador del Reto Final de Marca (Sesión 8) */}
            <div className="bg-white border border-sky-100 rounded-2xl p-4 space-y-3 shadow-2xs">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#0ea5e9]" />
                  Ruta al Reto Final de Marca & Mini Website (Sesión 8)
                </h4>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200">
                  {s8Status.completedPillars} / {s8Status.totalPillars} pilares completos
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                <div
                  className={`p-2.5 rounded-xl border ${
                    s8Status.s8ExercisesDone
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-slate-50 border-slate-200 text-slate-500'
                  }`}
                >
                  <span className="font-bold block">1. Ejercicios S8</span>
                  <span>{s8Status.s8ExercisesCount}/3 bloques</span>
                </div>
                <div
                  className={`p-2.5 rounded-xl border ${
                    s8Status.s8ChecklistDone
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-slate-50 border-slate-200 text-slate-500'
                  }`}
                >
                  <span className="font-bold block">2. Plan 70m S8</span>
                  <span>{s8Status.s8ChecklistCount}/{s8Status.s8ChecklistTotal} fases</span>
                </div>
                <div
                  className={`p-2.5 rounded-xl border ${
                    s8Status.s8EvidenceDone
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-slate-50 border-slate-200 text-slate-500'
                  }`}
                >
                  <span className="font-bold block">3. URL Website</span>
                  <span>{s8Status.s8EvidenceDone ? 'Registrada ✓' : 'Pendiente bitácora'}</span>
                </div>
                <div
                  className={`p-2.5 rounded-xl border ${
                    s8Status.s8QuizPassed && s8Status.cp3Validated
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-slate-50 border-slate-200 text-slate-500'
                  }`}
                >
                  <span className="font-bold block">4. Quiz + CP-3</span>
                  <span>
                    {s8Status.s8QuizPassed ? 'Quiz ✓' : 'Quiz —'} · {s8Status.cp3Validated ? 'CP-3 ✓' : 'CP-3 —'}
                  </span>
                </div>
              </div>
            </div>

            {/* Category Filters */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: 'all', label: 'Todas (8)' },
                { id: 'ejercicios', label: 'Ejercicios' },
                { id: 'actividades', label: 'Actividades' },
                { id: 'evaluacion', label: 'Evaluación' },
                { id: 'reto_final', label: 'Reto Final S8' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setBadgeFilter(tab.id as 'all' | BadgeCategory)}
                  className={`px-3 py-1 rounded-xl text-[11px] font-bold border transition ${
                    badgeFilter === tab.id
                      ? 'bg-[#0284c7] text-white border-[#0284c7] shadow-2xs'
                      : 'bg-white text-slate-600 border-sky-100 hover:bg-sky-50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Digital Badges Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {filteredBadges.map((badge) => {
                const style = TIER_STYLES[badge.tier];
                const pct = Math.min(100, Math.round((badge.current / badge.target) * 100));

                return (
                  <div
                    key={badge.id}
                    className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all ${
                      badge.unlocked
                        ? `${style.unlockedBg} ${style.border} shadow-xs`
                        : 'bg-white/70 border-slate-200 border-dashed opacity-85'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Emblem Medal */}
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 relative ${
                          badge.unlocked
                            ? `${style.medalBg} text-white shadow-sm`
                            : 'bg-slate-100 text-slate-400 border border-slate-200'
                        }`}
                      >
                        {renderBadgeIcon(badge.iconKey, 'w-6 h-6')}
                        {!badge.unlocked && (
                          <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400">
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
                            <span className="text-[10px] font-bold text-emerald-700 flex items-center gap-0.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              Desbloqueada
                            </span>
                          ) : (
                            <span className="text-[10px] font-semibold text-slate-400">
                              Bloqueada
                            </span>
                          )}
                        </div>

                        <h5 className="font-black text-xs sm:text-sm text-slate-800 leading-tight">
                          {badge.title}
                        </h5>
                        <p className="text-[11px] text-slate-600 leading-snug">
                          {badge.description}
                        </p>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-bold text-slate-500">
                        <span>{badge.subtitle}</span>
                        <span className={badge.unlocked ? 'text-emerald-700' : 'text-slate-600'}>
                          {badge.current} / {badge.target} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-black/5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            badge.unlocked
                              ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                              : 'bg-gradient-to-r from-[#0284c7] to-[#0ea5e9]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* VISTA 2: PRINTABLE DOSSIER DOCUMENT (A4 Proportion)          */}
        {/* ============================================================ */}
        {activeView === 'dossier' && (
          <div className="p-4 sm:p-8 overflow-y-auto space-y-6 text-[#2e251e] bg-[#ffffff] print:overflow-visible print:bg-white print:p-2" id="dossier-print-area">
            
            {/* INSTITUTIONAL HEADER */}
            <div className="flex flex-col sm:flex-row justify-between items-start gap-3 border-b-2 border-sky-200/80 pb-4 print:flex-row">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-[#0c4a6e] text-sky-200 rounded-xl flex items-center justify-center text-2xl font-black border border-sky-300 shrink-0">
                  <GraduationCap className="w-7 h-7" />
                </div>
                <div>
                  <h1 className="text-base font-black tracking-wider text-slate-800 uppercase font-sans">
                    Colegio Bilingüe Ekirayá
                  </h1>
                  <p className="text-xs font-semibold text-slate-500">
                    Área de Tecnología e Innovación · Educación Montessori
                  </p>
                  <p className="text-[11px] text-[#0ea5e9] font-bold">
                    Cuaderno Virtual de Campo CV-1.1
                  </p>
                </div>
              </div>

              <div className="sm:text-right print:text-right space-y-0.5">
                <span className="text-[10px] bg-sky-50 text-sky-800 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border border-sky-200">
                  INFORME TÉCNICO A4
                </span>
                <p className="text-[10px] text-slate-400 font-mono">
                  Fecha: {new Date().toLocaleDateString('es-CO')}
                </p>
                <p className="text-[10px] text-slate-400 font-mono">
                  Código: CV1.1-2025
                </p>
              </div>
            </div>

            {/* STUDENT DATA INPUTS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-0.5">Nombre del Diseñador / Estudiante:</label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs font-bold text-blue-950 focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-500 block mb-0.5">Nombre del Proyecto de Marca Personal:</label>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs font-bold text-amber-800 focus:outline-none focus:border-amber-600"
                />
              </div>
            </div>

            {/* SESSIONS & CURRICULAR MILESTONES */}
            <div className="space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-blue-950 flex items-center gap-2 border-b border-slate-200 pb-1.5">
                <Layers className="w-4 h-4 text-blue-900" />
                1. Trazabilidad de Aprendizaje (8 Sesiones de 70 Minutos)
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                {chapters.flatMap(c => c.sessions).map((s) => {
                  const isDone = completedSessions.includes(s.id);

                  return (
                    <div
                      key={s.id}
                      className={`p-2.5 rounded-xl border flex flex-col justify-between ${
                        isDone
                          ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950'
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[10px]">{s.title.split('·')[0]}</span>
                        {isDone ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <span className="w-2 h-2 rounded-full bg-slate-300"></span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-600 truncate mt-1">{s.tool}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* COLOR AND TECHNICAL SPECS */}
            <div className="space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-blue-950 flex items-center gap-2 border-b border-slate-200 pb-1.5">
                <Palette className="w-4 h-4 text-amber-600" />
                2. Ficha Técnica de Marca & Armonía 60-30-10
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 print:grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                  <div className="w-8 h-8 rounded-full bg-[#0c4a6e] mx-auto mb-1 border border-slate-300 shadow-2xs"></div>
                  <span className="font-bold text-[11px] block">60% Dominante</span>
                  <span className="font-mono text-[10px] text-slate-500">#FBF9F6 / #4A4E69</span>
                </div>
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                  <div className="w-8 h-8 rounded-full bg-[#0284c7] mx-auto mb-1 border border-slate-300 shadow-2xs"></div>
                  <span className="font-bold text-[11px] block">30% Secundario</span>
                  <span className="font-mono text-[10px] text-slate-500">#9381FF (Lavanda)</span>
                </div>
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                  <div className="w-8 h-8 rounded-full bg-[#0ea5e9] mx-auto mb-1 border border-slate-300 shadow-2xs"></div>
                  <span className="font-bold text-[11px] block">10% Acento</span>
                  <span className="font-mono text-[10px] text-slate-500">#F4978E (Coral Suave)</span>
                </div>
              </div>
            </div>

            {/* TEACHER CHECKPOINTS SEALS */}
            <div className="space-y-3 pt-1">
              <h3 className="text-xs font-black uppercase tracking-wider text-blue-950 flex items-center gap-2 border-b border-slate-200 pb-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                3. Puntos de Control y Firmas Pedagógicas
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 print:grid-cols-3 gap-3">
                {[
                  { code: 'CP-1', name: 'Edición Raster Photopea', session: 'Sesión 4' },
                  { code: 'CP-2', name: 'Composición Canva & WCAG', session: 'Sesión 7' },
                  { code: 'CP-3', name: 'Marca, Website y Feria', session: 'Sesión 8' },
                ].map((cp) => {
                  const isValid = validatedCheckpoints.includes(cp.code);

                  return (
                    <div
                      key={cp.code}
                      className={`p-3 rounded-xl border text-center space-y-1 ${
                        isValid
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-950 shadow-2xs'
                          : 'bg-slate-50 border-slate-300 text-slate-400 border-dashed'
                      }`}
                    >
                      <div className="flex justify-center mb-1">
                        {isValid ? (
                          <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-black text-xs shadow">
                            ✓
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded-full border-2 border-slate-300 flex items-center justify-center text-slate-300 text-xs">
                            —
                          </div>
                        )}
                      </div>
                      <span className="font-black text-xs block">{cp.code}</span>
                      <span className="text-[10px] font-semibold block leading-tight">{cp.name}</span>
                      <span className="text-[9px] font-mono block opacity-80">{cp.session}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* BITÁCORA DE CAMPO PERSISTENTE */}
            <div className="space-y-2.5 pt-1">
              <h3 className="text-xs font-black uppercase tracking-wider text-blue-950 flex items-center gap-2 border-b border-slate-200 pb-1.5">
                <FileText className="w-4 h-4 text-sky-600" />
                4. Bitácora de Campo ({bitacora.length} entradas)
              </h3>
              {bitacora.length === 0 ? (
                <p className="text-[11px] text-slate-500">Aún no hay entradas registradas.</p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto print:max-h-none print:overflow-visible">
                  {[...bitacora]
                    .sort((a, b) => b.date.localeCompare(a.date))
                    .map((entry) => (
                      <div key={entry.id} className="p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-[11px] space-y-1">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="font-bold text-slate-800">
                            S{entry.sessionId} · {entry.date}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {new Date(entry.updatedAt).toLocaleString('es-CO')}
                          </span>
                        </div>
                        {entry.whatIDid && <p className="text-slate-700"><strong>Hice:</strong> {entry.whatIDid}</p>}
                        {entry.whatILearned && <p className="text-slate-700"><strong>Aprendí:</strong> {entry.whatILearned}</p>}
                        {entry.difficulty && <p className="text-slate-700"><strong>Dificultad:</strong> {entry.difficulty}</p>}
                        {entry.link && <p className="text-sky-700 break-all"><strong>Enlace:</strong> {entry.link}</p>}
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* UNLOCKED DIGITAL BADGES SUMMARY IN DOSSIER A4 */}
            <div className="space-y-2.5 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-1.5">
                <h3 className="text-xs font-black uppercase tracking-wider text-blue-950 flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-500" />
                  5. Insignias Digitales Logradas ({unlockedCount}/{badges.length} · {rankTitle})
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveView('logros')}
                  className="no-print text-[11px] font-bold text-[#0284c7] hover:underline"
                >
                  Ver vista completa de Logros →
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 print:grid-cols-4 gap-2">
                {badges.map((b) => (
                  <div
                    key={b.id}
                    className={`p-2 rounded-xl border text-[10px] flex items-center gap-2 ${
                      b.unlocked
                        ? 'bg-sky-50/70 border-sky-200 text-slate-800 font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-400 border-dashed'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                        b.unlocked ? 'bg-[#0284c7] text-white' : 'bg-slate-200 text-slate-400'
                      }`}
                    >
                      {renderBadgeIcon(b.iconKey, 'w-3.5 h-3.5')}
                    </span>
                    <span className="truncate">{b.title}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* FOOTER SIGNATURES */}
            <div className="pt-6 border-t border-slate-300 flex flex-col sm:flex-row print:flex-row justify-between items-center sm:items-end print:items-end gap-5 text-xs text-slate-600">
              <div className="text-center w-full sm:w-48 print:w-44">
                <div className="border-b border-slate-400 pb-1 mb-1 font-mono text-[11px] font-semibold">
                  {studentName}
                </div>
                <span className="text-[10px] text-slate-500 uppercase">Firma del Estudiante</span>
              </div>

              <div className="text-center shrink-0">
                <div className="w-16 h-16 border-2 border-amber-600/60 rounded-full flex items-center justify-center mx-auto text-amber-700 font-bold text-[9px] rotate-[-12deg] p-1 shadow-2xs uppercase">
                  Sello Oficial Ekirayá
                </div>
              </div>

              <div className="text-center w-full sm:w-48 print:w-44">
                <div className="border-b border-slate-400 pb-1 mb-1 font-mono text-[11px] font-semibold text-blue-900">
                  Área Tecnología & Innovación
                </div>
                <span className="text-[10px] text-slate-500 uppercase">Guía Docente Acreditado</span>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};
