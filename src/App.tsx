import React, { useState, useEffect, useCallback } from 'react';
import {
  BookOpen,
  Compass,
  FlaskConical,
  ClipboardCheck,
  NotebookPen,
  Menu,
  X,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Clock3,
  Puzzle,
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
import { Header, type SyncStatus } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { LoginScreen } from './components/LoginScreen';
import { TheoryTab } from './components/TheoryTab';
import { ExercisesTab } from './components/ExercisesTab';
import { VisualGuideTab } from './components/VisualGuideTab';
import { SimulatorTab } from './components/SimulatorTab';
import { QuizTab } from './components/QuizTab';
import { BitacoraTab } from './components/BitacoraTab';
import { MobileNav, type StudentTab } from './components/MobileNav';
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

const readJson = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

export default function App() {
  const [currentSession, setCurrentSession] = useState<SessionData>(curriculumData[0].sessions[0]);
  const [activeTab, setActiveTab] = useState<StudentTab>('aprender');
  const [learnSubTab, setLearnSubTab] = useState<'teoria' | 'ejercicios'>('teoria');
  const [activeSlideIdx, setActiveSlideIdx] = useState<number>(0);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  const [fontSizeLevel, setFontSizeLevel] = useState<number>(() =>
    Number(localStorage.getItem('ekiraya_font_size') || 0)
  );
  const [highContrast, setHighContrast] = useState<boolean>(
    () => localStorage.getItem('ekiraya_high_contrast') === 'true'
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
  const [guestMode, setGuestMode] = useState<boolean>(
    () => localStorage.getItem('ekiraya_guest_mode') === 'true'
  );
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local');
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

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
  const [isTeacherTrackingOpen, setIsTeacherTrackingOpen] = useState(false);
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
    localStorage.setItem('ekiraya_high_contrast', String(highContrast));
    document.body.classList.toggle('high-contrast', highContrast);
    return () => document.body.classList.remove('high-contrast');
  }, [highContrast]);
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
  useEffect(() => localStorage.setItem('ekiraya_evidences', JSON.stringify(evidences)), [evidences]);
  useEffect(() => localStorage.setItem('ekiraya_validated_checkpoints', JSON.stringify(validatedCheckpoints)), [validatedCheckpoints]);
  useEffect(() => localStorage.setItem('ekiraya_bitacora', JSON.stringify(bitacora)), [bitacora]);
  useEffect(
    () => localStorage.setItem('ekiraya_teacher_evaluations', JSON.stringify(teacherEvaluations)),
    [teacherEvaluations]
  );

  useEffect(() => {
    getRedirectResult(auth).catch((err: unknown) => {
      const code = (err as { code?: string })?.code || '';
      if (code) setSyncNotice(`No se pudo completar el inicio de sesión (${code}). Intenta nuevamente.`);
    });

    return onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        setGuestMode(false);
        localStorage.removeItem('ekiraya_guest_mode');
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
    quizResults, evidences, validatedCheckpoints, bitacora, teacherEvaluations,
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
      async (exists, cloudData) => {
        if (!exists) {
          const initial = { ...latestPayloadRef.current };
          if ((!initial.studentName || initial.studentName === 'Estudiante Ekirayá') && user.displayName) {
            initial.studentName = user.displayName;
            setStudentName(user.displayName);
          }
          const clean = sanitizeNotebookPayload(initial);
          lastCloudJsonRef.current = JSON.stringify(clean);
          try {
            setSyncStatus('saving');
            await createStudentNotebook(user.uid, clean);
            hasCloudDocRef.current = true;
            setSyncStatus('synced');
          } catch (err) {
            setSyncStatus('error');
            const msg = err instanceof Error ? err.message : '';
            if (msg.includes('Quota exceeded')) {
              setSyncNotice('Se alcanzó el límite diario gratuito de la nube. Tu avance sigue guardado en este equipo.');
            } else {
              setSyncNotice('No se pudo inicializar el respaldo en la nube. Tu avance sigue guardado en este equipo.');
            }
          }
          return;
        }

        if (cloudData) {
          const clean = sanitizeNotebookPayload(cloudData);
          const cleanJson = JSON.stringify(clean);
          hasCloudDocRef.current = true;
          lastCloudJsonRef.current = cleanJson;

          setStudentName(clean.studentName);
          setBrandName(clean.brandName);
          setCompletedSessions(clean.completedSessions);
          setCompletedChecklist(clean.completedChecklist);
          setCompletedExercises(clean.completedExercises || []);
          setQuizResults(clean.quizResults || {});
          setEvidences(clean.evidences);
          setValidatedCheckpoints(clean.validatedCheckpoints);
          setBitacora(clean.bitacora);
          setTeacherEvaluations(mergeTeacherEvaluations(allFlatSessions, clean.teacherEvaluations || {}));
          setFontSizeLevel(clean.preferences.fontSizeLevel);
          setTtsEngine(clean.preferences.ttsEngine);
          setVoiceTone(clean.preferences.voiceTone);
          setSpeechSpeed(clean.preferences.speechSpeed);
          setSpeechPitch(clean.preferences.speechPitch);
          setVoiceName(clean.preferences.voiceName);
          setAutoRead(clean.preferences.autoRead);
          setSyncStatus('synced');
        }
      },
      (error) => {
        setSyncStatus('error');
        const msg = error instanceof Error ? error.message : '';
        if (msg.includes('Quota exceeded')) {
          setSyncNotice('Se alcanzó el límite diario gratuito de lecturas en la nube. Se reanudará mañana.');
        } else {
          setSyncNotice('Hubo un problema al sincronizar. Tus cambios siguen seguros en este equipo.');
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
      } catch (err) {
        setSyncStatus('error');
        const msg = err instanceof Error ? err.message : '';
        if (msg.includes('Quota exceeded')) {
          setSyncNotice('Se alcanzó la cuota diaria gratuita de la nube. Tu avance local permanece guardado.');
        }
      }
    }, 450);

    return () => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    };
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

  const handleGuestAccess = () => {
    setGuestMode(true);
    localStorage.setItem('ekiraya_guest_mode', 'true');
    setSyncNotice(null);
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
    setGuestMode(false);
    setStudentName('Estudiante Ekirayá');
    setBrandName('Mi Marca Personal 2025');
    setCompletedSessions([]);
    setCompletedChecklist([]);
    setCompletedExercises([]);
    setQuizResults({});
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

  const handleSelectSession = (session: SessionData) => {
    ttsService.stop();
    setCurrentSession(session);
    setActiveSlideIdx(0);
    setLearnSubTab('teoria');
    setIsMobileSidebarOpen(false);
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

  const handleCompleteExerciseBlock = (blockId: string) => {
    setCompletedExercises((prev) => (prev.includes(blockId) ? prev : [...prev, blockId]));
  };

  const sessionExDoneCount = ['flip', 'match', 'sort'].filter((k) =>
    completedExercises.includes(`s${currentSession.id}_${k}`)
  ).length;
  const sessionQuizPassed = Boolean(quizResults[currentSession.id]?.passed);
  const sessionPlan = getSessionPlan(currentSession);
  const sessionChecklistDone = currentSession.checklist.filter((item) =>
    completedChecklist.includes(item.id)
  ).length;
  const totalProgressPct = allFlatSessions.length
    ? Math.round((allFlatSessions.filter((s) => completedSessions.includes(s.id)).length / allFlatSessions.length) * 100)
    : 0;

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

  const bitacoraAvailability = user
    ? 'disponible en cualquier dispositivo con tu cuenta'
    : 'guardada en este dispositivo; inicia sesión para sincronizar';
  const bitacoraSync = !user
    ? { label: 'Guardado en este equipo', tone: 'ok' as const }
    : syncStatus === 'saving' || syncStatus === 'loading'
    ? { label: 'Guardando en la nube…', tone: 'busy' as const }
    : syncStatus === 'error'
    ? { label: 'Guardado en este equipo; se sincronizará al volver la conexión', tone: 'error' as const }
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

  if (!user && !guestMode) {
    return (
      <LoginScreen
        onGoogleSignIn={handleGoogleSignIn}
        onGuestAccess={handleGuestAccess}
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
    <div className={`min-h-screen bg-slate-50 text-slate-700 flex flex-col font-sans ${fontSizeStyle}`}>
      <Header
        fontSizeLevel={fontSizeLevel}
        setFontSizeLevel={setFontSizeLevel}
        isPlaying={isPlaying}
        isLoading={isLoading}
        onToggleTTS={handleToggleTTS}
        openAudioSettings={() => setIsAudioModalOpen(true)}
        engine={ttsEngine}
        completedSessionsCount={allFlatSessions.filter((s) => completedSessions.includes(s.id)).length}
        totalSessionsCount={allFlatSessions.length}
        highContrast={highContrast}
        setHighContrast={setHighContrast}
        user={user}
        authLoading={authLoading}
        syncStatus={syncStatus}
        onSignIn={handleGoogleSignIn}
        onSignOut={handleSignOut}
        onOpenHelp={() => setIsHelpOpen(true)}
      />

      {syncNotice && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-1.5 flex-none">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 text-[11px] text-amber-900">
            <div className="flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>{syncNotice}</span>
            </div>
            <button onClick={() => setSyncNotice(null)} aria-label="Cerrar aviso" className="text-amber-600 hover:text-amber-800">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto w-full p-2.5 sm:p-4 pb-24 lg:pb-4 flex-1 grid grid-cols-1 lg:grid-cols-4 gap-3 lg:h-[calc(100vh-76px)] lg:min-h-0 lg:overflow-hidden">
        <div className="hidden lg:block lg:col-span-1 h-full min-h-0 overflow-hidden">
          <Sidebar
            chapters={curriculumData}
            currentSessionId={currentSession.id}
            onSelectSession={handleSelectSession}
            completedSessions={completedSessions}
            validatedCheckpoints={validatedCheckpoints}
            unlockedBadgesCount={badgeSummary.unlockedCount}
            totalBadgesCount={badgeSummary.badges.length}
            onOpenLogros={() => openDossier('logros')}
            onOpenBitacora={() => setActiveTab('bitacora')}
            onOpenTeacherTracking={() => setIsTeacherTrackingOpen(true)}
          />
        </div>

        <section className="lg:col-span-3 flex flex-col gap-3 min-h-0">
          <div className="bg-white border-2 border-sky-200 rounded-2xl px-3.5 py-2.5 flex-none shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-black uppercase tracking-wider text-sky-700">
                    Sesión {currentSession.id} de {allFlatSessions.length} · {sessionPlan.totalMinutes} min
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200 tabular-nums">
                    {sessionChecklistDone}/{currentSession.checklist.length} fases
                  </span>
                </div>
                <h2 className="text-sm sm:text-base font-black text-slate-900 truncate mt-0.5">
                  {currentSession.title}
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsPlanModalOpen(true)}
                  className="min-h-[40px] px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Clock3 className="w-4 h-4" aria-hidden="true" />
                  Ver plan 70m
                </button>
                <button
                  type="button"
                  onClick={() => setIsMobileSidebarOpen(true)}
                  className="lg:hidden min-h-[40px] px-3 rounded-xl border border-sky-200 bg-sky-50 text-sky-800 text-xs font-bold flex items-center gap-1.5"
                >
                  <Menu className="w-4 h-4" aria-hidden="true" />
                  Cambiar sesión
                </button>
                <button
                  type="button"
                  onClick={() => openDossier('logros')}
                  className="hidden sm:flex min-h-[40px] px-3 rounded-xl border border-sky-200 bg-white text-slate-800 text-xs font-bold items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                  {totalProgressPct}% del curso
                </button>
              </div>
            </div>
          </div>

          <div className="hidden lg:flex gap-1.5 overflow-x-auto no-scrollbar flex-none">
            {TABS.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              const isPassed = id === 'quiz' && sessionQuizPassed;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition whitespace-nowrap ${
                    isActive
                      ? 'bg-sky-600 text-white shadow-sm'
                      : isPassed
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-sky-50'
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  <span>{label}</span>
                  {id === 'aprender' && <span className="opacity-75 tabular-nums">{sessionExDoneCount}/3</span>}
                  {id === 'quiz' && sessionQuizPassed && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
                  {id === 'bitacora' && <span className="opacity-75 tabular-nums">{bitacora.length}</span>}
                </button>
              );
            })}
          </div>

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
                      ? 'bg-sky-100 text-sky-800 border-sky-300'
                      : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
          )}

          <div className="bg-white border-2 border-sky-200 rounded-2xl flex-1 min-h-0 overflow-hidden flex flex-col shadow-sm">
            <div className="p-3 sm:p-5 flex-1 lg:overflow-y-auto">
              {activeTab === 'aprender' &&
                (learnSubTab === 'teoria' ? (
                  <TheoryTab
                    session={currentSession}
                    activeSlideIdx={activeSlideIdx}
                    setActiveSlideIdx={setActiveSlideIdx}
                    onPlayCurrentSlide={handleToggleTTS}
                    isPlaying={isPlaying}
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
                />
              )}
            </div>
          </div>
        </section>
      </main>

      <MobileNav activeTab={activeTab} onNavigate={setActiveTab} onHelp={() => setIsHelpOpen(true)} />

      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm flex lg:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        >
          <div
            className="bg-white w-[88%] max-w-sm h-full p-4 flex flex-col shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-3 pb-2 border-b border-sky-200">
              <span className="font-bold text-xs uppercase text-slate-800">Elige tu sesión</span>
              <button
                type="button"
                onClick={() => setIsMobileSidebarOpen(false)}
                aria-label="Cerrar menú"
                className="min-h-[40px] min-w-[40px] rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto">
              <Sidebar
                chapters={curriculumData}
                currentSessionId={currentSession.id}
                onSelectSession={handleSelectSession}
                completedSessions={completedSessions}
                validatedCheckpoints={validatedCheckpoints}
                unlockedBadgesCount={badgeSummary.unlockedCount}
                totalBadgesCount={badgeSummary.badges.length}
                onOpenLogros={() => {
                  setIsMobileSidebarOpen(false);
                  openDossier('logros');
                }}
                onOpenBitacora={() => {
                  setIsMobileSidebarOpen(false);
                  setActiveTab('bitacora');
                }}
                onOpenTeacherTracking={() => {
                  setIsMobileSidebarOpen(false);
                  setIsTeacherTrackingOpen(true);
                }}
              />
            </div>
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(false)}
              className="mt-3 min-h-[44px] rounded-xl bg-sky-600 text-white text-sm font-bold"
            >
              Volver al cuaderno
            </button>
          </div>
        </div>
      )}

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

      <TeacherTrackingModal
        isOpen={isTeacherTrackingOpen}
        onClose={() => setIsTeacherTrackingOpen(false)}
        sessions={allFlatSessions}
        evaluations={teacherEvaluations}
        onChangeEvaluations={setTeacherEvaluations}
        studentName={studentName}
        completedChecklist={completedChecklist}
        quizResults={quizResults}
        bitacora={bitacora}
        availabilityLabel={bitacoraAvailability}
      />
    </div>
  );
}
