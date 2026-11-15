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
      {/* Banner info */}
      <div className="bg-gradient-to-r from-[#f5f2ff] to-[#fdf4f2] border border-purple-100 rounded-2xl p-3.5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 text-xs text-slate-700 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-[#9381ff] text-white rounded-xl shadow-2xs shrink-0">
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
              className="px-3.5 py-1.5 bg-gradient-to-r from-[#f4978e] to-[#f7b2a9] hover:opacity-90 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition active:scale-95"
            >
              <span>Abrir {ext.label}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          ))}

          {session.id === 8 && onOpenDossier && (
            <button
              type="button"
              onClick={onOpenDossier}
              className="px-3.5 py-1.5 bg-[#9381ff] hover:bg-[#7f6df2] text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition active:scale-95"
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
                  : 'bg-white/90 border-purple-100 hover:border-purple-200'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-800 px-2.5 py-0.5 rounded-full border border-purple-200">
                    {step.tool}
                  </span>
                  {step.shortcut && (
                    <span className="text-[10px] bg-rose-50 text-rose-800 font-mono font-bold px-2 py-0.5 rounded-md border border-rose-200 flex items-center gap-1">
                      <Command className="w-3 h-3 text-[#f4978e]" />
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

              <div className="space-y-2 pt-2 border-t border-purple-100/70">
                {step.tip && (
                  <div className="flex items-start gap-1.5 text-[11px] text-slate-500">
                    <Sparkles className="w-3.5 h-3.5 text-[#9381ff] shrink-0 mt-0.5" />
                    <span className="italic">{step.tip}</span>
                  </div>
                )}

                {stepExt && (
                  <a
                    href={stepExt.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-1.5 px-3 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 border border-purple-200 bg-purple-50/60 hover:bg-purple-100/70 text-purple-900 transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#9381ff]" />
                    <span>{stepExt.label}</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => toggleStep(idx)}
                  className={`w-full py-1.5 px-3 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 border transition ${
                    isDone
                      ? 'bg-emerald-100/80 text-emerald-900 border-emerald-300'
                      : 'bg-slate-50 hover:bg-purple-50 text-slate-600 border-slate-200'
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
