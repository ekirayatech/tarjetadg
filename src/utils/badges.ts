import { BitacoraEntry, ChapterData, QuizResultRecord } from '../types';

export type BadgeCategory = 'ejercicios' | 'actividades' | 'evaluacion' | 'reto_final';
export type BadgeTier = 'bronze' | 'silver' | 'gold' | 'master';
export type BadgeIconKey =
  | 'puzzle'
  | 'layers'
  | 'clock'
  | 'book'
  | 'award'
  | 'shield'
  | 'globe'
  | 'crown';

export interface DigitalBadge {
  id: string;
  title: string;
  subtitle: string;
  category: BadgeCategory;
  categoryLabel: string;
  description: string;
  unlocked: boolean;
  current: number;
  target: number;
  tier: BadgeTier;
  iconKey: BadgeIconKey;
}

export interface Session8ChallengeStatus {
  s8ExercisesCount: number;
  s8ExercisesDone: boolean;
  s8ChecklistCount: number;
  s8ChecklistTotal: number;
  s8ChecklistDone: boolean;
  s8EvidenceDone: boolean;
  s8QuizPassed: boolean;
  cp3Validated: boolean;
  completedPillars: number;
  totalPillars: number;
}

export interface BadgeComputationInput {
  chapters: ChapterData[];
  completedSessions: number[];
  completedChecklist: string[];
  completedExercises: string[];
  quizResults: Record<string | number, QuizResultRecord>;
  evidences: Record<string | number, string>;
  validatedCheckpoints: string[];
  bitacora?: BitacoraEntry[];
}

export function computeSession8ChallengeStatus(
  input: BadgeComputationInput
): Session8ChallengeStatus {
  const s8Session = input.chapters
    .flatMap((c) => c.sessions)
    .find((s) => s.id === 8);

  const s8ChecklistTotal = s8Session?.checklist.length || 5;
  const s8ChecklistCount = s8Session
    ? s8Session.checklist.filter((item) => input.completedChecklist.includes(item.id)).length
    : 0;
  const s8ChecklistDone = s8ChecklistTotal > 0 && s8ChecklistCount >= s8ChecklistTotal;

  const s8ExKeys = ['s8_flip', 's8_match', 's8_sort'];
  const s8ExercisesCount = s8ExKeys.filter((k) =>
    input.completedExercises.includes(k)
  ).length;
  const s8ExercisesDone = s8ExercisesCount >= 3;

  const rawEvidence = input.evidences[8] ?? input.evidences['8'] ?? '';
  const s8BitacoraDone = (input.bitacora || []).some(
    (entry) =>
      entry.sessionId === 8 &&
      [entry.whatIDid, entry.whatILearned, entry.link].join(' ').trim().length >= 5
  );
  const s8EvidenceDone = rawEvidence.trim().length >= 5 || s8BitacoraDone;

  const s8Quiz = input.quizResults[8] ?? input.quizResults['8'];
  const s8QuizPassed = Boolean(s8Quiz?.passed);
  const cp3Validated = input.validatedCheckpoints.includes('CP-3');

  const completedPillars = [
    s8ExercisesDone,
    s8ChecklistDone,
    s8EvidenceDone,
    s8QuizPassed && cp3Validated,
  ].filter(Boolean).length;

  return {
    s8ExercisesCount,
    s8ExercisesDone,
    s8ChecklistCount,
    s8ChecklistTotal,
    s8ChecklistDone,
    s8EvidenceDone,
    s8QuizPassed,
    cp3Validated,
    completedPillars,
    totalPillars: 4,
  };
}

export function computeStudentBadges(input: BadgeComputationInput): {
  badges: DigitalBadge[];
  unlockedCount: number;
  rankTitle: string;
  s8Status: Session8ChallengeStatus;
} {
  const allSessions = input.chapters.flatMap((c) => c.sessions);

  // Sessions where all 3 interactive exercise blocks are done
  const sessionsWithAllExercises = allSessions.filter((s) =>
    ['flip', 'match', 'sort'].every((k) =>
      input.completedExercises.includes(`s${s.id}_${k}`)
    )
  ).length;

  // Total exercise blocks across 8 sessions (8 * 3 = 24)
  const totalExerciseBlocks = input.completedExercises.length;

  // Sessions with 100% checklist done
  const sessionsWithFullChecklist = allSessions.filter(
    (s) =>
      s.checklist.length > 0 &&
      s.checklist.every((item) => input.completedChecklist.includes(item.id))
  ).length;

  // Sessions with non-empty bitacora evidence
  const sessionsWithEvidence = allSessions.filter((s) => {
    const ev = input.evidences[s.id] ?? input.evidences[String(s.id)] ?? '';
    if (ev.trim().length >= 5) return true;
    return (input.bitacora || []).some(
      (entry) =>
        entry.sessionId === s.id &&
        [entry.whatIDid, entry.whatILearned, entry.link].join(' ').trim().length >= 5
    );
  }).length;

  // Passed quizzes count (>= 80%)
  const passedQuizzesCount = allSessions.filter((s) => {
    const rec = input.quizResults[s.id] ?? input.quizResults[String(s.id)];
    return Boolean(rec?.passed);
  }).length;

  // Checkpoints CP-1 and CP-2
  const cp12Count = ['CP-1', 'CP-2'].filter((cp) =>
    input.validatedCheckpoints.includes(cp)
  ).length;

  const s8Status = computeSession8ChallengeStatus(input);

  // Master requirements: S8 brand challenge (4/4 pillars) + CP-1 + CP-2 + CP-3
  const all3CheckpointsDone = ['CP-1', 'CP-2', 'CP-3'].every((cp) =>
    input.validatedCheckpoints.includes(cp)
  );
  const masterProgress =
    (s8Status.completedPillars === 4 ? 1 : 0) +
    (all3CheckpointsDone ? 1 : 0) +
    (passedQuizzesCount >= 6 ? 1 : 0);

  const badges: DigitalBadge[] = [
    {
      id: 'mente_activa',
      title: 'Mente Activa',
      subtitle: 'Primer set completo de ejercicios',
      category: 'ejercicios',
      categoryLabel: 'Ejercicios',
      description:
        'Completa los 3 bloques interactivos (Tarjetas, Emparejar y Clasificador) en al menos 1 sesión.',
      unlocked: sessionsWithAllExercises >= 1,
      current: Math.min(1, sessionsWithAllExercises),
      target: 1,
      tier: 'bronze',
      iconKey: 'puzzle',
    },
    {
      id: 'arquitecto_conocimiento',
      title: 'Arquitecto del Saber',
      subtitle: 'Dominio total de ejercicios (24/24)',
      category: 'ejercicios',
      categoryLabel: 'Ejercicios',
      description:
        'Completa los 24 bloques de ejercicios interactivos distribuidos en las 8 sesiones.',
      unlocked: totalExerciseBlocks >= 24,
      current: Math.min(24, totalExerciseBlocks),
      target: 24,
      tier: 'gold',
      iconKey: 'layers',
    },
    {
      id: 'ritmo_70m',
      title: 'Ritmo Montessori 70m',
      subtitle: 'Disciplina de plan de trabajo',
      category: 'actividades',
      categoryLabel: 'Actividades',
      description:
        'Completa el 100% de las fases del Plan de Trabajo en al menos 3 sesiones.',
      unlocked: sessionsWithFullChecklist >= 3,
      current: Math.min(3, sessionsWithFullChecklist),
      target: 3,
      tier: 'silver',
      iconKey: 'clock',
    },
    {
      id: 'cronista_portafolio',
      title: 'Cronista de Campo',
      subtitle: 'Evidencias y enlaces registrados',
      category: 'actividades',
      categoryLabel: 'Actividades',
      description:
        'Documenta tus enlaces de proyectos y reflexiones en la Bitácora de 4 o más sesiones.',
      unlocked: sessionsWithEvidence >= 4,
      current: Math.min(4, sessionsWithEvidence),
      target: 4,
      tier: 'silver',
      iconKey: 'book',
    },
    {
      id: 'evaluacion_impecable',
      title: 'Criterio Técnico 80%+',
      subtitle: 'Excelencia en evaluaciones',
      category: 'evaluacion',
      categoryLabel: 'Evaluación',
      description:
        'Aprueba 4 o más Quizzes de sesión en intento único con puntaje igual o superior a 80%.',
      unlocked: passedQuizzesCount >= 4,
      current: Math.min(4, passedQuizzesCount),
      target: 4,
      tier: 'gold',
      iconKey: 'award',
    },
    {
      id: 'doble_sello_tecnico',
      title: 'Doble Sello Técnico',
      subtitle: 'Checkpoints CP-1 y CP-2 validados',
      category: 'evaluacion',
      categoryLabel: 'Evaluación',
      description:
        'Obtén la firma docente en Edición Raster Photopea (CP-1) y Composición Canva & WCAG (CP-2).',
      unlocked: cp12Count >= 2,
      current: cp12Count,
      target: 2,
      tier: 'silver',
      iconKey: 'shield',
    },
    {
      id: 'constructor_marca_s8',
      title: 'Constructor de Marca & Web',
      subtitle: 'Reto Final Sesión 8 completado',
      category: 'reto_final',
      categoryLabel: 'Reto Final S8',
      description:
        'Completa en la Sesión 8: ejercicios (3/3), actividades Plan 70m, enlace del Website en Bitácora, Quiz aprobado y sello CP-3.',
      unlocked: s8Status.completedPillars >= 4,
      current: s8Status.completedPillars,
      target: 4,
      tier: 'gold',
      iconKey: 'globe',
    },
    {
      id: 'insignia_maestra_ekiraya',
      title: 'Maestro Ekirayá CV-1.1',
      subtitle: 'Certificación Integral de Portafolio',
      category: 'reto_final',
      categoryLabel: 'Reto Final S8',
      description:
        'Desbloquea el Reto Final de Marca & Website (S8), aprueba los 3 Checkpoints (CP-1, CP-2, CP-3) y domina al menos 6 Quizzes.',
      unlocked: masterProgress >= 3,
      current: masterProgress,
      target: 3,
      tier: 'master',
      iconKey: 'crown',
    },
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  let rankTitle = 'Explorador Creativo';
  if (unlockedCount >= 8) rankTitle = 'Maestro Ekirayá CV-1.1';
  else if (unlockedCount >= 6) rankTitle = 'Estratega de Marca Personal';
  else if (unlockedCount >= 4) rankTitle = 'Arquitecto Visual';
  else if (unlockedCount >= 2) rankTitle = 'Diseñador en Formación';

  return {
    badges,
    unlockedCount,
    rankTitle,
    s8Status,
  };
}
