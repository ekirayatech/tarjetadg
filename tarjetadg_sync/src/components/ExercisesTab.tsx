import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  RotateCw,
  Link2,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Layers,
  ArrowRight,
  Award
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { SessionData } from '../types';
import { sessionSupplements } from '../data/elearningContent';
import { ActivityInstructions } from './ActivityInstructions';

interface ExercisesTabProps {
  session: SessionData;
  completedExercises: string[];
  onCompleteExerciseBlock: (blockId: string) => void;
  onGoToQuiz: () => void;
}

export const ExercisesTab: React.FC<ExercisesTabProps> = ({
  session,
  completedExercises,
  onCompleteExerciseBlock,
  onGoToQuiz,
}) => {
  const supplement = sessionSupplements[session.id];
  const exercises = supplement?.exercises;

  // 1. Flip cards state
  const [flippedIds, setFlippedIds] = useState<string[]>([]);

  // 2. Match pairs state
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedMap, setMatchedMap] = useState<Record<string, string>>({});
  const [matchErrorPair, setMatchErrorPair] = useState<{ left: string; right: string } | null>(null);

  // 3. Classifier state
  const [classifiedAnswers, setClassifiedAnswers] = useState<Record<string, 'A' | 'B'>>({});

  // Shuffle right column deterministically per session so it isn't trivially aligned
  const shuffledRightItems = useMemo(() => {
    if (!exercises) return [];
    const items = exercises.matchPairs.map((p) => ({ id: p.id, text: p.right }));
    // Deterministic rotation + swap based on session id
    if (items.length === 4) {
      return session.id % 2 === 0
        ? [items[2], items[0], items[3], items[1]]
        : [items[1], items[3], items[0], items[2]];
    }
    return items;
  }, [exercises, session.id]);

  // Reset transient interaction state when switching sessions
  useEffect(() => {
    setFlippedIds([]);
    setSelectedLeftId(null);
    setMatchedMap({});
    setMatchErrorPair(null);
    setClassifiedAnswers({});
  }, [session.id]);

  if (!exercises) {
    return (
      <div className="p-6 text-center text-xs text-slate-500">
        No hay ejercicios disponibles para esta sesión.
      </div>
    );
  }

  const flipBlockId = `s${session.id}_flip`;
  const matchBlockId = `s${session.id}_match`;
  const sortBlockId = `s${session.id}_sort`;

  const isFlipDone = completedExercises.includes(flipBlockId);
  const isMatchDone = completedExercises.includes(matchBlockId);
  const isSortDone = completedExercises.includes(sortBlockId);

  const blocksCompletedCount = [isFlipDone, isMatchDone, isSortDone].filter(Boolean).length;

  // Handlers: Flip Cards
  const handleToggleFlip = (cardId: string) => {
    setFlippedIds((prev) => {
      const next = prev.includes(cardId) ? prev.filter((id) => id !== cardId) : [...prev, cardId];
      if (next.length === exercises.flipCards.length && !isFlipDone) {
        onCompleteExerciseBlock(flipBlockId);
      }
      return next;
    });
  };

  // Handlers: Match Pairs
  const handleSelectRight = (rightId: string) => {
    if (!selectedLeftId) return;

    if (selectedLeftId === rightId) {
      const nextMatched = { ...matchedMap, [selectedLeftId]: rightId };
      setMatchedMap(nextMatched);
      setSelectedLeftId(null);
      setMatchErrorPair(null);

      if (Object.keys(nextMatched).length === exercises.matchPairs.length) {
        if (!isMatchDone) {
          onCompleteExerciseBlock(matchBlockId);
          try {
            confetti({ particleCount: 40, spread: 55, origin: { y: 0.7 } });
          } catch {
            // Optional
          }
        }
      }
    } else {
      setMatchErrorPair({ left: selectedLeftId, right: rightId });
      setTimeout(() => {
        setMatchErrorPair(null);
        setSelectedLeftId(null);
      }, 650);
    }
  };

  const handleResetMatch = () => {
    setSelectedLeftId(null);
    setMatchedMap({});
    setMatchErrorPair(null);
  };

  // Handlers: Classifier
  const handleClassify = (itemId: string, chosenCategory: 'A' | 'B') => {
    const next = { ...classifiedAnswers, [itemId]: chosenCategory };
    setClassifiedAnswers(next);

    const allCorrect = exercises.classifyItems.every((item) => next[item.id] === item.category);
    if (allCorrect && !isSortDone) {
      onCompleteExerciseBlock(sortBlockId);
      try {
        confetti({ particleCount: 45, spread: 60, origin: { y: 0.7 } });
      } catch {
        // Optional
      }
    }
  };

  const handleResetClassify = () => {
    setClassifiedAnswers({});
  };

  const pairColors = [
    'bg-sky-100 border-sky-300 text-sky-900',
    'bg-rose-100 border-rose-300 text-rose-900',
    'bg-emerald-100 border-emerald-300 text-emerald-900',
    'bg-amber-100 border-amber-300 text-amber-900',
  ];

  return (
    <div className="space-y-5">
      <ActivityInstructions activityId="exercises" session={session} compact />

      {/* E-LEARNING AUTHORING PROGRESS HEADER */}
      <div className="bg-gradient-to-r from-[#f0f9ff] via-[#f8fafc] to-[#f0f9ff] border border-sky-100 rounded-2xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-[#0284c7] text-white rounded-xl shadow-2xs">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-xs text-slate-800 block">
              Estudio de Ejercicios Interactivos · {session.title.split('·')[0]}
            </span>
            <span className="text-[11px] text-slate-500">
              Completa las 3 dinámicas interactivas (Tarjetas, Emparejamiento y Clasificador) para dominar la sesión.
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`text-[11px] font-bold px-2.5 py-1 rounded-xl border flex items-center gap-1.5 ${
              blocksCompletedCount === 3
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-white text-sky-800 border-sky-200'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>{blocksCompletedCount} / 3 bloques logrados</span>
          </span>
        </div>
      </div>

      {/* BLOQUE 1: TARJETAS GIRATORIAS (FLIP CARDS) */}
      <div className="bg-white/90 border border-sky-100 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <RotateCw className="w-4 h-4 text-[#0284c7]" />
              1. Tarjetas de Conceptos Interactivas (Flip Cards)
            </h4>
            <p className="text-[11px] text-slate-500">
              Haz clic sobre cada tarjeta para girarla y descubrir su aplicación técnica ({flippedIds.length}/{exercises.flipCards.length} exploradas).
            </p>
          </div>
          {isFlipDone && (
            <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              Completado
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {exercises.flipCards.map((card, idx) => {
            const isFlipped = flippedIds.includes(card.id);
            const frontBg =
              idx % 2 === 0
                ? 'bg-gradient-to-br from-[#f0f9ff] to-white border-sky-200/80'
                : 'bg-gradient-to-br from-[#fff5f3] to-white border-rose-200/80';

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleToggleFlip(card.id)}
                className={`text-left rounded-2xl border p-4 min-h-[132px] transition-all duration-200 flex flex-col justify-between shadow-2xs hover:shadow-sm active:scale-[0.99] ${
                  isFlipped
                    ? 'bg-[#f8fcf9] border-emerald-200'
                    : frontBg
                }`}
              >
                {!isFlipped ? (
                  <>
                    <div className="flex items-center justify-between w-full">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#0284c7] bg-white px-2 py-0.5 rounded-full border border-sky-100">
                        Concepto #{idx + 1}
                      </span>
                      <RotateCw className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                    <div className="my-2">
                      <h5 className="font-black text-sm text-slate-800">{card.frontTitle}</h5>
                      <p className="text-[11px] text-slate-500 mt-0.5">{card.frontHint}</p>
                    </div>
                    <span className="text-[10px] font-bold text-[#0284c7] flex items-center gap-1">
                      Toca para girar <ArrowRight className="w-3 h-3" />
                    </span>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between w-full">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100/70 px-2 py-0.5 rounded-full">
                        {card.backTitle}
                      </span>
                      <RotateCw className="w-3.5 h-3.5 text-emerald-600" />
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed my-1.5">
                      {card.backDetail}
                    </p>
                    <p className="text-[10px] text-emerald-900 bg-white/90 border border-emerald-200/70 rounded-lg px-2 py-1">
                      <strong>Ej:</strong> {card.example}
                    </p>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* BLOQUE 2: EMPAREJAMIENTO INTERACTIVO */}
      <div className="bg-white/90 border border-sky-100 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Link2 className="w-4 h-4 text-[#0ea5e9]" />
              2. {exercises.matchTitle}
            </h4>
            <p className="text-[11px] text-slate-500">{exercises.matchInstruction}</p>
          </div>
          <div className="flex items-center gap-2">
            {isMatchDone && (
              <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                Emparejado
              </span>
            )}
            <button
              type="button"
              onClick={handleResetMatch}
              className="text-[11px] text-slate-500 hover:text-slate-700 font-bold flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-lg border border-slate-200"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reiniciar</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Left column */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Término Técnico
            </span>
            {exercises.matchPairs.map((pair, idx) => {
              const isMatched = Boolean(matchedMap[pair.id]);
              const isSelected = selectedLeftId === pair.id;
              const isError = matchErrorPair?.left === pair.id;

              return (
                <button
                  key={pair.id}
                  type="button"
                  disabled={isMatched}
                  onClick={() => setSelectedLeftId(isSelected ? null : pair.id)}
                  className={`w-full text-left p-3 rounded-xl border text-xs font-bold transition flex items-center justify-between gap-2 ${
                    isError
                      ? 'bg-rose-50 border-rose-400 text-rose-800 animate-pulse'
                      : isMatched
                      ? `${pairColors[idx % pairColors.length]} opacity-90`
                      : isSelected
                      ? 'bg-[#0284c7] text-white border-[#0284c7] shadow-xs'
                      : 'bg-white hover:bg-sky-50/50 border-slate-200 text-slate-700'
                  }`}
                >
                  <span>{pair.left}</span>
                  {isMatched && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Right column */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Definición / Función
            </span>
            {shuffledRightItems.map((item) => {
              const matchedPairIndex = exercises.matchPairs.findIndex((p) => p.id === item.id);
              const isMatched = Boolean(matchedMap[item.id]);
              const isError = matchErrorPair?.right === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={isMatched || !selectedLeftId}
                  onClick={() => handleSelectRight(item.id)}
                  className={`w-full text-left p-3 rounded-xl border text-xs transition flex items-center justify-between gap-2 ${
                    isError
                      ? 'bg-rose-50 border-rose-400 text-rose-800 animate-pulse'
                      : isMatched
                      ? `${pairColors[matchedPairIndex % pairColors.length]} font-semibold`
                      : selectedLeftId
                      ? 'bg-[#fffaf8] hover:bg-rose-50 border-rose-200 text-slate-700 cursor-pointer'
                      : 'bg-slate-50/70 border-slate-200 text-slate-500 cursor-default'
                  }`}
                >
                  <span className="leading-snug">{item.text}</span>
                  {isMatched && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* BLOQUE 3: CLASIFICADOR DE ESCENARIOS */}
      <div className="bg-white/90 border border-sky-100 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#0284c7]" />
              3. {exercises.classifyTitle}
            </h4>
            <p className="text-[11px] text-slate-500">{exercises.classifyInstruction}</p>
          </div>
          <div className="flex items-center gap-2">
            {isSortDone && (
              <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                Clasificado
              </span>
            )}
            <button
              type="button"
              onClick={handleResetClassify}
              className="text-[11px] text-slate-500 hover:text-slate-700 font-bold flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-lg border border-slate-200"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reiniciar</span>
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {exercises.classifyItems.map((item) => {
            const chosen = classifiedAnswers[item.id];
            const isCorrect = chosen === item.category;

            return (
              <div
                key={item.id}
                className={`p-3.5 rounded-xl border transition space-y-2 ${
                  chosen
                    ? isCorrect
                      ? 'bg-emerald-50/60 border-emerald-300'
                      : 'bg-rose-50/60 border-rose-300'
                    : 'bg-slate-50/50 border-slate-200'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <p className="text-xs font-semibold text-slate-800 leading-snug flex-1">
                    {item.label}
                  </p>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleClassify(item.id, 'A')}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition ${
                        chosen === 'A'
                          ? isCorrect
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-rose-500 text-white border-rose-500'
                          : 'bg-white hover:bg-sky-50 text-slate-700 border-sky-200'
                      }`}
                    >
                      {exercises.categoryA}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleClassify(item.id, 'B')}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition ${
                        chosen === 'B'
                          ? isCorrect
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-rose-500 text-white border-rose-500'
                          : 'bg-white hover:bg-rose-50 text-slate-700 border-rose-200'
                      }`}
                    >
                      {exercises.categoryB}
                    </button>
                  </div>
                </div>

                {chosen && (
                  <div className="flex items-start gap-1.5 text-[11px] pt-1 border-t border-black/5">
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    )}
                    <span className={isCorrect ? 'text-emerald-900' : 'text-rose-900'}>
                      <strong>{isCorrect ? '¡Correcto! ' : 'Intenta la otra categoría: '}</strong>
                      {item.feedback}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Next CTA */}
        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onGoToQuiz}
            className="px-4 py-2 bg-gradient-to-r from-[#0ea5e9] to-[#7dd3fc] hover:opacity-90 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition active:scale-95"
          >
            <span>Evaluar conocimientos en el Quiz (Exportable PDF)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
