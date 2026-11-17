import { SessionData } from '../types';

export const SESSION_DURATION_MINUTES = 70;

export interface PlanPhase {
  index: number;
  phase: string;
  minutes: number;
  text: string;
}

export interface SessionPlan {
  sessionId: number;
  totalMinutes: number;
  phases: PlanPhase[];
  isValid: boolean;
}

const parseMinutes = (label: string): number => {
  const match = label.match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
};

/**
 * Las 8 sesiones del curso tienen un plan de exactamente 70 minutos.
 * Este util centraliza el cálculo para que la interfaz nunca muestre
 * tiempos contradictorios entre pestañas, cronómetro y dossier.
 */
export function getSessionPlan(session: SessionData): SessionPlan {
  const phases: PlanPhase[] = session.checklist.map((item, index) => ({
    index: index + 1,
    phase: item.phase,
    minutes: parseMinutes(item.time),
    text: item.text,
  }));

  const totalMinutes = phases.reduce((sum, phase) => sum + phase.minutes, 0);

  return {
    sessionId: session.id,
    totalMinutes,
    phases,
    isValid: totalMinutes === SESSION_DURATION_MINUTES,
  };
}

export function formatMinutes(minutes: number): string {
  return `${minutes} min`;
}
