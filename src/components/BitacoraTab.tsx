import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Cloud,
  CloudOff,
  Loader2,
  NotebookPen,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { BitacoraEntry, SessionData } from '../types';
import { ActivityInstructions } from './ActivityInstructions';

interface BitacoraTabProps {
  session: SessionData;
  sessions: SessionData[];
  entries: BitacoraEntry[];
  onChangeEntries: (entries: BitacoraEntry[]) => void;
  availabilityLabel: string;
  syncLabel: string;
  syncTone: 'ok' | 'busy' | 'error';
}

const today = (): string => new Date().toISOString().slice(0, 10);
const now = (): string => new Date().toISOString();

export const BitacoraTab: React.FC<BitacoraTabProps> = ({
  session,
  sessions,
  entries,
  onChangeEntries,
  availabilityLabel,
  syncLabel,
  syncTone,
}) => {
  const [filterSession, setFilterSession] = useState<number | 'all'>(session.id);
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const editorRef = useRef<HTMLDivElement | null>(null);
  const firstFieldRef = useRef<HTMLTextAreaElement | null>(null);
  const justCreatedIdRef = useRef<string | null>(null);

  const visibleEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries
      .filter((entry) => filterSession === 'all' || entry.sessionId === filterSession)
      .filter(
        (entry) =>
          !q ||
          [entry.date, entry.whatIDid, entry.whatILearned, entry.difficulty, entry.link]
            .join(' ')
            .toLowerCase()
            .includes(q)
      )
      .sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt));
  }, [entries, filterSession, query]);

  useEffect(() => {
    const createdId = justCreatedIdRef.current;
    if (!createdId || openId !== createdId) return;

    firstFieldRef.current?.focus({ preventScroll: true });
    const frame = requestAnimationFrame(() => {
      editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      firstFieldRef.current?.focus({ preventScroll: true });
    });
    justCreatedIdRef.current = null;

    return () => cancelAnimationFrame(frame);
  }, [openId]);

  const handleAdd = () => {
    const isEmptyEntry = (entry: BitacoraEntry) =>
      !entry.whatIDid.trim() &&
      !entry.whatILearned.trim() &&
      !entry.difficulty.trim() &&
      !entry.link.trim();

    const existingDraft = entries.find(
      (entry) => entry.sessionId === session.id && entry.date === today() && isEmptyEntry(entry)
    );

    if (existingDraft) {
      justCreatedIdRef.current = existingDraft.id;
      setFilterSession(existingDraft.sessionId);
      setOpenId(existingDraft.id);
      setQuery('');
      setNotice('Continúa la entrada que empezaste. Se guarda mientras escribes.');
      return;
    }

    const entry: BitacoraEntry = {
      id: `b_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      sessionId: session.id,
      date: today(),
      whatIDid: '',
      whatILearned: '',
      difficulty: '',
      link: '',
      updatedAt: now(),
    };
    justCreatedIdRef.current = entry.id;
    onChangeEntries([entry, ...entries]);
    setFilterSession(entry.sessionId);
    setOpenId(entry.id);
    setQuery('');
    setNotice('Entrada creada. Escribe tus respuestas; se guardan solas.');
  };

  const handleUpdate = (id: string, patch: Partial<BitacoraEntry>) => {
    onChangeEntries(
      entries.map((entry) =>
        entry.id === id ? { ...entry, ...patch, updatedAt: now() } : entry
      )
    );
    if (notice) setNotice(null);
  };

  const handleDelete = (id: string) => {
    onChangeEntries(entries.filter((entry) => entry.id !== id));
    if (openId === id) setOpenId(null);
  };

  return (
    <div className="space-y-4">
      <ActivityInstructions activityId="bitacora" session={session} defaultOpen />

      <div className="dua-surface rounded-2xl border-2 border-sky-200 bg-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0">
              <NotebookPen className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">Mi bitácora de campo</h3>
              <p className="text-xs sm:text-sm text-slate-600">
                {entries.length} {entries.length === 1 ? 'entrada guardada' : 'entradas guardadas'} · {availabilityLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm active:scale-95 transition"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Nueva entrada
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <label className="flex-1 min-w-0">
            <span className="sr-only">Buscar en la bitácora</span>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3">
              <Search className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por fecha, texto o enlace"
                className="w-full min-h-[44px] bg-transparent text-sm text-slate-800 outline-none"
              />
            </div>
          </label>
          <label className="sm:w-56 shrink-0">
            <span className="sr-only">Filtrar por sesión</span>
            <select
              value={filterSession}
              onChange={(e) => setFilterSession(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 outline-none focus:border-sky-500"
            >
              <option value="all">Todas las sesiones</option>
              {sessions.map((item) => (
                <option key={item.id} value={item.id}>
                  S{item.id} · {item.title.split('·')[1]?.trim() || item.title}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          {syncTone === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
          ) : syncTone === 'busy' ? (
            <Loader2 className="w-4 h-4 text-sky-600 animate-spin" aria-hidden="true" />
          ) : (
            <CloudOff className="w-4 h-4 text-amber-600" aria-hidden="true" />
          )}
          <span className={syncTone === 'error' ? 'text-amber-700' : 'text-slate-600'}>{syncLabel}</span>
          <Cloud className="w-3.5 h-3.5 text-slate-400 ml-auto" aria-hidden="true" />
        </div>

        {notice && (
          <div
            className="flex items-start justify-between gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-900"
            role="status"
            aria-live="polite"
          >
            <span className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-sky-700 mt-0.5 shrink-0" aria-hidden="true" />
              {notice}
            </span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Cerrar aviso de bitácora"
              className="min-h-[28px] min-w-[28px] rounded-lg text-sky-700 hover:bg-sky-100 shrink-0"
            >
              ×
            </button>
          </div>
        )}

        {visibleEntries.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-sky-200 bg-sky-50/60 px-4 py-10 text-center">
            <p className="text-sm font-semibold text-slate-700">Aún no hay entradas en esta vista.</p>
            <p className="text-xs text-slate-500 mt-1">
              Pulsa «Nueva entrada» para escribir tu primer registro.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {visibleEntries.map((entry) => {
              const isOpen = openId === entry.id;
              const sessionLabel = sessions.find((item) => item.id === entry.sessionId)?.title || `Sesión ${entry.sessionId}`;
              const isDraft =
                !entry.whatIDid.trim() &&
                !entry.whatILearned.trim() &&
                !entry.difficulty.trim() &&
                !entry.link.trim();
              return (
                <article
                  key={entry.id}
                  id={`bitacora-entry-${entry.id}`}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : entry.id)}
                    aria-expanded={isOpen}
                    className="w-full min-h-[56px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-sky-50/60 transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="px-2 py-1 rounded-lg bg-sky-100 text-sky-800 text-xs font-bold shrink-0">
                        S{entry.sessionId}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 truncate">{sessionLabel}</div>
                        <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                          <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
                          {entry.date}
                          {isDraft && (
                            <span className="px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold">
                              Borrador · escribir aquí
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-sky-700 shrink-0">
                      {isOpen ? 'Cerrar' : 'Ver / editar'}
                    </span>
                  </button>

                  {isOpen && (
                    <div
                      ref={editorRef}
                      className="border-t border-slate-200 p-4 space-y-3"
                    >
                      <label className="block">
                        <span className="block text-xs font-bold text-slate-700 mb-1">Fecha</span>
                        <input
                          type="date"
                          value={entry.date}
                          onChange={(e) => handleUpdate(entry.id, { date: e.target.value })}
                          className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-sky-500"
                        />
                      </label>

                      <label className="block">
                        <span className="block text-xs font-bold text-slate-700 mb-1">¿Qué hice?</span>
                        <textarea
                          ref={isOpen && openId === entry.id ? firstFieldRef : undefined}
                          value={entry.whatIDid}
                          onChange={(e) => handleUpdate(entry.id, { whatIDid: e.target.value })}
                          rows={3}
                          placeholder="Ej: abrí la herramienta, seguí los pasos 1 y 2 y guardé mi archivo."
                          className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-800 outline-none focus:border-sky-500"
                        />
                      </label>

                      <label className="block">
                        <span className="block text-xs font-bold text-slate-700 mb-1">¿Qué aprendí?</span>
                        <textarea
                          value={entry.whatILearned}
                          onChange={(e) => handleUpdate(entry.id, { whatILearned: e.target.value })}
                          rows={2}
                          placeholder="Ej: aprendí que el modo Multiplicar elimina los blancos."
                          className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-800 outline-none focus:border-sky-500"
                        />
                      </label>

                      <label className="block">
                        <span className="block text-xs font-bold text-slate-700 mb-1">¿Qué me costó trabajo?</span>
                        <textarea
                          value={entry.difficulty}
                          onChange={(e) => handleUpdate(entry.id, { difficulty: e.target.value })}
                          rows={2}
                          placeholder="Ej: elegir el modo de fusión. Lo resolví probando."
                          className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-800 outline-none focus:border-sky-500"
                        />
                      </label>

                      <label className="block">
                        <span className="block text-xs font-bold text-slate-700 mb-1">Enlace de mi archivo (opcional)</span>
                        <input
                          type="url"
                          value={entry.link}
                          onChange={(e) => handleUpdate(entry.id, { link: e.target.value })}
                          placeholder="https://…"
                          className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-sky-500"
                        />
                      </label>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-100">
                        <span className="text-[11px] text-slate-400">
                          Última edición: {new Date(entry.updatedAt).toLocaleString('es-CO')}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDelete(entry.id)}
                          className="min-h-[44px] px-3 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-bold flex items-center gap-2 hover:bg-rose-100 transition"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                          Eliminar entrada
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
