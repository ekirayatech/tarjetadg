import React, { useState } from 'react';
import { 
  Laptop, 
  Command, 
  ArrowUpRight,
  Sparkles,
  CheckCircle2,
  ExternalLink,
  FileText
} from 'lucide-react';
import { SessionData } from '../types';
import { SESSION_EXTERNAL_TOOLS, resolveStepExternalUrl } from '../utils/externalTools';
import { ActivityInstructions } from './ActivityInstructions';

interface VisualGuideTabProps {
  session: SessionData;
  onOpenDossier?: () => void;
}

export const VisualGuideTab: React.FC<VisualGuideTabProps> = ({ session, onOpenDossier }) => {
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  const externalTools = SESSION_EXTERNAL_TOOLS[session.id] || [];

  const toggleStep = (idx: number) => {
    const key = `${session.id}_${idx}`;
    setCheckedSteps(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-4">
      <ActivityInstructions activityId="visual" session={session} compact />

      {/* Banner info */}
      <div className="bg-gradient-to-r from-[#f0f9ff] to-[#f8fafc] border border-sky-100 rounded-2xl p-3.5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 text-xs text-slate-700 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-[#0284c7] text-white rounded-xl shadow-2xs shrink-0">
            <Laptop className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold block text-slate-800">
              Actividades en Herramientas Externas: {session.tool}
            </span>
            <span className="text-[11px] text-slate-500">
              Se abren en una pestaña independiente del navegador para no cerrar ni alterar tu progreso en este cuaderno.
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          {externalTools.map((ext) => (
            <a
              key={ext.id}
              href={ext.url}
              target="_blank"
              rel="noopener noreferrer"
              title={ext.description}
              className="px-3.5 py-1.5 bg-gradient-to-r from-[#0ea5e9] to-[#7dd3fc] hover:opacity-90 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition active:scale-95"
            >
              <span>Abrir {ext.label}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          ))}

          {session.id === 8 && onOpenDossier && (
            <button
              type="button"
              onClick={onOpenDossier}
              className="px-3.5 py-1.5 bg-[#0284c7] hover:bg-[#0369a1] text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition active:scale-95"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Abrir Dossier A4</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid of Steps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {session.visualSteps.map((step, idx) => {
          const isDone = Boolean(checkedSteps[`${session.id}_${idx}`]);
          const stepExt = resolveStepExternalUrl(step.tool);

          return (
            <div
              key={idx}
              className={`border rounded-2xl p-4 shadow-xs flex flex-col justify-between space-y-3 transition ${
                isDone
                  ? 'bg-emerald-50/50 border-emerald-200'
                  : 'bg-white/90 border-sky-100 hover:border-sky-200'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-sky-50 text-sky-800 px-2.5 py-0.5 rounded-full border border-sky-200">
                    {step.tool}
                  </span>
                  {step.shortcut && (
                    <span className="text-[10px] bg-sky-50 text-sky-800 font-mono font-bold px-2 py-0.5 rounded-md border border-sky-200 flex items-center gap-1">
                      <Command className="w-3 h-3 text-[#0ea5e9]" />
                      {step.shortcut}
                    </span>
                  )}
                </div>

                <h4 className="font-bold text-xs sm:text-sm text-slate-800">
                  {step.title}
                </h4>

                <p className="text-xs text-slate-600 leading-relaxed font-sans">
                  {step.desc}
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-sky-100/70">
                {step.tip && (
                  <div className="flex items-start gap-1.5 text-[11px] text-slate-500">
                    <Sparkles className="w-3.5 h-3.5 text-[#0284c7] shrink-0 mt-0.5" />
                    <span className="italic">{step.tip}</span>
                  </div>
                )}

                {stepExt && (
                  <a
                    href={stepExt.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-1.5 px-3 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 border border-sky-200 bg-sky-50/60 hover:bg-sky-100/70 text-sky-900 transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#0284c7]" />
                    <span>{stepExt.label}</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => toggleStep(idx)}
                  className={`w-full py-1.5 px-3 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 border transition ${
                    isDone
                      ? 'bg-emerald-100/80 text-emerald-900 border-emerald-300'
                      : 'bg-slate-50 hover:bg-sky-50 text-slate-600 border-slate-200'
                  }`}
                >
                  <CheckCircle2 className={`w-3.5 h-3.5 ${isDone ? 'text-emerald-600' : 'text-slate-400'}`} />
                  <span>{isDone ? 'Paso completado' : 'Marcar paso como completado'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
