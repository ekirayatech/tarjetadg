import React from 'react';
import { CircleHelp, FlaskConical, BookOpen, ClipboardCheck, NotebookPen, Compass } from 'lucide-react';

export type StudentTab = 'aprender' | 'guia' | 'laboratorio' | 'quiz' | 'bitacora';

interface MobileNavProps {
  activeTab: StudentTab;
  onNavigate: (tab: StudentTab) => void;
  onHelp: () => void;
}

const ITEMS: Array<{ id: StudentTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'aprender', label: 'Aprender', icon: BookOpen },
  { id: 'guia', label: 'Guía', icon: Compass },
  { id: 'laboratorio', label: 'Laboratorio', icon: FlaskConical },
  { id: 'quiz', label: 'Quiz', icon: ClipboardCheck },
  { id: 'bitacora', label: 'Bitácora', icon: NotebookPen },
];

export const MobileNav: React.FC<MobileNavProps> = ({ activeTab, onNavigate, onHelp }) => (
  <nav
    className="no-print lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-sky-200 bg-white/95 backdrop-blur px-1.5 pt-1.5 pb-[calc(0.4rem+env(safe-area-inset-bottom))]"
    aria-label="Navegación principal"
  >
    <div className="flex items-stretch justify-around gap-0.5">
      {ITEMS.map(({ id, label, icon: Icon }) => {
        const isActive = id === activeTab;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onNavigate(id)}
            aria-current={isActive ? 'page' : undefined}
            className={`flex-1 min-h-[56px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-semibold transition-colors ${
              isActive
                ? 'bg-sky-100 text-sky-800'
                : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            <Icon className="w-5 h-5" aria-hidden="true" />
            <span>{label}</span>
          </button>
        );
      })}
      <button
        type="button"
        onClick={onHelp}
        aria-label="Abrir ayuda"
        className="min-h-[56px] w-11 flex flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-semibold text-slate-500 hover:bg-slate-100"
      >
        <CircleHelp className="w-5 h-5" aria-hidden="true" />
        <span>Ayuda</span>
      </button>
    </div>
  </nav>
);
