import React, { useState } from 'react';
import {
  Accessibility,
  ChevronDown,
  ChevronUp,
  Eye,
  Moon,
  SlidersHorizontal,
  Square,
  Sun,
  Volume2,
} from 'lucide-react';
import type { ThemeMode } from '../appView';

interface DuaToolbarProps {
  fontSizeLevel: number;
  setFontSizeLevel: (level: number) => void;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  relaxedSpacing: boolean;
  setRelaxedSpacing: (value: boolean) => void;
  isPlaying: boolean;
  onToggleTTS: () => void;
  voiceName: string;
  setVoiceName: (voice: string) => void;
  speechSpeed: number;
  setSpeechSpeed: (speed: number) => void;
  onTestVoice: () => void;
  onOpenAudioSettings: () => void;
}

const FONT_SIZES = [
  { id: -1, label: 'A-' },
  { id: 0, label: 'A' },
  { id: 1, label: 'A+' },
  { id: 2, label: 'A++' },
];

const THEMES: Array<{ id: ThemeMode; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'light', label: 'Claro', icon: Sun },
  { id: 'dark', label: 'Oscuro', icon: Moon },
  { id: 'high-contrast', label: 'Contraste', icon: Eye },
];

const VOICES = [
  { id: 'Kore', label: 'Kore · voz pedagógica ( recomendada )' },
  { id: 'Zephyr', label: 'Zephyr · ritmo didáctico' },
  { id: 'Puck', label: 'Puck · voz juvenil' },
  { id: 'Fenrir', label: 'Fenrir · voz institucional' },
  { id: '', label: 'Voz latina automática del navegador' },
];

const segmentClass = (active: boolean) =>
  `px-2 py-1 rounded-md font-semibold cursor-pointer transition-colors ${
    active
      ? 'bg-sky-600 text-white'
      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
  }`;

export const DuaToolbar: React.FC<DuaToolbarProps> = ({
  fontSizeLevel,
  setFontSizeLevel,
  themeMode,
  setThemeMode,
  relaxedSpacing,
  setRelaxedSpacing,
  isPlaying,
  onToggleTTS,
  voiceName,
  setVoiceName,
  speechSpeed,
  setSpeechSpeed,
  onTestVoice,
  onOpenAudioSettings,
}) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="no-print border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/90 px-4 sm:px-6 lg:px-8 py-2">
      <div className="w-full flex items-center justify-between gap-3 text-xs flex-wrap">
        <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200 shrink-0">
          <Accessibility className="w-4 h-4 text-sky-600" aria-hidden="true" />
          <span>DUA</span>
          <span className="hidden md:inline text-slate-400 font-normal">· ayudas para leer y escuchar</span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <span className="hidden sm:inline text-slate-500 dark:text-slate-400 mr-0.5">Texto</span>
          <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-0.5">
            {FONT_SIZES.map((size) => (
              <button
                key={size.id}
                type="button"
                onClick={() => setFontSizeLevel(size.id)}
                aria-pressed={fontSizeLevel === size.id}
                className={segmentClass(fontSizeLevel === size.id)}
              >
                {size.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <span className="hidden md:inline text-slate-500 dark:text-slate-400 mr-0.5">Tema</span>
          <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-0.5">
            {THEMES.map((theme) => {
              const Icon = theme.icon;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setThemeMode(theme.id)}
                  aria-pressed={themeMode === theme.id}
                  title={theme.label}
                  className={`${segmentClass(themeMode === theme.id)} flex items-center gap-1`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden lg:inline">{theme.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {isPlaying && (
          <button
            type="button"
            onClick={onToggleTTS}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-rose-600 text-white font-semibold cursor-pointer shrink-0"
          >
            <Square className="w-3.5 h-3.5" aria-hidden="true" />
            Detener voz
          </button>
        )}

        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-200 font-semibold cursor-pointer shrink-0"
        >
          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Voz latina y lectura</span>
          <span className="sm:hidden">Voz</span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {expanded && (
        <div className="mt-2.5 pt-2.5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-end gap-3 text-xs">
          <label className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={relaxedSpacing}
              onChange={(event) => setRelaxedSpacing(event.target.checked)}
              className="w-4 h-4 accent-sky-600"
            />
            Más espacio entre líneas
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-semibold text-slate-600 dark:text-slate-300">Voz</span>
            <select
              value={voiceName}
              onChange={(event) => setVoiceName(event.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100 max-w-[230px]"
            >
              {VOICES.map((voice) => (
                <option key={voice.id} value={voice.id}>
                  {voice.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-semibold text-slate-600 dark:text-slate-300">Velocidad</span>
            <select
              value={speechSpeed}
              onChange={(event) => setSpeechSpeed(Number(event.target.value))}
              className="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100"
            >
              {[0.85, 1, 1.15, 1.3].map((rate) => (
                <option key={rate} value={rate}>
                  {rate === 1 ? 'Normal' : `${rate}×`}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={onTestVoice}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            Probar voz latina
          </button>

          <button
            type="button"
            onClick={onOpenAudioSettings}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            Más opciones
          </button>
        </div>
      )}
    </div>
  );
};
