import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  HelpCircle, 
  CheckCircle2, 
  XCircle, 
  Volume2, 
  BookOpen, 
  Lock,
  Lightbulb,
  AlertTriangle,
  Sparkles,
  Puzzle,
  ClipboardCheck,
  Bookmark,
  Keyboard,
  Scale,
  Compass,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { SessionData, SessionSlide } from '../types';
import { sessionSupplements } from '../data/elearningContent';
import { sessionGlossaryData } from '../data/theoryGlossary';
import { InteractiveTheoryExample } from './InteractiveTheoryExample';
import { ActivityInstructions } from './ActivityInstructions';

interface TheoryTabProps {
  session: SessionData;
  activeSlideIdx: number;
  setActiveSlideIdx: (idx: number) => void;
  onPlayCurrentSlide: () => void;
  isPlaying: boolean;
  savedQuickCheck?: number;
  onSaveQuickCheck?: (sessionId: number, optionIndex: number) => void;
  onQuizCompleted: (sessionId: number) => void;
  onGoToExercises: () => void;
  onGoToQuiz: () => void;
}

export const TheoryTab: React.FC<TheoryTabProps> = ({
  session,
  activeSlideIdx,
  setActiveSlideIdx,
  onPlayCurrentSlide,
  isPlaying,
  savedQuickCheck,
  onSaveQuickCheck,
  onQuizCompleted,
  onGoToExercises,
  onGoToQuiz,
}) => {
  const QUICK_CHECK_STORAGE_KEY = 'ekiraya_quickcheck_v1';

  const loadQuickCheck = (sessId: number): number | null => {
    if (typeof savedQuickCheck === 'number') return savedQuickCheck;
    try {
      const raw = localStorage.getItem(QUICK_CHECK_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Record<string, number>;
      return typeof parsed[String(sessId)] === 'number' ? parsed[String(sessId)] : null;
    } catch {
      return null;
    }
  };

  const [selectedOption, setSelectedOption] = useState<number | null>(() => loadQuickCheck(session.id));
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(() => loadQuickCheck(session.id) !== null);
  const [showExample, setShowExample] = useState<boolean>(true);
  const [showMistake, setShowMistake] = useState<boolean>(true);
  const [showGlossary, setShowGlossary] = useState<boolean>(true);
  const [glossaryTab, setGlossaryTab] = useState<'terms' | 'shortcuts' | 'rules' | 'reflection'>('terms');

  useEffect(() => {
    const saved = typeof savedQuickCheck === 'number' ? savedQuickCheck : loadQuickCheck(session.id);
    setSelectedOption(saved);
    setQuizSubmitted(saved !== null);
  }, [session.id, savedQuickCheck]);

  const supplement = sessionSupplements[session.id];
  const sessionGlossary = sessionGlossaryData[session.id];
  const enrichedSlides: SessionSlide[] = [
    ...session.slides.map((s, idx) => ({
      ...s,
      keyExample: supplement?.slideExtras?.[idx]?.keyExample,
      commonMistake: supplement?.slideExtras?.[idx]?.commonMistake,
    })),
    ...(supplement?.extraSlide ? [supplement.extraSlide] : []),
  ];

  const safeIdx = Math.min(activeSlideIdx, enrichedSlides.length - 1);
  const currentSlide = enrichedSlides[safeIdx] || enrichedSlides[0];
  const quiz = session.quiz;

  const handleNextSlide = () => {
    if (safeIdx < enrichedSlides.length - 1) {
      setActiveSlideIdx(safeIdx + 1);
    }
  };

  const handlePrevSlide = () => {
    if (safeIdx > 0) {
      setActiveSlideIdx(safeIdx - 1);
    }
  };

  const handleSelectQuizOption = (idx: number) => {
    if (quizSubmitted) return;
    setSelectedOption(idx);
    setQuizSubmitted(true);

    if (onSaveQuickCheck) {
      onSaveQuickCheck(session.id, idx);
    }

    try {
      const raw = localStorage.getItem(QUICK_CHECK_STORAGE_KEY);
      const current = raw ? (JSON.parse(raw) as Record<string, number>) : {};
      current[String(session.id)] = idx;
      localStorage.setItem(QUICK_CHECK_STORAGE_KEY, JSON.stringify(current));
    } catch {
      // Ignore storage errors
    }

    if (idx === quiz.correct) {
      onQuizCompleted(session.id);
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 },
        });
      } catch {
        // Confetti optional
      }
    }
  };

  return (
    <div className="space-y-4">
      <ActivityInstructions activityId="theory" session={session} compact />

      {/* 1. MÓDULO DE MICRO-APRENDIZAJE INTERACTIVO */}
      <div className="bg-white/85 border border-sky-100 rounded-2xl p-4 sm:p-5 relative shadow-xs transition-all">
        
        {/* Header of the slide */}
        <div className="flex justify-between items-center mb-3 border-b border-sky-100/80 pb-2.5 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#0284c7]" />
              Cápsula {safeIdx + 1} de {enrichedSlides.length}
            </span>
            {/* Visual step dots */}
            <div className="flex items-center gap-1 ml-2">
              {enrichedSlides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  data-compact="true"
                  onClick={() => setActiveSlideIdx(i)}
                  aria-label={`Ir a cápsula ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    i === safeIdx ? 'w-6 bg-[#0ea5e9]' : 'w-2 bg-slate-200 hover:bg-sky-200'
                  }`}
                  title={`Ir a cápsula ${i + 1}`}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] bg-sky-50 text-sky-700 border border-sky-200 px-2 py-0.5 rounded-md font-bold">
              Teoría Interactiva
            </span>
            <button
              onClick={onPlayCurrentSlide}
              title="Escuchar esta cápsula con voz latina"
              className={`p-1.5 rounded-lg border text-xs font-bold flex items-center gap-1 transition ${
                isPlaying
                  ? 'bg-[#0ea5e9] text-white border-[#0ea5e9] shadow-xs'
                  : 'bg-white hover:bg-sky-50 text-slate-700 border-sky-100'
              }`}
            >
              <Volume2 className={`w-3.5 h-3.5 ${isPlaying ? 'text-white' : 'text-[#0ea5e9]'} fill-current`} />
              <span className="text-[11px] hidden sm:inline">{isPlaying ? 'Leyendo...' : 'Escuchar'}</span>
            </button>
          </div>
        </div>

        {/* Slide Title */}
        <h3 className="text-base font-bold text-slate-800 mb-2 font-sans tracking-tight">
          {currentSlide.title}
        </h3>

        {/* Slide Main Content */}
        <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-3">
          {currentSlide.content}
        </p>

        {/* Bullet points */}
        <ul className="space-y-1.5 mb-3.5 pl-1">
          {currentSlide.bullets.map((bullet, idx) => (
            <li key={idx} className="flex items-start gap-2 text-xs text-slate-600 leading-snug">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0ea5e9] mt-1.5 shrink-0"></span>
              <span>{bullet}</span>
            </li>
          ))}
        </ul>

        {/* Interactive Authoring Callouts: Ejemplo Aplicado (Gráfico Interactivo) & Error Frecuente */}
        {(currentSlide.keyExample || currentSlide.commonMistake) && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 mb-3 items-start">
            {currentSlide.keyExample && (
              <div className="lg:col-span-7 bg-[#f4f9f6] border border-emerald-200/80 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowExample(prev => !prev)}
                  className="w-full px-3 py-2 flex items-center justify-between text-left text-[11px] font-bold text-emerald-900 hover:bg-emerald-50/60 transition"
                >
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    Ejemplo Aplicado en Clase (Gráfico Interactivo)
                  </span>
                  <span className="text-[10px] text-emerald-600">{showExample ? 'Ocultar' : 'Ver'}</span>
                </button>
                {showExample && (
                  <div className="px-3 pb-3 space-y-2.5">
                    <p className="text-[11px] text-emerald-950/85 leading-relaxed">
                      {currentSlide.keyExample}
                    </p>
                    <InteractiveTheoryExample sessionId={session.id} slideIdx={safeIdx} />
                  </div>
                )}
              </div>
            )}

            {currentSlide.commonMistake && (
              <div className="lg:col-span-5 bg-[#fff5f5] border border-rose-200/80 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowMistake(prev => !prev)}
                  className="w-full px-3 py-2 flex items-center justify-between text-left text-[11px] font-bold text-rose-900 hover:bg-rose-50/70 transition"
                >
                  <span className="flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                    Error Frecuente a Evitar
                  </span>
                  <span className="text-[10px] text-rose-600">{showMistake ? 'Ocultar' : 'Descubrir'}</span>
                </button>
                {showMistake && (
                  <p className="px-3 pb-2.5 text-[11px] text-rose-950/85 leading-relaxed">
                    {currentSlide.commonMistake}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Pedagogical Note Box */}
        {currentSlide.tipNote && (
          <div className="bg-amber-50/70 border border-amber-200/70 rounded-xl p-2.5 flex items-start gap-2 text-[11px] text-amber-900">
            <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div className="leading-tight font-medium">
              <span className="font-bold text-[#0284c7]">Consejo Pedagógico: </span>
              {currentSlide.tipNote}
            </div>
          </div>
        )}

        {/* Navigation Buttons for Carousel */}
        <div className="flex justify-between items-center mt-4 pt-2.5 border-t border-sky-100/80">
          <button
            onClick={handlePrevSlide}
            disabled={safeIdx === 0}
            className="px-3.5 py-1.5 bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-600 rounded-xl text-xs font-bold border border-slate-200 shadow-2xs flex items-center gap-1.5 transition active:scale-95"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Anterior</span>
          </button>

          <span className="text-[11px] text-slate-400 font-medium">
            {safeIdx + 1} / {enrichedSlides.length}
          </span>

          {safeIdx < enrichedSlides.length - 1 ? (
            <button
              onClick={handleNextSlide}
              className="px-3.5 py-1.5 bg-gradient-to-r from-[#0ea5e9] to-[#7dd3fc] hover:opacity-90 text-white rounded-xl text-xs font-bold shadow-2xs flex items-center gap-1.5 transition active:scale-95"
            >
              <span>Siguiente Cápsula</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              onClick={onGoToExercises}
              className="px-3.5 py-1.5 bg-[#0284c7] hover:bg-[#0369a1] text-white rounded-xl text-xs font-bold shadow-2xs flex items-center gap-1.5 transition active:scale-95"
            >
              <Puzzle className="w-3.5 h-3.5" />
              <span>Ir a Ejercicios</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. MICRO-CHALLENGE DE COMPRENSIÓN INMEDIATA */}
      <div className="bg-white/85 border border-sky-100 p-4 sm:p-5 rounded-2xl space-y-3 shadow-xs">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h4 className="font-bold text-xs text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-[#0284c7]" />
            Chequeo Rápido de Concepto
          </h4>
          <div className="flex items-center gap-2">
            {quizSubmitted && (
              <span className="text-[10px] bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                <Lock className="w-3 h-3" />
                <span>Intento único</span>
              </span>
            )}
            <button
              onClick={onGoToQuiz}
              className="text-[11px] bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition"
            >
              <ClipboardCheck className="w-3.5 h-3.5 text-[#0284c7]" />
              <span>Abrir Quiz Completo (PDF)</span>
            </button>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-800 font-semibold leading-relaxed">
          {quiz.q}
        </p>

        {/* Options Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {quiz.options.map((option, idx) => {
            const isSelected = selectedOption === idx;
            const isCorrect = idx === quiz.correct;
            let btnClass = 'bg-white hover:bg-sky-50/50 border-slate-200 text-slate-700';

            if (quizSubmitted) {
              if (isCorrect) {
                btnClass = 'bg-emerald-50/80 border-emerald-400 text-emerald-950 font-bold ring-2 ring-emerald-300/30';
              } else if (isSelected) {
                btnClass = 'bg-rose-50/80 border-rose-300 text-rose-950 ring-2 ring-rose-300/30';
              } else {
                btnClass = 'bg-slate-50 border-slate-200 text-slate-400 opacity-70';
              }
            }

            return (
              <button
                key={idx}
                onClick={() => !quizSubmitted && handleSelectQuizOption(idx)}
                disabled={quizSubmitted}
                className={`text-left p-3 rounded-xl border text-xs transition duration-150 shadow-2xs flex items-start gap-2.5 ${btnClass}`}
              >
                <span className="w-5 h-5 rounded-full bg-sky-100/70 flex items-center justify-center font-bold text-[10px] text-sky-900 shrink-0 mt-0.5 border border-sky-200">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="leading-snug">{option}</span>
              </button>
            );
          })}
        </div>

        {/* Feedback Area */}
        {quizSubmitted && (
          <div
            className={`p-3 rounded-xl text-xs font-medium border flex items-start gap-2.5 animate-in fade-in duration-200 ${
              selectedOption === quiz.correct
                ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950'
                : 'bg-rose-50/80 border-rose-300 text-rose-950'
            }`}
          >
            {selectedOption === quiz.correct ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <span className="font-bold block">
                {selectedOption === quiz.correct
                  ? '¡Excelente respuesta! Concepto asimilado.'
                  : 'Revisa nuevamente la cápsula teórica.'}
              </span>
              <p className="text-[11px] leading-relaxed text-slate-600">
                {quiz.explanation}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 3. FICHA TÉCNICA, GLOSARIO Y REGLAS DE ORO DE LA SESIÓN */}
      {sessionGlossary && (
        <div className="bg-white/90 border border-sky-100 rounded-2xl overflow-hidden shadow-xs transition-all">
          {/* Card Header with Toggle */}
          <div className="px-4 py-3 bg-gradient-to-r from-sky-50/80 via-white to-sky-50/50 border-b border-sky-100 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-[#0284c7] text-white rounded-lg shadow-2xs">
                <Bookmark className="w-4 h-4" />
              </span>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-800 leading-tight">
                  Ficha Técnica & Glosario de Conceptos Clave
                </h4>
                <p className="text-[10px] text-slate-500">
                  {sessionGlossary.toolName} · Sesión {session.id}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold bg-sky-100/70 text-sky-800 px-2 py-0.5 rounded-md border border-sky-200">
                {sessionGlossary.glossary.length} términos
              </span>
              <button
                type="button"
                onClick={() => setShowGlossary(prev => !prev)}
                className="p-1 hover:bg-sky-100/60 rounded-lg text-slate-500 hover:text-slate-700 transition"
                aria-label={showGlossary ? 'Colapsar ficha técnica' : 'Expandir ficha técnica'}
              >
                {showGlossary ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {showGlossary && (
            <div className="p-4 sm:p-5 space-y-4">
              {/* Core Formula Box */}
              {sessionGlossary.coreFormula && (
                <div className="bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 text-white rounded-xl p-3.5 sm:p-4 shadow-sm border border-slate-800">
                  <div className="flex items-center justify-between mb-1.5 flex-wrap gap-1">
                    <span className="text-[10px] font-mono tracking-wider uppercase text-sky-300 font-bold flex items-center gap-1.5">
                      <Scale className="w-3.5 h-3.5 text-sky-400" />
                      {sessionGlossary.coreFormula.title}
                    </span>
                    <span className="text-[9px] bg-sky-500/20 text-sky-200 px-2 py-0.5 rounded border border-sky-400/30">
                      Regla de Oro
                    </span>
                  </div>
                  <div className="bg-black/40 rounded-lg px-3 py-2 my-1.5 border border-white/10 font-mono text-xs sm:text-sm text-sky-200 tracking-wide overflow-x-auto">
                    {sessionGlossary.coreFormula.formula}
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    {sessionGlossary.coreFormula.explanation}
                  </p>
                </div>
              )}

              {/* Sub-Tabs Selector */}
              <div className="flex items-center gap-1.5 border-b border-slate-100 pb-2 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setGlossaryTab('terms')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 shrink-0 ${
                    glossaryTab === 'terms'
                      ? 'bg-[#0284c7] text-white shadow-2xs'
                      : 'bg-slate-50 text-slate-600 hover:bg-sky-50'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>Glosario Técnico ({sessionGlossary.glossary.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setGlossaryTab('shortcuts')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 shrink-0 ${
                    glossaryTab === 'shortcuts'
                      ? 'bg-[#0284c7] text-white shadow-2xs'
                      : 'bg-slate-50 text-slate-600 hover:bg-sky-50'
                  }`}
                >
                  <Keyboard className="w-3.5 h-3.5" />
                  <span>Atajos Clave ({sessionGlossary.shortcuts.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setGlossaryTab('rules')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 shrink-0 ${
                    glossaryTab === 'rules'
                      ? 'bg-[#0284c7] text-white shadow-2xs'
                      : 'bg-slate-50 text-slate-600 hover:bg-sky-50'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Buenas Prácticas Pro</span>
                </button>

                <button
                  type="button"
                  onClick={() => setGlossaryTab('reflection')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 shrink-0 ${
                    glossaryTab === 'reflection'
                      ? 'bg-[#0284c7] text-white shadow-2xs'
                      : 'bg-slate-50 text-slate-600 hover:bg-sky-50'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Reflexión Metacognitiva</span>
                </button>
              </div>

              {/* Sub-Tab 1: Terms */}
              {glossaryTab === 'terms' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  {sessionGlossary.glossary.map((item, idx) => (
                    <div
                      key={idx}
                      className="bg-slate-50/80 hover:bg-sky-50/40 border border-slate-200/80 rounded-xl p-3 transition space-y-1.5"
                    >
                      <h5 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0ea5e9]"></span>
                        {item.term}
                      </h5>
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        {item.definition}
                      </p>
                      {item.practicalTip && (
                        <div className="pt-1 border-t border-slate-200/60 flex items-start gap-1 text-[10px] text-sky-800 font-medium">
                          <span className="font-bold text-[#0284c7] shrink-0">Tip práctico:</span>
                          <span>{item.practicalTip}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Sub-Tab 2: Shortcuts */}
              {glossaryTab === 'shortcuts' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                  {sessionGlossary.shortcuts.map((sc, idx) => (
                    <div
                      key={idx}
                      className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 flex items-center justify-between gap-2 shadow-2xs"
                    >
                      <div className="min-w-0">
                        <span className="text-[11px] font-medium text-slate-700 block truncate">
                          {sc.action}
                        </span>
                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                          {sc.app}
                        </span>
                      </div>
                      <kbd className="px-2 py-1 bg-white border border-slate-300 rounded-md font-mono text-[10px] text-slate-800 font-bold shadow-2xs shrink-0">
                        {sc.key}
                      </kbd>
                    </div>
                  ))}
                </div>
              )}

              {/* Sub-Tab 3: Pro Rules */}
              {glossaryTab === 'rules' && (
                <div className="space-y-2 pt-1">
                  {sessionGlossary.proTips.map((tip, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-emerald-50/60 border border-emerald-200/80 rounded-xl flex items-start gap-2.5 text-xs text-emerald-950"
                    >
                      <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div className="leading-relaxed">
                        <span className="font-bold text-emerald-900">Regla #{idx + 1}: </span>
                        <span>{tip}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Sub-Tab 4: Reflection */}
              {glossaryTab === 'reflection' && (
                <div className="space-y-2.5 pt-1">
                  <div className="p-3 bg-indigo-50/60 border border-indigo-200/80 rounded-xl space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-900">
                      <Compass className="w-4 h-4 text-indigo-600" />
                      <span>Preguntas Orientadoras para tu Bitácora</span>
                    </div>
                    <p className="text-[11px] text-indigo-900/80 leading-relaxed">
                      Utiliza estas preguntas para enriquecer tus reflexiones y respuestas técnicas en la pestaña de Bitácora:
                    </p>
                    <ul className="space-y-1.5 pl-1">
                      {sessionGlossary.reflectionQuestions.map((q, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-indigo-950 font-medium leading-relaxed">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0"></span>
                          <span>{q}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
