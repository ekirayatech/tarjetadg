import React, { useState, useEffect } from 'react';
import {
  ClipboardCheck,
  FileDown,
  CheckCircle2,
  XCircle,
  Lock,
  Award,
  Sparkles,
  ListOrdered,
  LayoutList,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { QuizResultRecord, SessionData } from '../types';
import { sessionSupplements } from '../data/elearningContent';
import { exportQuizToPdf } from '../utils/quizPdfExporter';

interface QuizTabProps {
  session: SessionData;
  studentName: string;
  brandName: string;
  savedResult?: QuizResultRecord;
  onSaveQuizResult: (sessionId: number, result: QuizResultRecord) => void;
}

export const QuizTab: React.FC<QuizTabProps> = ({
  session,
  studentName,
  brandName,
  savedResult,
  onSaveQuizResult,
}) => {
  const questions = sessionSupplements[session.id]?.quizQuestions || [];

  const [viewMode, setViewMode] = useState<'all' | 'step'>('all');
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<number[]>(() =>
    savedResult?.answers?.length === questions.length
      ? savedResult.answers
      : Array(questions.length).fill(-1)
  );
  const [submitted, setSubmitted] = useState<boolean>(Boolean(savedResult));

  // Sync local quiz state when changing session or loading cloud result
  useEffect(() => {
    setStepIdx(0);
    if (savedResult && savedResult.answers?.length === questions.length) {
      setAnswers(savedResult.answers);
      setSubmitted(true);
    } else {
      setAnswers(Array(questions.length).fill(-1));
      setSubmitted(false);
    }
  }, [session.id, savedResult, questions.length]);

  if (questions.length === 0) {
    return (
      <div className="p-6 text-center text-xs text-slate-500">
        No hay preguntas de evaluación configuradas para esta sesión.
      </div>
    );
  }

  const answeredCount = answers.filter((a) => a >= 0).length;
  const correctCount = questions.reduce(
    (acc, q, idx) => (answers[idx] === q.correct ? acc + 1 : acc),
    0
  );
  const scorePct = Math.round((correctCount / questions.length) * 100);
  const passed = scorePct >= 80;

  const handleSelectOption = (qIdx: number, optIdx: number) => {
    if (submitted || savedResult) return;
    setAnswers((prev) => {
      const copy = [...prev];
      copy[qIdx] = optIdx;
      return copy;
    });
  };

  const handleGradeQuiz = () => {
    if (submitted || savedResult || answeredCount < questions.length) return;
    setSubmitted(true);

    const record: QuizResultRecord = {
      score: scorePct,
      answers,
      passed,
    };
    onSaveQuizResult(session.id, record);

    if (passed) {
      try {
        confetti({
          particleCount: 75,
          spread: 70,
          origin: { y: 0.65 },
        });
      } catch {
        // Optional
      }
    }
  };

  const handleExportBlankPdf = () => {
    exportQuizToPdf({
      session,
      questions,
      mode: 'blank',
      studentName,
      brandName,
    });
  };

  const handleExportResultsPdf = () => {
    exportQuizToPdf({
      session,
      questions,
      mode: 'results',
      studentName,
      brandName,
      selectedAnswers: answers,
      score: scorePct,
      passed,
    });
  };

  const renderQuestionCard = (qIdx: number) => {
    const item = questions[qIdx];
    const chosen = answers[qIdx];
    const isCorrect = chosen === item.correct;
    const typeLabel =
      item.type === 'boolean'
        ? 'Verdadero / Falso'
        : item.type === 'case'
        ? 'Análisis de Caso'
        : 'Selección Múltiple';

    return (
      <div
        key={item.id || qIdx}
        className="bg-white/95 border border-purple-100 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs"
      >
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-black text-[#9381ff] bg-purple-50 border border-purple-200 px-2.5 py-0.5 rounded-full">
              Pregunta {qIdx + 1} de {questions.length}
            </span>
            <span className="text-[10px] font-bold text-slate-500 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md">
              {typeLabel}
            </span>
          </div>

          {submitted && (
            <span
              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${
                isCorrect
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}
            >
              {isCorrect ? (
                <>
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>Correcta</span>
                </>
              ) : (
                <>
                  <XCircle className="w-3 h-3 text-rose-500" />
                  <span>Por revisar</span>
                </>
              )}
            </span>
          )}
        </div>

        <p className="text-xs sm:text-sm font-bold text-slate-800 leading-relaxed">
          {item.q}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {item.options.map((opt, optIdx) => {
            const isSelected = chosen === optIdx;
            const isRightOption = optIdx === item.correct;

            let optionClasses =
              'bg-white hover:bg-purple-50/50 border-slate-200 text-slate-700';

            if (!submitted && isSelected) {
              optionClasses =
                'bg-[#f4f1fb] border-[#9381ff] text-slate-900 font-bold ring-2 ring-[#9381ff]/20';
            } else if (submitted) {
              if (isRightOption) {
                optionClasses =
                  'bg-emerald-50/85 border-emerald-400 text-emerald-950 font-bold ring-2 ring-emerald-300/30';
              } else if (isSelected) {
                optionClasses =
                  'bg-rose-50/85 border-rose-300 text-rose-950 ring-2 ring-rose-300/30';
              } else {
                optionClasses = 'bg-slate-50 border-slate-200 text-slate-400 opacity-70';
              }
            }

            return (
              <button
                key={optIdx}
                type="button"
                disabled={submitted}
                onClick={() => handleSelectOption(qIdx, optIdx)}
                className={`text-left p-3 rounded-xl border text-xs transition flex items-start gap-2.5 ${optionClasses}`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5 border ${
                    !submitted && isSelected
                      ? 'bg-[#9381ff] text-white border-[#9381ff]'
                      : 'bg-purple-100/70 text-purple-900 border-purple-200'
                  }`}
                >
                  {String.fromCharCode(65 + optIdx)}
                </span>
                <span className="leading-snug">{opt}</span>
              </button>
            );
          })}
        </div>

        {submitted && (
          <div
            className={`p-3 rounded-xl border text-[11px] leading-relaxed flex items-start gap-2 ${
              isCorrect
                ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
                : 'bg-amber-50/60 border-amber-200 text-amber-950'
            }`}
          >
            <Sparkles
              className={`w-4 h-4 shrink-0 mt-0.5 ${
                isCorrect ? 'text-emerald-600' : 'text-amber-600'
              }`}
            />
            <div>
              <strong className="block mb-0.5">Retroalimentación Pedagógica:</strong>
              {item.explanation}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* QUIZ AUTHORING BAR + PDF EXPORT STUDIO */}
      <div className="bg-gradient-to-r from-[#f4f1fb] via-[#fdf5f3] to-[#f4f1fb] border border-purple-100 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-gradient-to-br from-[#9381ff] to-[#b8c0ff] text-white rounded-xl shadow-2xs shrink-0">
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-xs sm:text-sm text-slate-800 flex items-center gap-2 flex-wrap">
              <span>Evaluación Interactiva de la Sesión {session.id} ({questions.length} Preguntas)</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100/80 text-purple-800 border border-purple-200 inline-flex items-center gap-1">
                <Lock className="w-3 h-3" />
                Intento único
              </span>
            </h3>
            <p className="text-[11px] text-slate-500">
              Apruebas con mínimo 80% (4/5). Solo tienes 1 intento oficial por sesión; exporta el quiz en PDF en blanco o con resultados.
            </p>
          </div>
        </div>

        {/* Export PDF Actions & View Mode Switch */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center bg-white border border-purple-100 rounded-xl p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('all')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition ${
                viewMode === 'all'
                  ? 'bg-[#9381ff] text-white'
                  : 'text-slate-600 hover:bg-purple-50'
              }`}
            >
              <LayoutList className="w-3.5 h-3.5" />
              <span>Vista Completa</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('step')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition ${
                viewMode === 'step'
                  ? 'bg-[#9381ff] text-white'
                  : 'text-slate-600 hover:bg-purple-50'
              }`}
            >
              <ListOrdered className="w-3.5 h-3.5" />
              <span>Paso a Paso</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportBlankPdf}
            title="Descargar cuestionario limpio en PDF A4 para imprimir o repartir"
            className="px-3 py-1.5 bg-white hover:bg-purple-50 text-purple-900 border border-purple-200 rounded-xl text-[11px] font-bold flex items-center gap-1.5 shadow-2xs transition active:scale-95"
          >
            <FileDown className="w-3.5 h-3.5 text-[#9381ff]" />
            <span>Quiz PDF (En Blanco)</span>
          </button>

          {submitted && (
            <button
              type="button"
              onClick={handleExportResultsPdf}
              title="Descargar informe PDF con tus respuestas, puntaje y clave explicada"
              className="px-3 py-1.5 bg-gradient-to-r from-[#f4978e] to-[#f7b2a9] hover:opacity-90 text-white rounded-xl text-[11px] font-bold flex items-center gap-1.5 shadow-xs transition active:scale-95"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Resultados + Clave PDF</span>
            </button>
          )}
        </div>
      </div>

      {/* RESULTS SUMMARY BANNER (WHEN GRADED) */}
      {submitted && (
        <div
          className={`rounded-2xl p-4 border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in duration-200 ${
            passed
              ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950'
              : 'bg-rose-50/80 border-rose-300 text-rose-950'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center font-black text-sm shadow-2xs shrink-0 ${
                passed ? 'bg-emerald-600 text-white' : 'bg-[#f4978e] text-white'
              }`}
            >
              {scorePct}%
            </div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm flex items-center gap-1.5">
                <Award className="w-4 h-4" />
                {passed
                  ? `¡Excelente trabajo! Quiz aprobado (${correctCount} de ${questions.length} aciertos)`
                  : `Obtuviste ${correctCount} de ${questions.length} aciertos (${scorePct}%). Evaluación finalizada.`}
              </h4>
              <p className="text-[11px] opacity-85">
                Intento único registrado y bloqueado en tu cuaderno. Puedes descargar tu informe oficial con clave en PDF.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <span className="px-2.5 py-1.5 bg-white/80 text-slate-600 border border-black/10 rounded-xl text-[11px] font-bold flex items-center gap-1">
              <Lock className="w-3 h-3" />
              <span>Intento cerrado</span>
            </span>
            <button
              type="button"
              onClick={handleExportResultsPdf}
              className="px-3 py-1.5 bg-white hover:bg-emerald-100/50 text-slate-800 border border-black/10 rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
            >
              <FileDown className="w-3.5 h-3.5 text-[#9381ff]" />
              <span>Descargar Informe PDF</span>
            </button>
          </div>
        </div>
      )}

      {/* QUESTIONS RENDERING */}
      {viewMode === 'all' ? (
        <div className="space-y-3">
          {questions.map((_, idx) => renderQuestionCard(idx))}
        </div>
      ) : (
        <div className="space-y-3">
          {/* Step dots */}
          <div className="flex items-center justify-between flex-wrap gap-2 bg-white border border-purple-100 rounded-xl px-3.5 py-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              {questions.map((_, idx) => {
                const isDone = answers[idx] >= 0;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setStepIdx(idx)}
                    className={`w-7 h-7 rounded-lg text-xs font-bold border transition ${
                      idx === stepIdx
                        ? 'bg-[#9381ff] text-white border-[#9381ff]'
                        : isDone
                        ? 'bg-purple-50 text-purple-800 border-purple-200'
                        : 'bg-slate-50 text-slate-500 border-slate-200'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={stepIdx === 0}
                onClick={() => setStepIdx((p) => Math.max(0, p - 1))}
                className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 hover:bg-slate-50"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={stepIdx === questions.length - 1}
                onClick={() => setStepIdx((p) => Math.min(questions.length - 1, p + 1))}
                className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 hover:bg-slate-50"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {renderQuestionCard(stepIdx)}
        </div>
      )}

      {/* SUBMIT QUIZ FOOTER */}
      {!submitted && (
        <div className="bg-white/90 border border-purple-100 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-600 space-y-0.5">
            <div>
              Progreso del cuestionario:{' '}
              <strong className="text-[#9381ff]">
                {answeredCount} de {questions.length} preguntas respondidas
              </strong>
            </div>
            <p className="text-[11px] text-slate-400">
              Verifica tus respuestas antes de enviar: no se permiten reintentos tras calificar.
            </p>
          </div>

          <button
            type="button"
            disabled={answeredCount < questions.length}
            onClick={handleGradeQuiz}
            className="px-5 py-2 bg-gradient-to-r from-[#f4978e] to-[#f7b2a9] hover:opacity-90 disabled:opacity-45 text-white font-bold rounded-xl text-xs shadow-xs flex items-center gap-2 transition active:scale-95 shrink-0"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {answeredCount < questions.length
                ? `Responde las ${questions.length - answeredCount} restantes`
                : 'Enviar Intento Único y Calificar'}
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
