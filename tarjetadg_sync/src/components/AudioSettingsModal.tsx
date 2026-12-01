import React, { useState, useEffect } from 'react';
import { 
  X, 
  Sparkles, 
  Zap, 
  Sliders, 
  Volume2, 
  Play, 
  Check, 
  Gauge, 
  Info,
  Mic,
  Smile
} from 'lucide-react';
import { TTSEngine, VoiceTone } from '../types';
import { ttsService } from '../utils/ttsService';

interface AudioSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  engine: TTSEngine;
  setEngine: (eng: TTSEngine) => void;
  tone: VoiceTone;
  setTone: (t: VoiceTone) => void;
  speed: number;
  setSpeed: (s: number) => void;
  pitch: number;
  setPitch: (p: number) => void;
  voiceName: string;
  setVoiceName: (v: string) => void;
  autoRead: boolean;
  setAutoRead: (a: boolean) => void;
}

export const AudioSettingsModal: React.FC<AudioSettingsModalProps> = ({
  isOpen,
  onClose,
  engine,
  setEngine,
  tone,
  setTone,
  speed,
  setSpeed,
  pitch,
  setPitch,
  voiceName,
  setVoiceName,
  autoRead,
  setAutoRead,
}) => {
  const [browserVoices, setBrowserVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isTesting, setIsTesting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const voices = ttsService.getAvailableLatinVoices();
      setBrowserVoices(voices);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleTestVoice = async () => {
    setIsTesting(true);
    const sampleText = tone === 'enthusiastic'
      ? '¡Hola! Bienvenidos al Cuaderno Virtual de Tecnología e Innovación del Colegio Ekirayá.'
      : tone === 'calm'
      ? 'Respira profundo. En esta ficha analizaremos con calma las capas y la resolución espacial.'
      : 'Hola. Soy tu guía de voz pedagógica para el diseño gráfico y la construcción de tu marca personal.';

    await ttsService.speak({
      text: sampleText,
      engine,
      voiceName,
      tone,
      speed,
      pitch,
      onEnd: () => setIsTesting(false),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs transition-opacity"
      role="dialog"
      aria-modal="true"
      aria-labelledby="audio-settings-title"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* MODAL HEADER */}
        <div className="px-5 py-4 border-b border-sky-100 flex items-center justify-between bg-gradient-to-r from-[#0c4a6e] via-[#0369a1] to-[#0284c7] text-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/15 rounded-xl text-amber-200 border border-white/10">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 id="audio-settings-title" className="font-bold text-sm tracking-wide">Configuración de Voz Latina & Latencia</h3>
              <p className="text-[11px] text-sky-100/90">Ajuste de tono natural, velocidad y motor de síntesis pedagógica</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar configuración de voz"
            className="min-h-[40px] min-w-[40px] p-1.5 hover:bg-white/10 rounded-lg text-sky-100 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* MODAL BODY */}
        <div className="p-5 overflow-y-auto space-y-5 text-xs text-slate-700">
          
          {/* 1. SELECCIÓN DE MOTOR DE SÍNTESIS */}
          <div className="space-y-2">
            <label className="font-bold text-blue-950 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-amber-600" /> Motor de Síntesis de Voz
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              
              {/* Opción A: Gemini AI Flash-Lite */}
              <button
                type="button"
                onClick={() => setEngine('gemini')}
                className={`p-3 rounded-xl border text-left flex flex-col justify-between gap-2 transition ${
                  engine === 'gemini'
                    ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20 text-indigo-950 shadow-xs'
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100/80 text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-indigo-900">
                    <Sparkles className="w-4 h-4 text-indigo-600" />
                    <span>IA Neuronal HD</span>
                  </div>
                  {engine === 'gemini' && <Check className="w-4 h-4 text-indigo-600" />}
                </div>
                <p className="text-[11px] text-slate-600 leading-tight">
                  Gemini Flash-Lite TTS: máxima naturalidad humana, entonación cálida y timbre de estudio a 24kHz.
                </p>
                <span className="text-[9px] bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded font-mono font-semibold self-start">
                  Caché Instantánea &lt;10ms
                </span>
              </button>

              {/* Opción B: Web Speech Instantánea */}
              <button
                type="button"
                onClick={() => setEngine('browser')}
                className={`p-3 rounded-xl border text-left flex flex-col justify-between gap-2 transition ${
                  engine === 'browser'
                    ? 'border-amber-600 bg-amber-50/70 ring-2 ring-amber-500/20 text-amber-950 shadow-xs'
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100/80 text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-amber-900">
                    <Zap className="w-4 h-4 text-amber-600" />
                    <span>Instantánea 0ms</span>
                  </div>
                  {engine === 'browser' && <Check className="w-4 h-4 text-amber-600" />}
                </div>
                <p className="text-[11px] text-slate-600 leading-tight">
                  Web Speech API Latina: latencia cero, sintetiza directo en el navegador sin depender de la red.
                </p>
                <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-mono font-semibold self-start">
                  0ms Latencia Absoluta
                </span>
              </button>

            </div>
          </div>

          {/* 2. TONO Y ESTILO EMOCIONAL PEDAGÓGICO */}
          <div className="space-y-2">
            <label className="font-bold text-blue-950 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <Smile className="w-3.5 h-3.5 text-amber-600" /> Tono de la Voz Latina
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setTone('warm_educator')}
                className={`p-2.5 rounded-lg border text-center transition ${
                  tone === 'warm_educator'
                    ? 'border-blue-700 bg-blue-50 text-blue-950 font-bold shadow-2xs'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <span className="block text-sm mb-0.5">👩‍🏫</span>
                <span className="text-[11px] font-semibold block">Cálida & Pedagógica</span>
                <span className="text-[9px] text-slate-500 block">Enfoque Montessori</span>
              </button>

              <button
                type="button"
                onClick={() => setTone('enthusiastic')}
                className={`p-2.5 rounded-lg border text-center transition ${
                  tone === 'enthusiastic'
                    ? 'border-blue-700 bg-blue-50 text-blue-950 font-bold shadow-2xs'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <span className="block text-sm mb-0.5">🌟</span>
                <span className="text-[11px] font-semibold block">Entusiasta & Dinámica</span>
                <span className="text-[9px] text-slate-500 block">Mayor energía juvenil</span>
              </button>

              <button
                type="button"
                onClick={() => setTone('calm')}
                className={`p-2.5 rounded-lg border text-center transition ${
                  tone === 'calm'
                    ? 'border-blue-700 bg-blue-50 text-blue-950 font-bold shadow-2xs'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <span className="block text-sm mb-0.5">🧘</span>
                <span className="text-[11px] font-semibold block">Pausada & Serena</span>
                <span className="text-[9px] text-slate-500 block">Para autochequeo</span>
              </button>
            </div>
          </div>

          {/* 3. SELECCIÓN DE VOZ ESPECÍFICA */}
          <div className="space-y-1.5">
            <label className="font-bold text-blue-950 uppercase tracking-wider text-[11px] flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Mic className="w-3.5 h-3.5 text-amber-600" /> Perfil de Voz Latina
              </span>
              <span className="text-[10px] text-slate-500 font-normal">
                {engine === 'gemini' ? 'Voces Neuronales Google' : `${browserVoices.length} voces latinas detectadas`}
              </span>
            </label>

            {engine === 'gemini' ? (
              <select
                value={voiceName}
                onChange={(e) => setVoiceName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-800 font-medium focus:ring-1 focus:ring-blue-600 focus:outline-none"
              >
                <option value="Kore">Kore (Voz pedagógica femenina - Cálida, clara y natural)</option>
                <option value="Zephyr">Zephyr (Voz juvenil equilibrada - Excelente ritmo didáctico)</option>
                <option value="Puck">Puck (Voz masculina juvenil - Dinámica y amena)</option>
                <option value="Fenrir">Fenrir (Voz profunda institucional - Con autoridad académica)</option>
              </select>
            ) : (
              <select
                value={voiceName}
                onChange={(e) => setVoiceName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-800 font-medium focus:ring-1 focus:ring-blue-600 focus:outline-none"
              >
                <option value="">Selección inteligente automática (Mejor acento latino disponible)</option>
                {browserVoices.map((v, i) => (
                  <option key={i} value={v.name}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* 4. CONTROLES FINOS: VELOCIDAD Y PITCH (TONALIDAD) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            
            {/* Velocidad */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold text-slate-700">Velocidad:</span>
                <span className="font-mono text-blue-900 font-bold text-xs">{speed.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="0.75"
                max="1.35"
                step="0.05"
                value={speed}
                onChange={(e) => setSpeed(parseFloat(e.target.value))}
                className="w-full accent-blue-900 cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-slate-400">
                <span>0.75x (Lenta)</span>
                <span>1.0x</span>
                <span>1.35x (Rápida)</span>
              </div>
            </div>

            {/* Tono / Pitch */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold text-slate-700">Tono (Timbre Natural):</span>
                <span className="font-mono text-blue-900 font-bold text-xs">{pitch.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.9"
                max="1.25"
                step="0.05"
                value={pitch}
                onChange={(e) => setPitch(parseFloat(e.target.value))}
                className="w-full accent-amber-600 cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-slate-400">
                <span>Grave (0.9)</span>
                <span>Neutro (1.0)</span>
                <span>Brillante (1.25)</span>
              </div>
            </div>

          </div>

          {/* 5. OPCIONES DE ACCESIBILIDAD */}
          <div className="pt-2 border-t border-slate-100">
            <label className="flex items-center gap-2 cursor-pointer bg-slate-50 p-2.5 rounded-xl border border-slate-200 hover:bg-sky-50/50 transition">
              <input
                type="checkbox"
                checked={autoRead}
                onChange={(e) => setAutoRead(e.target.checked)}
                className="w-4 h-4 rounded accent-[#0284c7] text-white"
              />
              <div className="text-left">
                <span className="font-bold text-slate-800 block text-[11px]">Lectura automática al cambiar de ficha</span>
                <span className="text-[10px] text-slate-500 block">Facilita la autonomía a estudiantes que aprenden mejor por canal auditivo.</span>
              </div>
            </label>
          </div>

        </div>

        {/* MODAL FOOTER */}
        <div className="px-4 sm:px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={handleTestVoice}
            disabled={isTesting}
            className="px-3.5 py-2 bg-white hover:bg-sky-50 text-slate-700 font-bold rounded-xl border border-slate-300 shadow-2xs flex items-center gap-1.5 transition active:scale-95"
          >
            {isTesting ? (
              <div className="w-3.5 h-3.5 border-2 border-[#0ea5e9] border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <Play className="w-3.5 h-3.5 text-[#0ea5e9] fill-current" />
            )}
            <span>Probar Voz Latina</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-gradient-to-r from-[#0ea5e9] to-[#7dd3fc] hover:opacity-90 text-white font-bold rounded-xl shadow-xs transition active:scale-95"
          >
            Guardar y Aplicar
          </button>
        </div>

      </div>
    </div>
  );
};
