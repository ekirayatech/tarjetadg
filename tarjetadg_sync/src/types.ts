export interface QuizQuestion {
  id?: string;
  type?: 'multiple' | 'boolean' | 'case';
  q: string;
  options: string[];
  correct: number;
  explanation: string;
}

export interface FlipCardItem {
  id: string;
  frontTitle: string;
  frontHint: string;
  backTitle: string;
  backDetail: string;
  example: string;
}

export interface MatchPairItem {
  id: string;
  left: string;
  right: string;
}

export interface ClassifyItem {
  id: string;
  label: string;
  category: 'A' | 'B';
  feedback: string;
}

export interface SessionExercises {
  flipCards: FlipCardItem[];
  matchTitle: string;
  matchInstruction: string;
  matchPairs: MatchPairItem[];
  classifyTitle: string;
  classifyInstruction: string;
  categoryA: string;
  categoryB: string;
  classifyItems: ClassifyItem[];
}

export interface QuizResultRecord {
  score: number;
  answers: number[];
  passed: boolean;
}

/** Entrada de la bitácora de campo: una por sesión y fecha, visible en cualquier dispositivo. */
export interface BitacoraEntry {
  id: string;
  sessionId: number;
  date: string;
  whatIDid: string;
  whatILearned: string;
  difficulty: string;
  link: string;
  updatedAt: string;
}

/** Estados permitidos para la ficha de evaluación docente de cada sesión. */
export type TeacherEvaluationStatus = 'pending' | 'in_review' | 'approved' | 'needs_work';

/**
 * Evaluación docente por sesión. Siempre existe una ficha para cada una de las
 * 8 sesiones, aunque todavía no haya sido revisada.
 */
export interface TeacherEvaluation {
  sessionId: number;
  status: TeacherEvaluationStatus;
  score: number;
  strengths: string;
  improvements: string;
  feedback: string;
  reviewedChecklist: boolean;
  reviewedQuiz: boolean;
  reviewedBitacora: boolean;
  evaluatedAt: string;
  updatedAt: string;
}

export interface VisualStep {
  title: string;
  tool: string;
  desc: string;
  shortcut?: string;
  tip?: string;
}

export interface SessionSlide {
  title: string;
  content: string;
  bullets: string[];
  tipNote: string;
  keyExample?: string;
  commonMistake?: string;
}

export interface SessionData {
  id: number;
  title: string;
  subtitle: string;
  tool: string;
  link: string;
  badge: string;
  slides: SessionSlide[];
  quiz: QuizQuestion;
  visualSteps: VisualStep[];
  checklist: {
    id: string;
    phase: string;
    time: string;
    text: string;
  }[];
  checkpoint?: {
    code: string;
    title: string;
    description: string;
  };
  simulatorType: 'zoom' | 'blend' | 'mask' | 'palette' | 'boolean' | 'wcag' | 'typography' | 'dossier';
}

export interface ChapterData {
  id: number;
  title: string;
  subtitle: string;
  badge: string;
  color: string;
  sessions: SessionData[];
}

export type TTSEngine = 'gemini' | 'browser';

export type VoiceTone = 'warm_educator' | 'enthusiastic' | 'calm';

export interface TTSState {
  isPlaying: boolean;
  isLoading: boolean;
  engine: TTSEngine;
  tone: VoiceTone;
  speed: number;
  pitch: number;
  voiceName: string;
  hasApiKey: boolean;
  currentText: string;
}
