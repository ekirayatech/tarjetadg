import React from 'react';
import { CircleHelp, Home, Map, ShieldCheck, Trophy } from 'lucide-react';
import type { AppView } from '../appView';

interface AppBottomNavProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onHelp: () => void;
  showTeacher: boolean;
}

export const AppBottomNav: React.FC<AppBottomNavProps> = ({
  activeView,
  onNavigate,
  onHelp,
  showTeacher,
}) => {
  const items: Array<{
    id: AppView;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'overview', label: 'Inicio', icon: Home },
    { id: 'sessions', label: 'Sesión', icon: Map },
    { id: 'progress', label: 'Logros', icon: Trophy },
    ...(showTeacher ? [{ id: 'teacher' as const, label: 'Docente', icon: ShieldCheck }] : []),
  ];

  return (
    <nav
      className="no-print lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur px-2 pt-1.5 pb-[calc(0.4rem+env(safe-area-inset-bottom))]"
      aria-label="Navegación principal"
    >
      <div className="flex items-stretch justify-around gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex-1 min-h-[56px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold cursor-pointer transition-colors ${
                isActive
                  ? 'bg-sky-100 dark:bg-sky-900/60 text-sky-800 dark:text-sky-200'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={onHelp}
          className="flex-1 min-h-[56px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold cursor-pointer text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <CircleHelp className="w-5 h-5" aria-hidden="true" />
          Ayuda
        </button>
      </div>
    </nav>
  );
};
