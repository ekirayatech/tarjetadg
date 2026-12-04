import React, { useState, useEffect, useCallback } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  Compass,
  FlaskConical,
  Loader2,
  NotebookPen,
  Pause,
  Play,
  Puzzle,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, getRedirectResult, signOut, type User } from 'firebase/auth';
import { auth, googleProvider } from './firebase';
import {
  subscribeToStudentNotebook,
  createStudentNotebook,
  updateStudentNotebook,
  sanitizeNotebookPayload,
  sanitizeBitacora,
  migrateEvidencesToBitacora,
  mergeNotebooks,
  isTeacherEmail,
  formatFirestoreSyncError,
  type NotebookPayload,
} from './services/notebookSyncService';
import { curriculumData, allFlatSessions } from './data/curriculumData';
import { sessionSupplements } from './data/elearningContent';
import {
  BitacoraEntry,
  QuizResultRecord,
  SessionData,
  TTSEngine,
  TeacherEvaluation,
  VoiceTone,
} from './types';
import { ttsService } from './utils/ttsService';
import { computeStudentBadges } from './utils/badges';
import { getSessionPlan } from './utils/sessionPlan';
import {
  createDefaultTeacherEvaluations,
  mergeTeacherEvaluations,
} from './utils/teacherTracking';
import { getCourseProgressPercent, getSessionProgress } from './utils/sessionProgress';
import type { SyncStatus } from './components/Header';
import type { StudentTab } from './components/MobileNav';
import type { AppView, ThemeMode } from './appView';
import { AppHeader } from './components/AppHeader';
import { DuaToolbar } from './components/DuaToolbar';
import { AppBottomNav } from './components/AppBottomNav';
import { MissionRibbon } from './components/MissionRibbon';
import { OverviewView } from './components/OverviewView';
import { ProgressView } from './components/ProgressView';
import { LoginScreen } from './components/LoginScreen';
import { TheoryTab } from './components/TheoryTab';
import { ExercisesTab } from './components/ExercisesTab';
import { VisualGuideTab } from './components/VisualGuideTab';
import { SimulatorTab } from './components/SimulatorTab';
import { QuizTab } from './components/QuizTab';
import { BitacoraTab } from './components/BitacoraTab';
import { PlanModal } from './components/PlanModal';
import { HelpDialog } from './components/HelpDialog';
import { AudioSettingsModal } from './components/AudioSettingsModal';
import { TeacherPinModal } from './components/TeacherPinModal';
import { DossierModal } from './components/DossierModal';
import { TeacherTrackingModal } from './components/TeacherTrackingModal';

const TABS: Array<{ id: StudentTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'aprender', label: 'Aprender', icon: BookOpen },
  { id: 'guia', label: 'Guía', icon: Compass },
  { id: 'laboratorio', label: 'Laboratorio', icon: FlaskConical },
  { id: 'quiz', label: 'Quiz', icon: ClipboardCheck },
  { id: 'bitacora', label: 'Bitácora', icon: NotebookPen },
];

/** Nombres amables de los 5 pasos, pensados para estudiantes de 12 a 15 años. */
const STEP_LABELS = [
  'Aprende las ideas',
  'Sigue la guía',
  'Practica',
  'Comprueba con el quiz',
  'Guarda tu trabajo',
];

const readJson = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

export default function App() {
  const [appView, setAppView] = useState<AppView>('overview');
  const [currentSession, setCurrentSession] = useState<SessionData>(curriculumData[0].sessions[0]);
  const [activeTab, setActiveTab] = useState<StudentTab>('aprender');
  const [learnSubTab, setLearnSubTab] = useState<'teoria' | 'ejercicios'>('teoria');
  const [activeSlideIdx, setActiveSlideIdx] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  const [fontSizeLevel, setFontSizeLevel] = useState<number>(() =>
    Number(localStorage.getItem('ekiraya_font_size') || 0)
  );
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    const stored = localStorage.getItem('ekiraya_theme_mode') as ThemeMode | null;
    if (stored === 'light' || stored === 'dark' || stored === 'high-contrast') return stored;
    return localStorage.getItem('ekiraya_high_contrast') === 'true' ? 'high-contrast' : 'light';
  });
  const [relaxedSpacing, setRelaxedSpacing] = useState<boolean>(
    () => localStorage.getItem('ekiraya_relaxed_spacing') === 'true'
  );

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [ttsEngine, setTtsEngine] = useState<TTSEngine>(
    () => (localStorage.getItem('ekiraya_tts_engine') as TTSEngine) || 'gemini'
  );
  const [voiceTone, setVoiceTone] = useState<VoiceTone>(
    () => (localStorage.getItem('ekiraya_voice_tone') as VoiceTone) || 'warm_educator'
  );
  const [speechSpeed, setSpeechSpeed] = useState<number>(
    () => Number(localStorage.getItem('ekiraya_speech_speed') || 1.0)
  );
  const [speechPitch, setSpeechPitch] = useState<number>(
    () => Number(localStorage.getItem('ekiraya_speech_pitch') || 1.05)
  );
  const [voiceName, setVoiceName] = useState<string>(
    () => localStorage.getItem('ekiraya_voice_name') || 'Kore'
  );
  const [autoRead, setAutoRead] = useState<boolean>(
    () => localStorage.getItem('ekiraya_auto_read') === 'true'
  );

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local');
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const isTeacher = isTeacherEmail(user?.email, user?.emailVerified);

  useEffect(() => {
    if (!isTeacher && appView === 'teacher') {
      setAppView('overview');
    }
  }, [isTeacher, appView]);

  const hasCloudDocRef = React.useRef<boolean>(false);
  const lastCloudJsonRef = React.useRef<string>('');
  const syncTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const [studentName, setStudentName] = useState<string>(
    () => localStorage.getItem('ekiraya_student_name') || 'Estudiante Ekirayá'
  );
  const [brandName, setBrandName] = useState<string>(
    () => localStorage.getItem('ekiraya_brand_name') || 'Mi Marca Personal 2025'
  );
  const [completedSessions, setCompletedSessions] = useState<number[]>(() =>
    readJson<number[]>('ekiraya_completed_sessions', [])
  );
  const [completedChecklist, setCompletedChecklist] = useState<string[]>(() =>
    readJson<string[]>('ekiraya_completed_checklist', [])
  );
  const [completedExercises, setCompletedExercises] = useState<string[]>(() =>
    readJson<string[]>('ekiraya_completed_exercises', [])
  );
  const [quizResults, setQuizResults] = useState<Record<number, QuizResultRecord>>(() =>
    readJson<Record<number, QuizResultRecord>>('ekiraya_quiz_results', {})
  );
  const [quickChecks, setQuickChecks] = useState<Record<number, number>>(() => {
    const raw = readJson<Record<string, number>>('ekiraya_quickcheck_v1', {});
    const parsed: Record<number, number> = {};
    for (const [k, v] of Object.entries(raw)) {
      if (typeof v === 'number' && Number.isFinite(v)) parsed[Number(k)] = v;
    }
    return parsed;
  });
  const [evidences, setEvidences] = useState<Record<number, string>>(() =>
    readJson<Record<number, string>>('ekiraya_evidences', {})
  );
  const [validatedCheckpoints, setValidatedCheckpoints] = useState<string[]>(() =>
    readJson<string[]>('ekiraya_validated_checkpoints', [])
  );
  const [bitacora, setBitacora] = useState<BitacoraEntry[]>(() => {
    try {
      const raw = localStorage.getItem('ekiraya_bitacora');
      if (raw) return sanitizeBitacora(JSON.parse(raw) as BitacoraEntry[]);
      const legacy = readJson<Record<number, string>>('ekiraya_evidences', {});
      return migrateEvidencesToBitacora(legacy, []);
    } catch {
      return [];
    }
  });

  const [teacherEvaluations, setTeacherEvaluations] = useState<Record<number, TeacherEvaluation>>(
    () =>
      mergeTeacherEvaluations(
        allFlatSessions,
        readJson<Record<number, TeacherEvaluation>>('ekiraya_teacher_evaluations', {})
      )
  );

  const [isAudioModalOpen, setIsAudioModalOpen] = useState(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [isDossierModalOpen, setIsDossierModalOpen] = useState(false);
  const [dossierInitialView, setDossierInitialView] = useState<'dossier' | 'logros'>('dossier');
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  useEffect(() => {
    ttsService.registerStateListener((speaking, loading) => {
      setIsPlaying(speaking);
      setIsLoading(loading);
    });
  }, []);

  useEffect(() => localStorage.setItem('ekiraya_font_size', String(fontSizeLevel)), [fontSizeLevel]);
  useEffect(() => {
    localStorage.setItem('ekiraya_theme_mode', themeMode);
    const root = document.documentElement;
    root.classList.remove('dark', 'high-contrast');
    document.body.classList.remove('high-contrast');
    if (themeMode === 'dark' || themeMode === 'high-contrast') root.classList.add('dark');
    if (themeMode === 'high-contrast') {
      root.classList.add('high-contrast');
      document.body.classList.add('high-contrast');
    }
  }, [themeMode]);
  useEffect(() => {
    localStorage.setItem('ekiraya_relaxed_spacing', String(relaxedSpacing));
    document.documentElement.classList.toggle('dua-spacing-relaxed', relaxedSpacing);
  }, [relaxedSpacing]);
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dua-font-large', 'dua-font-xlarge');
    if (fontSizeLevel === 1) root.classList.add('dua-font-large');
    if (fontSizeLevel === 2) root.classList.add('dua-font-xlarge');
  }, [fontSizeLevel]);
  useEffect(() => localStorage.setItem('ekiraya_tts_engine', ttsEngine), [ttsEngine]);
  useEffect(() => localStorage.setItem('ekiraya_voice_tone', voiceTone), [voiceTone]);
  useEffect(() => localStorage.setItem('ekiraya_speech_speed', String(speechSpeed)), [speechSpeed]);
  useEffect(() => localStorage.setItem('ekiraya_speech_pitch', String(speechPitch)), [speechPitch]);
  useEffect(() => localStorage.setItem('ekiraya_voice_name', voiceName), [voiceName]);
  useEffect(() => localStorage.setItem('ekiraya_auto_read', String(autoRead)), [autoRead]);
  useEffect(() => localStorage.setItem('ekiraya_student_name', studentName), [studentName]);
  useEffect(() => localStorage.setItem('ekiraya_brand_name', brandName), [brandName]);
  useEffect(() => localStorage.setItem('ekiraya_completed_sessions', JSON.stringify(completedSessions)), [completedSessions]);
  useEffect(() => localStorage.setItem('ekiraya_completed_checklist', JSON.stringify(completedChecklist)), [completedChecklist]);
  useEffect(() => localStorage.setItem('ekiraya_completed_exercises', JSON.stringify(completedExercises)), [completedExercises]);
  useEffect(() => localStorage.setItem('ekiraya_quiz_results', JSON.stringify(quizResults)), [quizResults]);
  useEffect(() => {
    const asStrings: Record<string, number> = {};
    for (const [k, v] of Object.entries(quickChecks)) {
      if (typeof v === 'number') asStrings[String(k)] = v;
    }
    localStorage.setItem('ekiraya_quickcheck_v1', JSON.stringify(asStrings));
  }, [quickChecks]);
  useEffect(() => localStorage.setItem('ekiraya_evidences', JSON.stringify(evidences)), [evidences]);
  useEffect(() => localStorage.setItem('ekiraya_validated_checkpoints', JSON.stringify(validatedCheckpoints)), [validatedCheckpoints]);
  useEffect(() => localStorage.setItem('ekiraya_bitacora', JSON.stringify(bitacora)), [bitacora]);
  useEffect(
    () => localStorage.setItem('ekiraya_teacher_evaluations', JSON.stringify(teacherEvaluations)),
    [teacherEvaluations]
  );

  useEffect(() => {
    localStorage.removeItem('ekiraya_guest_mode');
    getRedirectResult(auth).catch((err: unknown) => {
      const code = (err as { code?: string })?.code || '';
      if (code) setSyncNotice(`No se pudo completar el inicio de sesión (${code}). Intenta nuevamente.`);
    });

    return onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        setSyncNotice(null);
      } else {
        hasCloudDocRef.current = false;
        lastCloudJsonRef.current = '';
        setSyncStatus('local');
      }
    });
  }, []);

  const buildCurrentPayload = useCallback((): NotebookPayload => ({
    studentName,
    brandName,
    completedSessions,
    completedChecklist,
    completedExercises,
    quizResults,
    quickChecks,
    evidences,
    validatedCheckpoints,
    bitacora,
    teacherEvaluations,
    preferences: {
      fontSizeLevel,
      ttsEngine,
      voiceTone,
      speechSpeed,
      speechPitch,
      voiceName,
      autoRead,
    },
  }), [
    studentName, brandName, completedSessions, completedChecklist, completedExercises,
    quizResults, quickChecks, evidences, validatedCheckpoints, bitacora, teacherEvaluations,
    fontSizeLevel, ttsEngine, voiceTone, speechSpeed, speechPitch, voiceName, autoRead,
  ]);

  const latestPayloadRef = React.useRef<NotebookPayload>(buildCurrentPayload());
  useEffect(() => {
    latestPayloadRef.current = buildCurrentPayload();
  }, [buildCurrentPayload]);

  useEffect(() => {
    if (!authReady || !user) return;

    setSyncStatus('loading');
    setSyncNotice(null);

    const unsubscribe = subscribeToStudentNotebook(
      user.uid,
      async (exists, cloudData, hasPendingWrites) => {
        if (hasPendingWrites) {
          setSyncStatus('saving');
          return;
        }

        if (!exists) {
          const initial = { ...latestPayloadRef.current };
          if ((!initial.studentName || initial.studentName === 'Estudiante Ekirayá') && user.displayName) {
            initial.studentName = user.displayName;
            setStudentName(user.displayName);
          }
          const clean = sanitizeNotebookPayload(initial);
          try {
            setSyncStatus('saving');
            await createStudentNotebook(user.uid, clean);
            hasCloudDocRef.current = true;
            lastCloudJsonRef.current = JSON.stringify(clean);
            setSyncStatus('synced');
            setSyncNotice(null);
          } catch (err) {
            setSyncStatus('error');
            const msg = err instanceof Error ? err.message : '';
            if (msg.includes('Quota exceeded')) {
              setSyncNotice('Se alcanzó el límite diario gratuito de la nube. Tu avance sigue guardado en este equipo.');
            } else {
              setSyncNotice(formatFirestoreSyncError(err));
            }
          }
          return;
        }

        if (cloudData) {
          const merged = mergeNotebooks(latestPayloadRef.current, cloudData);
          const cleanMerged = sanitizeNotebookPayload(merged);
          const cleanJson = JSON.stringify(cleanMerged);
          const rawCloudJson = JSON.stringify(sanitizeNotebookPayload(cloudData));
          const mergedEvaluations = mergeTeacherEvaluations(
            allFlatSessions,
            cleanMerged.teacherEvaluations || {}
          );
          const stateAlignedClean = sanitizeNotebookPayload({
            ...cleanMerged,
            teacherEvaluations: mergedEvaluations,
          });
          const stateAlignedJson = JSON.stringify(stateAlignedClean);

          hasCloudDocRef.current = true;
          lastCloudJsonRef.current = cleanJson === rawCloudJson ? stateAlignedJson : rawCloudJson;

          setStudentName(cleanMerged.studentName);
          setBrandName(cleanMerged.brandName);
          setCompletedSessions(cleanMerged.completedSessions);
          setCompletedChecklist(cleanMerged.completedChecklist);
          setCompletedExercises(cleanMerged.completedExercises || []);
          setQuizResults(cleanMerged.quizResults || {});
          setQuickChecks(cleanMerged.quickChecks || {});
          setEvidences(cleanMerged.evidences);
          setValidatedCheckpoints(cleanMerged.validatedCheckpoints);
          setBitacora(cleanMerged.bitacora);
          setTeacherEvaluations(mergedEvaluations);
          setFontSizeLevel(cleanMerged.preferences.fontSizeLevel);
          setTtsEngine(cleanMerged.preferences.ttsEngine);
          setVoiceTone(cleanMerged.preferences.voiceTone);
          setSpeechSpeed(cleanMerged.preferences.speechSpeed);
          setSpeechPitch(cleanMerged.preferences.speechPitch);
          setVoiceName(cleanMerged.preferences.voiceName);
          setAutoRead(cleanMerged.preferences.autoRead);

          if (cleanJson !== rawCloudJson) {
            setSyncStatus('saving');
            try {
              await updateStudentNotebook(user.uid, cleanMerged);
              lastCloudJsonRef.current = stateAlignedJson;
              setSyncStatus('synced');
              setSyncNotice(null);
            } catch (err) {
              setSyncStatus('error');
              const msg = err instanceof Error ? err.message : '';
              if (msg.includes('Quota exceeded')) {
                setSyncNotice('Se alcanzó la cuota diaria gratuita de la nube. Tu avance local permanece guardado.');
              } else {
                setSyncNotice(formatFirestoreSyncError(err));
              }
            }
          } else {
            setSyncStatus('synced');
            setSyncNotice(null);
          }
        }
      },
      (error) => {
        setSyncStatus('error');
        const msg = error instanceof Error ? error.message : '';
        if (msg.includes('Quota exceeded')) {
          setSyncNotice('Se alcanzó el límite diario gratuito de lecturas en la nube. Se reanudará mañana.');
        } else {
          setSyncNotice(formatFirestoreSyncError(error));
        }
      }
    );

    return () => {
      unsubscribe();
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    };
  }, [authReady, user]);

  useEffect(() => {
    if (!user || !hasCloudDocRef.current) return;

    const clean = sanitizeNotebookPayload(buildCurrentPayload());
    const serialized = JSON.stringify(clean);
    if (serialized === lastCloudJsonRef.current) return;

    setSyncStatus('saving');
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);

    syncTimerRef.current = setTimeout(async () => {
      try {
        await updateStudentNotebook(user.uid, clean);
        lastCloudJsonRef.current = serialized;
        setSyncStatus('synced');
        setSyncNotice(null);
      } catch (err) {
        setSyncStatus('error');
        const msg = err instanceof Error ? err.message : '';
        if (msg.includes('Quota exceeded')) {
          setSyncNotice('Se alcanzó la cuota diaria gratuita de la nube. Tu avance local permanece guardado.');
        } else {
          setSyncNotice(formatFirestoreSyncError(err));
        }
      }
    }, 350);

    return () => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    };
  }, [user, buildCurrentPayload]);

  // Asegurar guardado inmediato en Firestore al ocultar o salir de la pestaña
  useEffect(() => {
    if (!user) return;
    const flushPendingSave = () => {
      if (!hasCloudDocRef.current) return;
      const clean = sanitizeNotebookPayload(latestPayloadRef.current);
      const serialized = JSON.stringify(clean);
      if (serialized === lastCloudJsonRef.current) return;
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
      setSyncStatus('saving');
      void updateStudentNotebook(user.uid, clean)
        .then(() => {
          lastCloudJsonRef.current = serialized;
          setSyncStatus('synced');
          setSyncNotice(null);
        })
        .catch((err) => {
          setSyncStatus('error');
          const msg = err instanceof Error ? err.message : '';
          if (msg.includes('Quota exceeded')) {
            setSyncNotice('Se alcanzó la cuota diaria gratuita de la nube. Tu avance local permanece guardado.');
          } else {
            setSyncNotice(formatFirestoreSyncError(err));
          }
        });
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') flushPendingSave();
    };
    window.addEventListener('pagehide', flushPendingSave);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('pagehide', flushPendingSave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [user]);

  const handleForceSave = useCallback(async () => {
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    if (!user) {
      setSyncStatus('local');
      return;
    }
    const clean = sanitizeNotebookPayload(buildCurrentPayload());
    setSyncStatus('saving');
    try {
      if (hasCloudDocRef.current) {
        await updateStudentNotebook(user.uid, clean);
      } else {
        await createStudentNotebook(user.uid, clean);
        hasCloudDocRef.current = true;
      }
      lastCloudJsonRef.current = JSON.stringify(clean);
      setSyncStatus('synced');
      setSyncNotice(null);
    } catch (err) {
      setSyncStatus('error');
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('Quota exceeded')) {
        setSyncNotice('Se alcanzó la cuota diaria gratuita de la nube. Tu avance local permanece guardado.');
      } else {
        setSyncNotice(formatFirestoreSyncError(err));
      }
      throw err;
    }
  }, [user, buildCurrentPayload]);

  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    setSyncNotice(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-blocked') {
        setSyncNotice('Tu navegador bloqueó la ventana de Google. Permite ventanas emergentes o abre el cuaderno en una pestaña nueva.');
      } else if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setSyncNotice('Cerraste la ventana de Google antes de finalizar. Haz clic nuevamente para ingresar.');
      } else if (code === 'auth/unauthorized-domain') {
        setSyncNotice(`El dominio (${window.location.hostname}) aún no está autorizado en Firebase Authentication.`);
      } else if (code === 'auth/network-request-failed') {
        setSyncNotice('Error de red al conectar con Google. Verifica tu conexión e inténtalo de nuevo.');
      } else {
        setSyncNotice(`No se pudo iniciar sesión con Google (${code || 'error'}). Inténtalo de nuevo.`);
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    try {
      await signOut(auth);
    } catch {
      setSyncNotice('No se pudo cerrar sesión correctamente.');
      return;
    }
    [
      'ekiraya_student_name', 'ekiraya_brand_name', 'ekiraya_completed_sessions',
      'ekiraya_completed_checklist', 'ekiraya_completed_exercises', 'ekiraya_quiz_results',
      'ekiraya_quickcheck_v1', 'ekiraya_evidences', 'ekiraya_validated_checkpoints',
      'ekiraya_bitacora', 'ekiraya_teacher_evaluations', 'ekiraya_guest_mode',
    ].forEach((key) => localStorage.removeItem(key));

    hasCloudDocRef.current = false;
    lastCloudJsonRef.current = '';
    setStudentName('Estudiante Ekirayá');
    setBrandName('Mi Marca Personal 2025');
    setCompletedSessions([]);
    setCompletedChecklist([]);
    setCompletedExercises([]);
    setQuizResults({});
    setQuickChecks({});
    setEvidences({});
    setValidatedCheckpoints([]);
    setBitacora([]);
    setTeacherEvaluations(createDefaultTeacherEvaluations(allFlatSessions));
    setSyncNotice(null);
    setSyncStatus('local');
  };

  const handleExportAllDataJson = () => {
    const payload = buildCurrentPayload();
    const exportObject = {
      exportedAt: new Date().toISOString(),
      appInfo: {
        name: 'Cuaderno Virtual de Campo — Colegio Bilingüe Ekirayá',
        course: 'CV-1.1 Diseño Gráfico y Marca Personal',
        version: '1.2',
      },
      userUid: user?.uid || 'guest',
      userEmail: user?.email || 'guest',
      badgeSummary,
      data: payload,
    };
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportObject, null, 2));
    const anchor = document.createElement('a');
    anchor.setAttribute('href', dataStr);
    anchor.setAttribute(
      'download',
      `cuaderno_ekiraya_${studentName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${Date.now()}.json`
    );
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  const getCurrentSlideSpeechText = useCallback(() => {
    const supplement = sessionSupplements[currentSession.id];
    const allSlides = [...currentSession.slides, ...(supplement?.extraSlide ? [supplement.extraSlide] : [])];
    const slide = allSlides[activeSlideIdx] || allSlides[0];
    if (!slide) return '';
    return `${slide.title}. ${slide.content}. Puntos clave: ${slide.bullets.join('. ')}. ${slide.tipNote || ''}`;
  }, [currentSession, activeSlideIdx]);

  useEffect(() => {
    const text = getCurrentSlideSpeechText();
    ttsService.prefetch(text, voiceName, voiceTone);
    if (autoRead) {
      ttsService.speak({
        text,
        engine: ttsEngine,
        voiceName,
        tone: voiceTone,
        speed: speechSpeed,
        pitch: speechPitch,
      });
    }
  }, [activeSlideIdx, currentSession.id, voiceName, voiceTone, autoRead, getCurrentSlideSpeechText, ttsEngine, speechSpeed, speechPitch]);

  const handleToggleTTS = () => {
    if (isPlaying) {
      ttsService.stop();
    } else {
      ttsService.speak({
        text: getCurrentSlideSpeechText(),
        engine: ttsEngine,
        voiceName,
        tone: voiceTone,
        speed: speechSpeed,
        pitch: speechPitch,
      });
    }
  };

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => setElapsedSeconds((seconds) => seconds + 1), 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  const handleSelectSession = (session: SessionData) => {
    ttsService.stop();
    setCurrentSession(session);
    setActiveSlideIdx(0);
    setLearnSubTab('teoria');
    setActiveTab('aprender');
    setElapsedSeconds(0);
    setTimerRunning(false);
  };

  const handleOpenSession = (sessionId: number) => {
    const session = allFlatSessions.find((item) => item.id === sessionId);
    if (session) handleSelectSession(session);
    setAppView('sessions');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (view: AppView) => {
    if (view === 'sessions') {
      handleOpenSession(currentSession.id);
      return;
    }
    ttsService.stop();
    setAppView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTestVoice = () => {
    ttsService.speak({
      text: 'Hola, soy tu voz guía. Vamos a aprender diseño gráfico y marca personal paso a paso.',
      engine: ttsEngine,
      voiceName,
      tone: voiceTone,
      speed: speechSpeed,
      pitch: speechPitch,
    });
  };

  const handleToggleChecklistItem = (itemId: string) => {
    setCompletedChecklist((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  };

  const handleValidateCheckpoint = (code: string) => {
    if (!validatedCheckpoints.includes(code)) {
      setValidatedCheckpoints((prev) => [...prev, code]);
    }
    if (!completedSessions.includes(currentSession.id)) {
      setCompletedSessions((prev) => [...prev, currentSession.id]);
    }
  };

  const handleQuizCompleted = (sessionId: number) => {
    if (!completedSessions.includes(sessionId)) {
      setCompletedSessions((prev) => [...prev, sessionId]);
    }
  };

  const handleSaveQuizResult = (sessionId: number, result: QuizResultRecord) => {
    setQuizResults((prev) => (prev[sessionId] ? prev : { ...prev, [sessionId]: result }));
    if (result.passed && !completedSessions.includes(sessionId)) {
      setCompletedSessions((prev) => [...prev, sessionId]);
    }
  };

  const handleSaveQuickCheck = (sessionId: number, optionIndex: number) => {
    setQuickChecks((prev) => ({ ...prev, [sessionId]: optionIndex }));
  };

  const handleCompleteExerciseBlock = (blockId: string) => {
    setCompletedExercises((prev) => (prev.includes(blockId) ? prev : [...prev, blockId]));
  };

  const progressInput = {
    completedSessions,
    completedChecklist,
    completedExercises,
    quizResults,
    quickChecks,
    bitacora,
    evidences,
    validatedCheckpoints,
  };

  // Mantener completedSessions sincronizado cuando el estudiante completa los 4 pilares de una sesión
  useEffect(() => {
    const newlyCompleted = allFlatSessions
      .filter((s) => {
        if (completedSessions.includes(s.id)) return false;
        const p = getSessionProgress(s, {
          completedSessions,
          completedChecklist,
          completedExercises,
          quizResults,
          quickChecks,
          bitacora,
          evidences,
          validatedCheckpoints,
        });
        return p.checklistDone >= p.checklistTotal && p.exercisesDone >= 3 && p.quizPassed && p.hasEvidence;
      })
      .map((s) => s.id);
    if (newlyCompleted.length > 0) {
      setCompletedSessions((prev) => Array.from(new Set([...prev, ...newlyCompleted])));
    }
  }, [completedSessions, completedChecklist, completedExercises, quizResults, quickChecks, bitacora, evidences, validatedCheckpoints]);

  const activeSessionProgress = getSessionProgress(currentSession, progressInput);
  const sessionExDoneCount = activeSessionProgress.exercisesDone;
  const sessionQuizPassed = activeSessionProgress.quizPassed;
  const sessionPlan = getSessionPlan(currentSession);
  const sessionChecklistDone = activeSessionProgress.checklistDone;
  const totalProgressPct = getCourseProgressPercent(allFlatSessions, progressInput);

  const badgeSummary = computeStudentBadges({
    chapters: curriculumData,
    completedSessions,
    completedChecklist,
    completedExercises,
    quizResults,
    evidences,
    validatedCheckpoints,
    bitacora,
  });

  const bitacoraCountBySession = allFlatSessions.reduce<Record<number, number>>((acc, session) => {
    acc[session.id] = bitacora.filter((entry) => entry.sessionId === session.id).length;
    return acc;
  }, {});

  const teacherFeedback = Object.values(teacherEvaluations)
    .filter((evaluation) => evaluation.feedback.trim())
    .sort((a, b) => (b.evaluatedAt || b.updatedAt).localeCompare(a.evaluatedAt || a.updatedAt))[0]?.feedback || '';

  const currentChapter = curriculumData.find((chapter) =>
    chapter.sessions.some((session) => session.id === currentSession.id)
  );
  const activePhaseIdx = Math.max(
    0,
    TABS.findIndex((tab) => tab.id === activeTab)
  );
  const clockText = `${String(Math.floor(elapsedSeconds / 60)).padStart(2, '0')}:${String(elapsedSeconds % 60).padStart(2, '0')}`;

  const openDossier = (view: 'dossier' | 'logros' = 'dossier') => {
    setDossierInitialView(view);
    setIsDossierModalOpen(true);
  };

  const fontSizeStyle = fontSizeLevel === 2
    ? 'text-[17px]'
    : fontSizeLevel === 1
    ? 'text-[15.5px]'
    : fontSizeLevel === -1
    ? 'text-[13px]'
    : 'text-[14px]';

  const bitacoraAvailability = 'disponible en cualquier dispositivo con tu cuenta';
  const bitacoraSync =
    syncStatus === 'saving' || syncStatus === 'loading'
      ? { label: 'Guardando en la nube…', tone: 'busy' as const }
      : syncStatus === 'error'
      ? { label: 'Error al guardar en la nube (respaldo local activo)', tone: 'error' as const }
      : { label: 'Guardado en la nube', tone: 'ok' as const };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-700 flex flex-col items-center justify-center p-6 font-sans">
        <div className="bg-white border-2 border-sky-200 rounded-2xl px-6 py-5 shadow-sm flex items-center gap-3 text-sm font-semibold">
          <Loader2 className="w-5 h-5 text-sky-600 animate-spin shrink-0" />
          <span>Preparando tu cuaderno…</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <LoginScreen
        onGoogleSignIn={handleGoogleSignIn}
        authLoading={authLoading}
        authError={syncNotice}
        onClearError={() => setSyncNotice(null)}
        ttsEngine={ttsEngine}
        voiceTone={voiceTone}
        speechSpeed={speechSpeed}
        speechPitch={speechPitch}
        voiceName={voiceName}
      />
    );
  }

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans ${fontSizeStyle}`}>
      <AppHeader
        appView={appView}
        onNavigate={handleNavigate}
        onOpenSession={handleOpenSession}
        currentSessionId={currentSession.id}
        completedCount={allFlatSessions.filter((session) => completedSessions.includes(session.id)).length}
        totalSessions={allFlatSessions.length}
        unlockedBadges={badgeSummary.unlockedCount}
        totalBadges={badgeSummary.badges.length}
        isPlaying={isPlaying}
        onToggleTTS={handleToggleTTS}
        user={user}
        isTeacher={isTeacher}
        authLoading={authLoading}
        syncStatus={syncStatus}
        onSignIn={handleGoogleSignIn}
        onSignOut={handleSignOut}
        onOpenHelp={() => setIsHelpOpen(true)}
      />

      {syncNotice && (
        <div className="no-print bg-rose-50 dark:bg-rose-950/40 border-b border-rose-200 dark:border-rose-900 flex-none" role="alert">
          <div className="w-full px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-2 text-[11px] text-rose-900 dark:text-rose-200">
            <div className="flex items-center gap-1.5 min-w-0">
              <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
              <span className="break-words">{syncNotice}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {syncStatus === 'error' && user && (
                <button
                  type="button"
                  onClick={() => void handleForceSave().catch(() => {})}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200 font-bold hover:bg-rose-100 cursor-pointer"
                >
                  Reintentar
                </button>
              )}
              <button
                type="button"
                onClick={() => setSyncNotice(null)}
                aria-label="Cerrar aviso"
                className="min-h-[32px] text-rose-600 hover:text-rose-800 dark:text-rose-300 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <DuaToolbar
        fontSizeLevel={fontSizeLevel}
        setFontSizeLevel={setFontSizeLevel}
        themeMode={themeMode}
        setThemeMode={setThemeMode}
        relaxedSpacing={relaxedSpacing}
        setRelaxedSpacing={setRelaxedSpacing}
        isPlaying={isPlaying}
        onToggleTTS={handleToggleTTS}
        voiceName={voiceName}
        setVoiceName={setVoiceName}
        speechSpeed={speechSpeed}
        setSpeechSpeed={setSpeechSpeed}
        onTestVoice={handleTestVoice}
        onOpenAudioSettings={() => setIsAudioModalOpen(true)}
      />

      <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-6 pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-8">
        {appView === 'overview' && (
          <OverviewView
            chapters={curriculumData}
            sessions={allFlatSessions}
            currentSessionId={currentSession.id}
            completedSessions={completedSessions}
            completedChecklist={completedChecklist}
            completedExercises={completedExercises}
            quizResults={quizResults}
            quickChecks={quickChecks}
            bitacora={bitacora}
            evidences={evidences}
            validatedCheckpoints={validatedCheckpoints}
            teacherEvaluations={teacherEvaluations}
            totalProgressPct={totalProgressPct}
            rankTitle={badgeSummary.rankTitle}
            onOpenSession={handleOpenSession}
            onNavigateProgress={() => handleNavigate('progress')}
          />
        )}

        {appView === 'sessions' && (
          <div className="space-y-6 scroll-mt-4">
            <nav
              aria-label="Ruta de navegación"
              className="no-print flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400"
            >
              <button
                type="button"
                onClick={() => handleNavigate('overview')}
                className="inline-flex items-center gap-1 font-bold text-sky-700 dark:text-sky-300 hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                Mapa de 8 Sesiones
              </button>
              <ChevronRight className="w-3 h-3" aria-hidden="true" />
              <span>{currentChapter?.title || 'Capítulo'}</span>
              <ChevronRight className="w-3 h-3" aria-hidden="true" />
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                Sesión {currentSession.id} de {allFlatSessions.length}
              </span>
            </nav>

            <MissionRibbon
              sessions={allFlatSessions}
              activeSessionId={currentSession.id}
              completedSessions={completedSessions}
              completedChecklist={completedChecklist}
              completedExercises={completedExercises}
              quizResults={quizResults}
              quickChecks={quickChecks}
              bitacora={bitacora}
              evidences={evidences}
              onSelect={handleOpenSession}
            />

            <section className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 dua-surface p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-widest text-sky-700 dark:text-sky-300">
                  {currentChapter?.title || 'Capítulo'} · {sessionPlan.totalMinutes} min
                </span>
                {currentSession.checkpoint && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 px-2.5 py-1 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Incluye {currentSession.checkpoint.code}
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                  {currentSession.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  <strong className="font-bold">Propósito:</strong> {currentSession.subtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={handleToggleTTS}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-200 text-xs font-bold"
                  >
                    {isPlaying ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    {isPlaying ? 'Detener lectura' : 'Escuchar'}
                  </button>
                  <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-mono tabular-nums text-sm font-bold text-slate-800 dark:text-slate-100">
                    <Clock3 className="w-4 h-4 text-sky-600" aria-hidden="true" />
                    {clockText}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTimerRunning((running) => !running)}
                    aria-label={timerRunning ? 'Pausar temporizador' : 'Iniciar temporizador'}
                    className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                  >
                    {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setElapsedSeconds(0);
                      setTimerRunning(false);
                    }}
                    aria-label="Reiniciar temporizador"
                    className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setIsPlanModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold"
                  >
                    <Clock3 className="w-4 h-4" aria-hidden="true" />
                    Ver plan 70m
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('bitacora')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100"
                  >
                    <NotebookPen className="w-4 h-4 text-sky-600" aria-hidden="true" />
                    Bitácora ({bitacora.length})
                  </button>
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 dua-surface p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    Paso {activePhaseIdx + 1} de {TABS.length} · {sessionPlan.phases[activePhaseIdx]?.minutes || 0} min
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Ahora:{' '}
                    <span className="font-bold text-sky-700 dark:text-sky-300">
                      {STEP_LABELS[activePhaseIdx]}
                    </span>
                  </p>
                </div>
                <span className="text-[11px] font-bold tabular-nums text-sky-700 dark:text-sky-300">
                  Avance Sesión {currentSession.id}: {activeSessionProgress.percent}% · {sessionChecklistDone}/{currentSession.checklist.length} fases · {sessionExDoneCount}/3 ejerc. · {activeSessionProgress.bitacoraCount} bitácora
                </span>
              </div>

              <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    activeSessionProgress.isCompleted || activeSessionProgress.percent === 100
                      ? 'bg-emerald-500'
                      : 'bg-sky-600'
                  }`}
                  style={{
                    width: `${activeSessionProgress.percent}%`,
                  }}
                />
              </div>

              <div
                className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:grid sm:grid-cols-5 sm:overflow-visible"
                role="tablist"
                aria-label="Pasos de la sesión"
              >
                {TABS.map((tab, index) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  const phaseItem = currentSession.checklist[index];
                  const isDone = phaseItem ? completedChecklist.includes(phaseItem.id) : false;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setActiveTab(tab.id);
                        if (tab.id === 'aprender') setLearnSubTab('teoria');
                      }}
                      className={`min-w-[150px] min-h-[76px] p-3 rounded-2xl border-2 text-left flex flex-col justify-between gap-1 cursor-pointer transition-colors ${
                        isActive
                          ? 'border-sky-600 bg-sky-600 text-white shadow-md shadow-sky-600/20'
                          : isDone
                          ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/60 dark:bg-emerald-950/30 text-slate-900 dark:text-white'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white hover:border-sky-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wide ${
                            isActive ? 'text-sky-100' : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          Paso {index + 1}
                        </span>
                        {isDone ? (
                          <CheckCircle2
                            className={`w-4 h-4 ${isActive ? 'text-white' : 'text-emerald-600'}`}
                            aria-hidden="true"
                          />
                        ) : (
                          <span
                            className={`text-[10px] font-mono tabular-nums ${
                              isActive ? 'text-sky-100' : 'text-slate-400'
                            }`}
                          >
                            {sessionPlan.phases[index]?.minutes || 0}m
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-bold leading-tight flex items-center gap-1.5">
                        <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        {tab.label}
                      </span>
                      <span
                        className={`text-[10px] leading-tight ${
                          isActive ? 'text-sky-100' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {STEP_LABELS[index]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {activeTab === 'aprender' && (
              <div className="flex gap-1.5 flex-none" role="tablist" aria-label="Dentro de Aprender">
                {[
                  { id: 'teoria' as const, label: 'Teoría', icon: BookOpen },
                  { id: 'ejercicios' as const, label: `Ejercicios (${sessionExDoneCount}/3)`, icon: Puzzle },
                ].map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={learnSubTab === id}
                    onClick={() => setLearnSubTab(id)}
                    className={`min-h-[40px] px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition ${
                      learnSubTab === id
                        ? 'bg-sky-100 dark:bg-sky-950/50 text-sky-800 dark:text-sky-200 border-sky-300 dark:border-sky-800'
                        : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </div>
            )}

            <section className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 dua-surface overflow-hidden">
              <div className="p-3 sm:p-5">
                {activeTab === 'aprender' &&
                  (learnSubTab === 'teoria' ? (
                    <TheoryTab
                      session={currentSession}
                      activeSlideIdx={activeSlideIdx}
                      setActiveSlideIdx={setActiveSlideIdx}
                      onPlayCurrentSlide={handleToggleTTS}
                      isPlaying={isPlaying}
                      savedQuickCheck={quickChecks[currentSession.id]}
                      onSaveQuickCheck={handleSaveQuickCheck}
                      onQuizCompleted={handleQuizCompleted}
                      onGoToExercises={() => setLearnSubTab('ejercicios')}
                      onGoToQuiz={() => setActiveTab('quiz')}
                    />
                  ) : (
                    <ExercisesTab
                      session={currentSession}
                      completedExercises={completedExercises}
                      onCompleteExerciseBlock={handleCompleteExerciseBlock}
                      onGoToQuiz={() => setActiveTab('quiz')}
                    />
                  ))}

                {activeTab === 'guia' && (
                  <VisualGuideTab
                    session={currentSession}
                    onOpenDossier={() => openDossier('dossier')}
                  />
                )}

                {activeTab === 'laboratorio' && (
                  <SimulatorTab
                    session={currentSession}
                    onOpenDossierModal={() => openDossier('dossier')}
                  />
                )}

                {activeTab === 'quiz' && (
                  <QuizTab
                    session={currentSession}
                    studentName={studentName}
                    brandName={brandName}
                    savedResult={quizResults[currentSession.id]}
                    onSaveQuizResult={handleSaveQuizResult}
                  />
                )}

                {activeTab === 'bitacora' && (
                  <BitacoraTab
                    session={currentSession}
                    sessions={allFlatSessions}
                    entries={bitacora}
                    onChangeEntries={setBitacora}
                    availabilityLabel={bitacoraAvailability}
                    syncLabel={bitacoraSync.label}
                    syncTone={bitacoraSync.tone}
                    onSaveNow={handleForceSave}
                  />
                )}
              </div>
            </section>

            <div className="no-print sticky bottom-[calc(5.25rem+env(safe-area-inset-bottom))] lg:bottom-4 z-20 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur shadow-xl px-4 sm:px-6 py-3 sm:py-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={activePhaseIdx === 0}
                onClick={() => {
                  const previous = TABS[activePhaseIdx - 1];
                  if (previous) {
                    setActiveTab(previous.id);
                    if (previous.id === 'aprender') setLearnSubTab('teoria');
                  }
                }}
                className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 disabled:opacity-40"
              >
                Paso anterior
              </button>

              <span className="text-xs font-bold tabular-nums text-slate-600 dark:text-slate-300">
                Sesión {currentSession.id}/{allFlatSessions.length} · Paso {activePhaseIdx + 1}/{TABS.length}
              </span>

              <button
                type="button"
                onClick={() => {
                  if (activePhaseIdx < TABS.length - 1) {
                    const next = TABS[activePhaseIdx + 1];
                    setActiveTab(next.id);
                    if (next.id === 'aprender') setLearnSubTab('teoria');
                  } else {
                    const nextSession = allFlatSessions.find(
                      (item) => item.id === currentSession.id + 1
                    );
                    if (nextSession) handleOpenSession(nextSession.id);
                    else openDossier('logros');
                  }
                }}
                className="min-h-[40px] px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold"
              >
                {activePhaseIdx < TABS.length - 1
                  ? `Siguiente: ${TABS[activePhaseIdx + 1].label}`
                  : currentSession.id < allFlatSessions.length
                  ? `Continuar a Sesión ${currentSession.id + 1}`
                  : 'Ver mis logros'}
              </button>
            </div>
          </div>
        )}

        {appView === 'progress' && (
          <ProgressView
            chapters={curriculumData}
            completedSessions={completedSessions}
            completedChecklist={completedChecklist}
            completedExercises={completedExercises}
            quizResults={quizResults}
            quickChecks={quickChecks}
            bitacora={bitacora}
            evidences={evidences}
            bitacoraCountBySession={bitacoraCountBySession}
            validatedCheckpoints={validatedCheckpoints}
            teacherEvaluations={teacherEvaluations}
            badges={badgeSummary.badges}
            unlockedCount={badgeSummary.unlockedCount}
            rankTitle={badgeSummary.rankTitle}
            s8Status={badgeSummary.s8Status}
            totalProgressPct={totalProgressPct}
            studentName={studentName}
            setStudentName={setStudentName}
            brandName={brandName}
            setBrandName={setBrandName}
            teacherFeedback={teacherFeedback}
            onOpenSession={handleOpenSession}
            onOpenDossier={() => openDossier('dossier')}
            onExportJson={handleExportAllDataJson}
          />
        )}

        {appView === 'teacher' && isTeacher && (
          <TeacherTrackingModal
            embedded
            isOpen
            onClose={() => handleNavigate('overview')}
            sessions={allFlatSessions}
            evaluations={teacherEvaluations}
            onChangeEvaluations={setTeacherEvaluations}
            studentName={studentName}
            completedChecklist={completedChecklist}
            quizResults={quizResults}
            bitacora={bitacora}
            availabilityLabel={bitacoraAvailability}
            isAuthorizedTeacher={isTeacher}
            teacherEmail={user?.email}
            currentUserUid={user?.uid}
            onSyncOwnValidatedCheckpoints={setValidatedCheckpoints}
          />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 sm:px-6 lg:px-8 py-4 text-xs text-slate-500 dark:text-slate-400">
        <div className="w-full flex flex-wrap items-center justify-between gap-2">
          <span>
            Colegio Bilingüe Ekirayá · Tecnología e Innovación · CV-1.1 Diseño Gráfico & Marca Personal
          </span>
          <span>Ayudas DUA · Lectura en voz latina · Tu trabajo queda guardado</span>
        </div>
      </footer>

      <AppBottomNav
        activeView={appView}
        onNavigate={handleNavigate}
        onHelp={() => setIsHelpOpen(true)}
        showTeacher={isTeacher}
      />

      <AudioSettingsModal
        isOpen={isAudioModalOpen}
        onClose={() => setIsAudioModalOpen(false)}
        engine={ttsEngine}
        setEngine={setTtsEngine}
        tone={voiceTone}
        setTone={setVoiceTone}
        speed={speechSpeed}
        setSpeed={setSpeechSpeed}
        pitch={speechPitch}
        setPitch={setSpeechPitch}
        voiceName={voiceName}
        setVoiceName={setVoiceName}
        autoRead={autoRead}
        setAutoRead={setAutoRead}
      />

      <PlanModal
        isOpen={isPlanModalOpen}
        onClose={() => setIsPlanModalOpen(false)}
        session={currentSession}
        completedChecklist={completedChecklist}
        onToggleChecklistItem={handleToggleChecklistItem}
        isCheckpointValidated={Boolean(
          currentSession.checkpoint && validatedCheckpoints.includes(currentSession.checkpoint.code)
        )}
        onOpenCheckpointModal={() => setIsPinModalOpen(true)}
        onGoToLab={() => setActiveTab('laboratorio')}
      />

      <HelpDialog
        open={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        tts={{ engine: ttsEngine, voiceName, tone: voiceTone, speed: speechSpeed, pitch: speechPitch }}
      />

      {currentSession.checkpoint && (
        <TeacherPinModal
          isOpen={isPinModalOpen}
          onClose={() => setIsPinModalOpen(false)}
          checkpointCode={currentSession.checkpoint.code}
          checkpointTitle={currentSession.checkpoint.title}
          onValidate={handleValidateCheckpoint}
          isValidated={validatedCheckpoints.includes(currentSession.checkpoint.code)}
        />
      )}

      <DossierModal
        isOpen={isDossierModalOpen}
        onClose={() => setIsDossierModalOpen(false)}
        chapters={curriculumData}
        completedSessions={completedSessions}
        completedChecklist={completedChecklist}
        completedExercises={completedExercises}
        quizResults={quizResults}
        evidences={evidences}
        bitacora={bitacora}
        validatedCheckpoints={validatedCheckpoints}
        studentName={studentName}
        setStudentName={setStudentName}
        brandName={brandName}
        setBrandName={setBrandName}
        initialView={dossierInitialView}
        onExportJson={handleExportAllDataJson}
      />
    </div>
  );
}
