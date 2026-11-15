import React, { useState, useEffect, useCallback } from 'react';
import { 
  ArrowUpRight, 
  BookOpen, 
  Images, 
  ListTodo, 
  FlaskConical, 
  Menu, 
  X, 
  ExternalLink,
  ChevronRight,
  Sparkles,
  Volume2,
  Cloud,
  LogIn,
  AlertCircle,
  Puzzle,
  ClipboardCheck,
  CheckCircle2,
  FileText,
  Focus,
  Minimize2
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signInWithRedirect, signOut, type User } from 'firebase/auth';
import { auth, googleProvider } from './firebase';
import {
  subscribeToStudentNotebook,
  createStudentNotebook,
  updateStudentNotebook,
  sanitizeNotebookPayload,
  type NotebookPayload,
} from './services/notebookSyncService';
import { curriculumData, allFlatSessions } from './data/curriculumData';
import { sessionSupplements } from './data/elearningContent';
import { QuizResultRecord, SessionData, TTSEngine, VoiceTone } from './types';
import { ttsService } from './utils/ttsService';
import { SESSION_EXTERNAL_TOOLS } from './utils/externalTools';
import { computeStudentBadges } from './utils/badges';
import { Header, type SyncStatus } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { TheoryTab } from './components/TheoryTab';
import { ExercisesTab } from './components/ExercisesTab';
import { VisualGuideTab } from './components/VisualGuideTab';
import { PracticeTab } from './components/PracticeTab';
import { SimulatorTab } from './components/SimulatorTab';
import { QuizTab } from './components/QuizTab';
import { AudioSettingsModal } from './components/AudioSettingsModal';
import { TeacherPinModal } from './components/TeacherPinModal';
import { DossierModal } from './components/DossierModal';

export default function App() {
  // Session State
  const [currentSession, setCurrentSession] = useState<SessionData>(curriculumData[0].sessions[0]);
  const [activeTab, setActiveTab] = useState<'theory' | 'exercises' | 'visual' | 'practice' | 'simulator' | 'quiz'>('theory');
  const [activeSlideIdx, setActiveSlideIdx] = useState<number>(0);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // Accessibility & Size State
  const [fontSizeLevel, setFontSizeLevel] = useState<number>(() => {
    return Number(localStorage.getItem('ekiraya_font_size') || 0);
  });
  const [highContrast, setHighContrast] = useState<boolean>(false);

  // Audio / TTS State
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [ttsEngine, setTtsEngine] = useState<TTSEngine>(() => {
    return (localStorage.getItem('ekiraya_tts_engine') as TTSEngine) || 'gemini';
  });
  const [voiceTone, setVoiceTone] = useState<VoiceTone>(() => {
    return (localStorage.getItem('ekiraya_voice_tone') as VoiceTone) || 'warm_educator';
  });
  const [speechSpeed, setSpeechSpeed] = useState<number>(() => {
    return Number(localStorage.getItem('ekiraya_speech_speed') || 1.0);
  });
  const [speechPitch, setSpeechPitch] = useState<number>(() => {
    return Number(localStorage.getItem('ekiraya_speech_pitch') || 1.05);
  });
  const [voiceName, setVoiceName] = useState<string>(() => {
    return localStorage.getItem('ekiraya_voice_name') || 'Kore';
  });
  const [autoRead, setAutoRead] = useState<boolean>(() => {
    return localStorage.getItem('ekiraya_auto_read') === 'true';
  });

  // Cloud Auth & Sync State
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local');
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState<boolean>(false);

  const hasCloudDocRef = React.useRef<boolean>(false);
  const lastCloudJsonRef = React.useRef<string>('');
  const syncTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // Educational Progress State
  const [studentName, setStudentName] = useState<string>(() => {
    return localStorage.getItem('ekiraya_student_name') || 'Estudiante Ekirayá';
  });

  const [brandName, setBrandName] = useState<string>(() => {
    return localStorage.getItem('ekiraya_brand_name') || 'Mi Marca Personal 2025';
  });

  const [completedSessions, setCompletedSessions] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('ekiraya_completed_sessions') || '[]');
    } catch {
      return [];
    }
  });

  const [completedChecklist, setCompletedChecklist] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('ekiraya_completed_checklist') || '[]');
    } catch {
      return [];
    }
  });

  const [completedExercises, setCompletedExercises] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('ekiraya_completed_exercises') || '[]');
    } catch {
      return [];
    }
  });

  const [quizResults, setQuizResults] = useState<Record<number, QuizResultRecord>>(() => {
    try {
      return JSON.parse(localStorage.getItem('ekiraya_quiz_results') || '{}');
    } catch {
      return {};
    }
  });

  const [evidences, setEvidences] = useState<Record<number, string>>(() => {
    try {
      return JSON.parse(localStorage.getItem('ekiraya_evidences') || '{}');
    } catch {
      return {};
    }
  });

  const [validatedCheckpoints, setValidatedCheckpoints] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('ekiraya_validated_checkpoints') || '[]');
    } catch {
      return [];
    }
  });

  // Modals
  const [isAudioModalOpen, setIsAudioModalOpen] = useState(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [isDossierModalOpen, setIsDossierModalOpen] = useState(false);
  const [dossierInitialView, setDossierInitialView] = useState<'dossier' | 'logros'>('dossier');
  const [isFocusMode, setIsFocusMode] = useState(false);

  // Exit Focus Mode with Escape key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFocusMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Sync state with TTS service
  useEffect(() => {
    ttsService.registerStateListener((speaking, loading) => {
      setIsPlaying(speaking);
      setIsLoading(loading);
    });
  }, []);

  // Persist settings locally
  useEffect(() => {
    localStorage.setItem('ekiraya_font_size', String(fontSizeLevel));
  }, [fontSizeLevel]);

  useEffect(() => {
    localStorage.setItem('ekiraya_tts_engine', ttsEngine);
  }, [ttsEngine]);

  useEffect(() => {
    localStorage.setItem('ekiraya_voice_tone', voiceTone);
  }, [voiceTone]);

  useEffect(() => {
    localStorage.setItem('ekiraya_speech_speed', String(speechSpeed));
  }, [speechSpeed]);

  useEffect(() => {
    localStorage.setItem('ekiraya_speech_pitch', String(speechPitch));
  }, [speechPitch]);

  useEffect(() => {
    localStorage.setItem('ekiraya_voice_name', voiceName);
  }, [voiceName]);

  useEffect(() => {
    localStorage.setItem('ekiraya_auto_read', String(autoRead));
  }, [autoRead]);

  useEffect(() => {
    localStorage.setItem('ekiraya_student_name', studentName);
  }, [studentName]);

  useEffect(() => {
    localStorage.setItem('ekiraya_brand_name', brandName);
  }, [brandName]);

  useEffect(() => {
    localStorage.setItem('ekiraya_completed_sessions', JSON.stringify(completedSessions));
  }, [completedSessions]);

  useEffect(() => {
    localStorage.setItem('ekiraya_completed_checklist', JSON.stringify(completedChecklist));
  }, [completedChecklist]);

  useEffect(() => {
    localStorage.setItem('ekiraya_completed_exercises', JSON.stringify(completedExercises));
  }, [completedExercises]);

  useEffect(() => {
    localStorage.setItem('ekiraya_quiz_results', JSON.stringify(quizResults));
  }, [quizResults]);

  useEffect(() => {
    localStorage.setItem('ekiraya_evidences', JSON.stringify(evidences));
  }, [evidences]);

  useEffect(() => {
    localStorage.setItem('ekiraya_validated_checkpoints', JSON.stringify(validatedCheckpoints));
  }, [validatedCheckpoints]);

  // Listen for Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        hasCloudDocRef.current = false;
        lastCloudJsonRef.current = '';
        setSyncStatus('local');
      }
    });
    return () => unsubscribe();
  }, []);

  // Build current sanitized notebook payload
  const buildCurrentPayload = useCallback((): NotebookPayload => {
    return {
      studentName,
      brandName,
      completedSessions,
      completedChecklist,
      completedExercises,
      quizResults,
      evidences,
      validatedCheckpoints,
      preferences: {
        fontSizeLevel,
        ttsEngine,
        voiceTone,
        speechSpeed,
        speechPitch,
        voiceName,
        autoRead,
      },
    };
  }, [
    studentName,
    brandName,
    completedSessions,
    completedChecklist,
    completedExercises,
    quizResults,
    evidences,
    validatedCheckpoints,
    fontSizeLevel,
    ttsEngine,
    voiceTone,
    speechSpeed,
    speechPitch,
    voiceName,
    autoRead,
  ]);

  // Keep latest payload accessible for initial cloud doc creation without re-subscribing
  const latestPayloadRef = React.useRef<NotebookPayload>(buildCurrentPayload());
  useEffect(() => {
    latestPayloadRef.current = buildCurrentPayload();
  }, [buildCurrentPayload]);

  // Subscribe to Firestore notebook when signed in
  useEffect(() => {
    if (!authReady || !user) return;

    setSyncStatus('loading');
    setSyncNotice(null);

    const unsubscribe = subscribeToStudentNotebook(
      user.uid,
      async (exists, cloudData) => {
        if (!exists) {
          const initial = { ...latestPayloadRef.current };
          if (
            (!initial.studentName || initial.studentName === 'Estudiante Ekirayá') &&
            user.displayName
          ) {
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
              setSyncNotice('Se alcanzó el límite diario gratuito de la base de datos. Tu avance sigue guardado localmente.');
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
          setSyncNotice('Hubo un problema al sincronizar con la nube. Tus cambios siguen seguros localmente.');
        }
      }
    );

    return () => {
      unsubscribe();
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
      }
    };
  }, [authReady, user]);

  // Debounced auto-save to Firestore whenever progress or preferences change
  useEffect(() => {
    if (!user || !hasCloudDocRef.current) return;

    const clean = sanitizeNotebookPayload(buildCurrentPayload());
    const serialized = JSON.stringify(clean);
    if (serialized === lastCloudJsonRef.current) return;

    setSyncStatus('saving');
    if (syncTimerRef.current) {
      clearTimeout(syncTimerRef.current);
    }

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
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
      }
    };
  }, [user, buildCurrentPayload]);

  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    setSyncNotice(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      const code = err?.code || '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request' ||
        code === 'auth/operation-not-supported-in-this-environment' ||
        code === 'auth/unauthorized-domain'
      ) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr) {
          setSyncNotice('No se pudo abrir el inicio de sesión con Google. Permite las ventanas emergentes en tu navegador.');
        }
      } else {
        setSyncNotice(`No se pudo iniciar sesión con Google (${code || 'error'}). Inténtalo de nuevo.`);
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleExportAllDataJson = () => {
    const payload = buildCurrentPayload();
    const exportObject = {
      exportedAt: new Date().toISOString(),
      appInfo: {
        name: 'Cuaderno Virtual de Campo — Colegio Bilingüe Ekirayá',
        course: 'CV-1.1 Diseño Gráfico y Marca Personal',
        version: '1.1',
      },
      userUid: user?.uid || 'guest',
      userEmail: user?.email || 'guest',
      badgeSummary,
      data: payload,
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportObject, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `peticiones_datos_ekiraya_${studentName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleSignOut = async () => {
    if (syncTimerRef.current) {
      clearTimeout(syncTimerRef.current);
    }
    try {
      await signOut(auth);
      // Clear shared computer local progress so next student starts clean
      localStorage.removeItem('ekiraya_student_name');
      localStorage.removeItem('ekiraya_brand_name');
      localStorage.removeItem('ekiraya_completed_sessions');
      localStorage.removeItem('ekiraya_completed_checklist');
      localStorage.removeItem('ekiraya_completed_exercises');
      localStorage.removeItem('ekiraya_quiz_results');
      localStorage.removeItem('ekiraya_quickcheck_v1');
      localStorage.removeItem('ekiraya_evidences');
      localStorage.removeItem('ekiraya_validated_checkpoints');

      hasCloudDocRef.current = false;
      lastCloudJsonRef.current = '';
      setStudentName('Estudiante Ekirayá');
      setBrandName('Mi Marca Personal 2025');
      setCompletedSessions([]);
      setCompletedChecklist([]);
      setCompletedExercises([]);
      setQuizResults({});
      setEvidences({});
      setValidatedCheckpoints([]);
      setBannerDismissed(false);
      setSyncNotice(null);
      setSyncStatus('local');
    } catch {
      setSyncNotice('No se pudo cerrar sesión correctamente.');
    }
  };

  // Current Slide Text builder (supports 3 core slides + 4th enriched slide)
  const getCurrentSlideSpeechText = useCallback(() => {
    const supplement = sessionSupplements[currentSession.id];
    const allSlides = [
      ...currentSession.slides,
      ...(supplement?.extraSlide ? [supplement.extraSlide] : []),
    ];
    const slide = allSlides[activeSlideIdx] || allSlides[0];
    if (!slide) return '';
    const bulletsText = slide.bullets.join('. ');
    return `${slide.title}. ${slide.content}. Puntos clave: ${bulletsText}. ${slide.tipNote || ''}`;
  }, [currentSession, activeSlideIdx]);

  // Background audio pre-fetch when slide changes to ensure instant playback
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

  // Toggle TTS
  const handleToggleTTS = () => {
    if (isPlaying) {
      ttsService.stop();
    } else {
      const text = getCurrentSlideSpeechText();
      ttsService.speak({
        text,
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
    setIsMobileSidebarOpen(false);
  };

  const handleToggleChecklistItem = (itemId: string) => {
    setCompletedChecklist(prev => {
      if (prev.includes(itemId)) {
        return prev.filter(id => id !== itemId);
      } else {
        return [...prev, itemId];
      }
    });
  };

  const handleSaveEvidence = (text: string) => {
    setEvidences(prev => ({
      ...prev,
      [currentSession.id]: text,
    }));
  };

  const handleValidateCheckpoint = (code: string) => {
    if (!validatedCheckpoints.includes(code)) {
      setValidatedCheckpoints(prev => [...prev, code]);
    }
    if (!completedSessions.includes(currentSession.id)) {
      setCompletedSessions(prev => [...prev, currentSession.id]);
    }
  };

  const handleQuizCompleted = (sessionId: number) => {
    if (!completedSessions.includes(sessionId)) {
      setCompletedSessions(prev => [...prev, sessionId]);
    }
  };

  const handleCompleteExerciseBlock = (blockId: string) => {
    setCompletedExercises(prev => (prev.includes(blockId) ? prev : [...prev, blockId]));
  };

  const handleSaveQuizResult = (sessionId: number, result: QuizResultRecord) => {
    setQuizResults(prev => {
      if (prev[sessionId]) return prev;
      return {
        ...prev,
        [sessionId]: result,
      };
    });
    if (result.passed && !completedSessions.includes(sessionId)) {
      setCompletedSessions(prev => [...prev, sessionId]);
    }
  };

  // Current session mastery metrics (Authoring Tool progress bar)
  const sessionExDoneCount = ['flip', 'match', 'sort'].filter((k) =>
    completedExercises.includes(`s${currentSession.id}_${k}`)
  ).length;
  const sessionQuizPassed = Boolean(quizResults[currentSession.id]?.passed);
  const sessionChecklistDone = currentSession.checklist.filter((c) =>
    completedChecklist.includes(c.id)
  ).length;

  const badgeSummary = computeStudentBadges({
    chapters: curriculumData,
    completedSessions,
    completedChecklist,
    completedExercises,
    quizResults,
    evidences,
    validatedCheckpoints,
  });

  const openDossier = (view: 'dossier' | 'logros' = 'dossier') => {
    setDossierInitialView(view);
    setIsDossierModalOpen(true);
  };

  const toggleFocusMode = () => {
    setIsFocusMode((prev) => {
      const next = !prev;
      if (next) {
        setActiveTab('theory');
        setIsMobileSidebarOpen(false);
      }
      return next;
    });
  };

  // Font Size CSS mapping
  const fontSizeStyle = fontSizeLevel === 2
    ? 'text-[17px]'
    : fontSizeLevel === 1
    ? 'text-[15.5px]'
    : fontSizeLevel === -1
    ? 'text-[13px]'
    : 'text-[14px]';

  return (
    <div className={`min-h-screen lg:h-screen bg-[#faf7f5] text-slate-700 flex flex-col lg:overflow-hidden font-sans ${fontSizeStyle}`}>
      
      {/* 1. ENCABEZADO INSTITUCIONAL EKIRAYÁ (Oculto en Modo Concentración) */}
      {!isFocusMode && (
        <Header
          fontSizeLevel={fontSizeLevel}
          setFontSizeLevel={setFontSizeLevel}
          isPlaying={isPlaying}
          isLoading={isLoading}
          onToggleTTS={handleToggleTTS}
          openAudioSettings={() => setIsAudioModalOpen(true)}
          engine={ttsEngine}
          tone={voiceTone}
          speed={speechSpeed}
          completedSessionsCount={completedSessions.length}
          totalSessionsCount={allFlatSessions.length}
          highContrast={highContrast}
          setHighContrast={setHighContrast}
          user={user}
          authLoading={authLoading}
          syncStatus={syncStatus}
          onSignIn={handleGoogleSignIn}
          onSignOut={handleSignOut}
          onEnterFocusMode={toggleFocusMode}
        />
      )}

      {/* BANNER DE SINCRONIZACIÓN EN LA NUBE (Oculto en Modo Concentración) */}
      {!isFocusMode && authReady && !user && !bannerDismissed && (
        <div className="bg-gradient-to-r from-[#f3efff] via-[#fbf5f3] to-[#f3efff] border-b border-purple-200/70 px-4 py-2 flex-none">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-slate-700">
              <Cloud className="w-4 h-4 text-[#9381ff] shrink-0" />
              <span>
                <strong className="text-slate-800">¿Cambias de computador?</strong> Inicia sesión con tu cuenta de Google para guardar tu avance en la nube y retomarlo desde cualquier equipo.
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleGoogleSignIn}
                disabled={authLoading}
                className="px-3 py-1 bg-[#9381ff] hover:bg-[#7f6df2] text-white font-bold rounded-lg text-[11px] flex items-center gap-1.5 shadow-2xs transition active:scale-95"
              >
                <LogIn className="w-3 h-3" />
                <span>Entrar con Google</span>
              </button>
              <button
                onClick={() => setBannerDismissed(true)}
                title="Ocultar aviso"
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {!isFocusMode && syncNotice && (
        <div className="bg-rose-50 border-b border-rose-200 px-4 py-1.5 flex-none">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 text-[11px] text-rose-800">
            <div className="flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
              <span>{syncNotice}</span>
            </div>
            <button onClick={() => setSyncNotice(null)} className="text-rose-500 hover:text-rose-700">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* 2. CONTENEDOR PRINCIPAL */}
      <main
        className={
          isFocusMode
            ? 'max-w-4xl mx-auto p-3 sm:p-5 flex-1 flex flex-col w-full lg:min-h-0 lg:overflow-hidden'
            : 'max-w-7xl mx-auto p-2.5 sm:p-4 flex-1 grid grid-cols-1 lg:grid-cols-4 gap-3 sm:gap-3.5 w-full lg:min-h-0 lg:overflow-hidden'
        }
      >
        
        {/* MOBILE SIDEBAR TRIGGER */}
        {!isFocusMode && (
          <div className="lg:hidden flex items-center justify-between gap-2 bg-white p-2.5 rounded-2xl border border-purple-100 shadow-2xs">
            <button
              onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
              className="flex items-center gap-2 text-xs font-bold text-slate-800 min-w-0 flex-1 text-left"
            >
              <Menu className="w-4 h-4 text-[#e07a5f] shrink-0" />
              <span className="truncate">{currentSession.title}</span>
            </button>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => openDossier('logros')}
                className="text-[10px] bg-purple-50 text-[#6b5ce7] font-bold px-2 py-1 rounded-lg border border-purple-200 whitespace-nowrap"
              >
                🏅 {badgeSummary.unlockedCount}/{badgeSummary.badges.length}
              </button>
              <span className="text-[10px] bg-rose-50 text-rose-800 font-bold px-2 py-1 rounded-lg border border-rose-100 whitespace-nowrap tabular-nums">
                S{currentSession.id}/8
              </span>
            </div>
          </div>
        )}

        {/* BARRA LATERAL: NAVEGACIÓN ORGANIZADA (DESKTOP) */}
        {!isFocusMode && (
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
            />
          </div>
        )}

        {/* MOBILE DRAWER SIDEBAR */}
        {!isFocusMode && isMobileSidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs flex lg:hidden"
            onClick={() => setIsMobileSidebarOpen(false)}
          >
            <div
              className="bg-white w-[85%] max-w-sm h-full p-4 flex flex-col shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-3 pb-2 border-b border-purple-100">
                <span className="font-bold text-xs uppercase text-slate-800">Menú de 8 Capítulos</span>
                <button
                  onClick={() => setIsMobileSidebarOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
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
                />
              </div>
            </div>
          </div>
        )}

        {/* ÁREA PRINCIPAL DE APRENDIZAJE */}
        <section
          className={
            isFocusMode
              ? 'flex flex-col space-y-3 lg:min-h-0 lg:overflow-hidden lg:h-full flex-1'
              : 'lg:col-span-3 flex flex-col space-y-3 lg:min-h-0 lg:overflow-hidden lg:h-full'
          }
        >

          {/* BARRA DE PROGRESO GLOBAL DE LAS 8 SESIONES (Oculta en Modo Concentración) */}
          {!isFocusMode && (() => {
            const completedCount = allFlatSessions.filter((s) =>
              completedSessions.includes(s.id)
            ).length;
            const totalCount = allFlatSessions.length;
            const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

            return (
              <div className="bg-white/95 border border-purple-100/90 rounded-2xl px-4 py-2.5 flex-none shadow-2xs space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#9381ff]" />
                      Avance Total del Cuaderno
                    </span>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-purple-50 text-[#6b5ce7] border border-purple-200/80">
                      {completedCount} de {totalCount} sesiones completadas ({progressPct}%)
                    </span>
                  </div>

                  {/* Mini mapa interactivo S1..S8 */}
                  <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0 w-full sm:w-auto">
                    {allFlatSessions.map((s) => {
                      const isDone = completedSessions.includes(s.id);
                      const isCurrent = s.id === currentSession.id;

                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => handleSelectSession(s)}
                          title={`${s.title} (${isDone ? 'Completada' : isCurrent ? 'En curso' : 'Pendiente'})`}
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border transition active:scale-95 shrink-0 flex items-center gap-0.5 whitespace-nowrap tabular-nums ${
                            isCurrent
                              ? 'bg-[#f4978e] text-white border-[#f4978e] shadow-2xs'
                              : isDone
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                              : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-purple-50 hover:text-purple-800'
                          }`}
                        >
                          {isDone && !isCurrent && <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />}
                          <span>S{s.id}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Barra visual continua */}
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#9381ff] via-[#b8c0ff] to-[#f4978e] rounded-full transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            );
          })()}

          {/* BARRA TÉCNICA INSTITUCIONAL Y ACCESO A HERRAMIENTAS EXTERNAS (Oculta en Modo Concentración) */}
          {!isFocusMode && (
            <div id="tool-bar" className="bg-gradient-to-r from-[#6b7280] via-[#7d8294] to-[#9381ff] border border-purple-200/50 px-3.5 sm:px-4 py-2.5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-2.5 flex-none shadow-xs text-white">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 w-full md:w-auto">
              <div className="p-2 bg-white/15 rounded-xl text-amber-200 text-base shrink-0 shadow-inner">
                <ExternalLink className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-bold text-amber-200 uppercase tracking-wider block leading-tight">
                  Herramientas Externas (Pestaña Aparte):
                </span>
                <h3 className="font-black text-xs sm:text-sm text-white leading-snug sm:truncate">
                  {currentSession.tool}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap w-full md:w-auto md:justify-end">
              {(SESSION_EXTERNAL_TOOLS[currentSession.id] || []).map((ext) => (
                <a
                  key={ext.id}
                  href={ext.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={ext.description}
                  className="px-3 py-1.5 bg-[#f4a28c] hover:bg-[#ea917a] text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition active:scale-95 whitespace-nowrap shrink-0"
                >
                  <span>Abrir {ext.label}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              ))}

              {currentSession.id === 8 && (
                <>
                  <button
                    type="button"
                    onClick={() => openDossier('dossier')}
                    className="px-3 py-1.5 bg-white text-[#6b5ce7] hover:bg-purple-50 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition active:scale-95 whitespace-nowrap shrink-0"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Dossier A4</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openDossier('logros')}
                    className="px-3 py-1.5 bg-amber-300/95 hover:bg-amber-300 text-slate-900 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition active:scale-95 whitespace-nowrap shrink-0"
                  >
                    <span>🏅 Logros ({badgeSummary.unlockedCount}/{badgeSummary.badges.length})</span>
                  </button>
                </>
              )}
            </div>
          </div>
          )}

          {/* ENTORNOS DE APRENDIZAJE: PESTAÑAS DE AUTORÍA E-LEARNING */}
          <div className="bg-white/95 rounded-2xl border border-purple-100/80 overflow-hidden flex-1 flex flex-col lg:min-h-0 shadow-xs">
            
            {/* BARRA MINIMALISTA EN MODO CONCENTRACIÓN O PESTAÑAS COMPLETAS */}
            {isFocusMode ? (
              <div className="border-b border-purple-100/80 bg-[#faf6fc] px-3 sm:px-4 py-2.5 flex-none flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="p-1.5 rounded-lg bg-[#9381ff] text-white shrink-0">
                    <Focus className="w-3.5 h-3.5" />
                  </span>
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#9381ff] block">
                      Modo Concentración · Solo Teoría
                    </span>
                    <h3 className="text-xs font-bold text-slate-800 truncate">
                      {currentSession.title}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 justify-end">
                  <button
                    type="button"
                    onClick={handleToggleTTS}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition active:scale-95 whitespace-nowrap shrink-0 ${
                      isPlaying
                        ? 'bg-[#f4978e] text-white border-[#f4978e]'
                        : 'bg-white hover:bg-purple-50 text-slate-700 border-purple-200'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{isPlaying ? 'Pausar Audio' : 'Escuchar'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={toggleFocusMode}
                    className="px-3 py-1.5 bg-[#9381ff] hover:bg-[#7f6df2] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs transition active:scale-95 whitespace-nowrap shrink-0"
                  >
                    <Minimize2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Salir de Concentración (Esc)</span>
                    <span className="sm:hidden">Salir (Esc)</span>
                  </button>
                </div>
              </div>
            ) : (
            <div className="border-b border-purple-100/70 bg-[#faf6fc] p-2 flex-none space-y-1.5">
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                <button
                  onClick={() => setActiveTab('theory')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition active:scale-95 whitespace-nowrap shrink-0 ${
                    activeTab === 'theory'
                      ? 'bg-[#f4978e] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-rose-50/70'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>📚 Teoría · 7m</span>
                </button>

                <button
                  onClick={() => setActiveTab('exercises')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition active:scale-95 whitespace-nowrap shrink-0 ${
                    activeTab === 'exercises'
                      ? 'bg-[#9381ff] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-purple-50/70'
                  }`}
                >
                  <Puzzle className="w-3.5 h-3.5" />
                  <span>🧩 Ejercicios · 8m ({sessionExDoneCount}/3)</span>
                </button>

                <button
                  onClick={() => setActiveTab('visual')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition active:scale-95 whitespace-nowrap shrink-0 ${
                    activeTab === 'visual'
                      ? 'bg-[#f4978e] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-rose-50/70'
                  }`}
                >
                  <Images className="w-3.5 h-3.5" />
                  <span>🖼️ Guía Visual</span>
                </button>

                <button
                  onClick={() => setActiveTab('practice')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition active:scale-95 whitespace-nowrap shrink-0 ${
                    activeTab === 'practice'
                      ? 'bg-[#f4978e] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-rose-50/70'
                  }`}
                >
                  <ListTodo className="w-3.5 h-3.5" />
                  <span>🛠️ Plan 70m ({sessionChecklistDone}/{currentSession.checklist.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('simulator')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition active:scale-95 whitespace-nowrap shrink-0 ${
                    activeTab === 'simulator'
                      ? 'bg-[#f4978e] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-rose-50/70'
                  }`}
                >
                  <FlaskConical className="w-3.5 h-3.5" />
                  <span>🎛️ Simulador</span>
                </button>

                <button
                  onClick={() => setActiveTab('quiz')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition active:scale-95 whitespace-nowrap shrink-0 ${
                    activeTab === 'quiz'
                      ? 'bg-[#9381ff] text-white shadow-xs'
                      : sessionQuizPassed
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100/70'
                      : 'text-slate-600 hover:bg-purple-50/70'
                  }`}
                >
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  <span>📝 Quiz & PDF · {currentSession.id === 4 || currentSession.id === 7 ? '10m' : '15m'}</span>
                  {sessionQuizPassed && <CheckCircle2 className="w-3.5 h-3.5" />}
                </button>

                <button
                  type="button"
                  onClick={toggleFocusMode}
                  title="Activar Modo Concentración (solo teoría)"
                  className="ml-auto px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 bg-white hover:bg-purple-50 text-[#6b5ce7] border border-purple-200 transition active:scale-95 whitespace-nowrap shrink-0"
                >
                  <Focus className="w-3.5 h-3.5" />
                  <span>Concentración</span>
                </button>
              </div>
            </div>
            )}

            {/* CONTENIDO DE LA PESTAÑA CON SCROLL INTERNO EN ESCRITORIO */}
            <div className="p-3 sm:p-5 flex-1 lg:overflow-y-auto bg-white/90">
              {(isFocusMode || activeTab === 'theory') && (
                <TheoryTab
                  session={currentSession}
                  activeSlideIdx={activeSlideIdx}
                  setActiveSlideIdx={setActiveSlideIdx}
                  onPlayCurrentSlide={handleToggleTTS}
                  isPlaying={isPlaying}
                  onQuizCompleted={handleQuizCompleted}
                  onGoToExercises={() => {
                    setIsFocusMode(false);
                    setActiveTab('exercises');
                  }}
                  onGoToQuiz={() => {
                    setIsFocusMode(false);
                    setActiveTab('quiz');
                  }}
                />
              )}

              {!isFocusMode && activeTab === 'exercises' && (
                <ExercisesTab
                  session={currentSession}
                  completedExercises={completedExercises}
                  onCompleteExerciseBlock={handleCompleteExerciseBlock}
                  onGoToQuiz={() => setActiveTab('quiz')}
                />
              )}

              {!isFocusMode && activeTab === 'visual' && (
                <VisualGuideTab
                  session={currentSession}
                  onOpenDossier={() => setIsDossierModalOpen(true)}
                />
              )}

              {!isFocusMode && activeTab === 'practice' && (
                <PracticeTab
                  session={currentSession}
                  completedChecklist={completedChecklist}
                  onToggleChecklistItem={handleToggleChecklistItem}
                  evidence={evidences[currentSession.id] || ''}
                  onSaveEvidence={handleSaveEvidence}
                  isCheckpointValidated={
                    Boolean(currentSession.checkpoint && validatedCheckpoints.includes(currentSession.checkpoint.code))
                  }
                  onOpenCheckpointModal={() => setIsPinModalOpen(true)}
                />
              )}

              {!isFocusMode && activeTab === 'simulator' && (
                <SimulatorTab
                  session={currentSession}
                  onOpenDossierModal={() => setIsDossierModalOpen(true)}
                />
              )}

              {!isFocusMode && activeTab === 'quiz' && (
                <QuizTab
                  session={currentSession}
                  studentName={studentName}
                  brandName={brandName}
                  savedResult={quizResults[currentSession.id]}
                  onSaveQuizResult={handleSaveQuizResult}
                />
              )}
            </div>

          </div>
        </section>

      </main>

      {/* MODALES */}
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
