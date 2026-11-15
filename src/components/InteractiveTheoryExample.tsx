import React, { useState, useEffect } from 'react';
import {
  ZoomIn,
  Layers,
  Eye,
  EyeOff,
  Palette,
  Shapes,
  Grid3X3,
  Type,
  Globe,
  Monitor,
  Smartphone,
  CheckCircle2,
  XCircle
} from 'lucide-react';

interface InteractiveTheoryExampleProps {
  sessionId: number;
  slideIdx: number;
}

export const InteractiveTheoryExample: React.FC<InteractiveTheoryExampleProps> = ({
  sessionId,
  slideIdx,
}) => {
  // Sesión 1: Zoom & Nodos & DPI
  const [s1Zoom, setS1Zoom] = useState<number>(300);
  const [s1ShowNodes, setS1ShowNodes] = useState<boolean>(false);
  const [s1Dpi, setS1Dpi] = useState<'72' | '300'>('300');

  // Sesión 2: Capas, Opacidad vs Relleno y Fusión
  const [s2Blend, setS2Blend] = useState<'normal' | 'multiply' | 'screen'>('multiply');
  const [s2ShowTop, setS2ShowTop] = useState<boolean>(true);
  const [s2FillZero, setS2FillZero] = useState<boolean>(false);

  // Sesión 3: Máscara B/N No Destructiva
  const [s3MaskRadius, setS3MaskRadius] = useState<number>(52);
  const [s3MaskEnabled, setS3MaskEnabled] = useState<boolean>(true);

  // Sesión 4: Paleta 60-30-10 vs Saturada
  const [s4Balanced, setS4Balanced] = useState<boolean>(true);
  const [s4Preset, setS4Preset] = useState<number>(0);

  // Sesión 5: Booleans & Favicon 16px
  const [s5Op, setS5Op] = useState<'union' | 'difference' | 'intersection'>('difference');
  const [s5ShowHandles, setS5ShowHandles] = useState<boolean>(true);
  const [s5SmallPreview, setS5SmallPreview] = useState<boolean>(false);

  // Sesión 6: Tercios & Contraste WCAG
  const [s6ShowGrid, setS6ShowGrid] = useState<boolean>(true);
  const [s6ContrastMode, setS6ContrastMode] = useState<'fail' | 'aa' | 'aaa'>('aaa');

  // Sesión 7: Jerarquía tipográfica, Alineación & Interlineado
  const [s7HierarchyPro, setS7HierarchyPro] = useState<boolean>(true);
  const [s7AlignLeft, setS7AlignLeft] = useState<boolean>(true);
  const [s7LineHeight, setS7LineHeight] = useState<number>(1.5);

  // Sesión 8: Ecosistema Marca + Logo + Website
  const [s8FocusPillar, setS8FocusPillar] = useState<'logo' | 'banner' | 'colors' | 'web'>('web');
  const [s8Mobile, setS8Mobile] = useState<boolean>(false);

  // Sincroniza un énfasis relevante al cambiar de cápsula teórica (sin perder interactividad)
  useEffect(() => {
    if (sessionId === 1) {
      setS1ShowNodes(slideIdx === 1);
      setS1Dpi(slideIdx === 3 ? '72' : '300');
      setS1Zoom(slideIdx === 0 ? 500 : 300);
    } else if (sessionId === 2) {
      setS2FillZero(slideIdx === 1);
      setS2Blend(slideIdx === 2 ? 'screen' : 'multiply');
    } else if (sessionId === 3) {
      setS3MaskEnabled(true);
      setS3MaskRadius(slideIdx === 1 ? 65 : 48);
    } else if (sessionId === 4) {
      setS4Balanced(true);
    } else if (sessionId === 5) {
      setS5ShowHandles(slideIdx === 2);
      setS5SmallPreview(slideIdx === 3);
      setS5Op(slideIdx === 1 ? 'difference' : 'union');
    } else if (sessionId === 6) {
      setS6ShowGrid(slideIdx === 0 || slideIdx === 3);
      setS6ContrastMode(slideIdx === 1 || slideIdx === 2 ? 'aa' : 'aaa');
    } else if (sessionId === 7) {
      setS7HierarchyPro(true);
      setS7AlignLeft(true);
      setS7LineHeight(slideIdx === 3 ? 1.55 : 1.45);
    } else if (sessionId === 8) {
      const map: Record<number, 'logo' | 'banner' | 'colors' | 'web'> = {
        0: 'colors',
        1: 'logo',
        2: 'banner',
        3: 'web',
      };
      setS8FocusPillar(map[slideIdx] || 'web');
    }
  }, [sessionId, slideIdx]);

  // =========================================================================
  // SESIÓN 1: RASTER VS VECTOR INTERACTIVO
  // =========================================================================
  if (sessionId === 1) {
    const pixelCols = s1Zoom >= 500 ? 6 : s1Zoom >= 300 ? 10 : 16;
    const pixelPattern: number[] = [];
    for (let r = 0; r < pixelCols; r++) {
      for (let c = 0; c < pixelCols; c++) {
        const dx = c - (pixelCols - 1) / 2;
        const dy = r - (pixelCols - 1) / 2;
        const dist = Math.sqrt(dx * dx + dy * dy);
        pixelPattern.push(dist <= pixelCols * 0.36 ? 1 : 0);
      }
    }

    return (
      <div className="mt-2 pt-2.5 border-t border-emerald-200/70 space-y-2.5">
        <div className="flex items-center justify-between flex-wrap gap-1.5">
          <span className="text-[10px] font-bold text-emerald-900 flex items-center gap-1">
            <ZoomIn className="w-3.5 h-3.5 text-emerald-600" />
            Demostración Interactiva ({s1Zoom}%)
          </span>
          <div className="flex items-center gap-1">
            {[100, 400, 800].map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => setS1Zoom(z)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition ${
                  s1Zoom === z
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-emerald-900 border-emerald-200 hover:bg-emerald-50'
                }`}
              >
                {z}%
              </button>
            ))}
            <button
              type="button"
              onClick={() => setS1ShowNodes((v) => !v)}
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition ${
                s1ShowNodes
                  ? 'bg-[#9381ff] text-white border-[#9381ff]'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              Nodos
            </button>
          </div>
        </div>

        <input
          type="range"
          min="100"
          max="800"
          step="50"
          value={s1Zoom}
          onChange={(e) => setS1Zoom(Number(e.target.value))}
          className="w-full accent-emerald-600 cursor-pointer h-1.5"
        />

        <div className="grid grid-cols-2 gap-2">
          {/* Raster grid */}
          <div className="bg-white rounded-xl border border-emerald-200/70 p-2 flex flex-col items-center gap-1.5">
            <div
              className="w-20 h-20 rounded-lg overflow-hidden border border-slate-200 grid bg-slate-50"
              style={{
                gridTemplateColumns: `repeat(${pixelCols}, minmax(0, 1fr))`,
                filter: s1Dpi === '72' && slideIdx === 3 ? 'blur(0.6px)' : 'none',
              }}
            >
              {pixelPattern.map((filled, idx) => (
                <div
                  key={idx}
                  className={filled ? 'bg-[#f4978e] border-[0.5px] border-rose-200/50' : 'bg-white'}
                />
              ))}
            </div>
            <span className="text-[10px] font-bold text-rose-700 text-center">
              Raster (JPG/PNG) · Pixelado
            </span>
          </div>

          {/* Crisp SVG vector */}
          <div className="bg-white rounded-xl border border-emerald-200/70 p-2 flex flex-col items-center gap-1.5">
            <div className="w-20 h-20 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden">
              <svg viewBox="0 0 100 100" className="w-16 h-16">
                <circle
                  cx="50"
                  cy="50"
                  r="34"
                  fill="#9381ff"
                  fillOpacity="0.88"
                  stroke="#5b4bc4"
                  strokeWidth="3"
                />
                {s1ShowNodes && (
                  <>
                    <line x1="25" y1="16" x2="75" y2="16" stroke="#f4978e" strokeWidth="1.5" strokeDasharray="3 2" />
                    <circle cx="50" cy="16" r="3.5" fill="#fff" stroke="#f4978e" strokeWidth="2" />
                    <circle cx="84" cy="50" r="3.5" fill="#fff" stroke="#f4978e" strokeWidth="2" />
                    <circle cx="50" cy="84" r="3.5" fill="#fff" stroke="#f4978e" strokeWidth="2" />
                    <circle cx="16" cy="50" r="3.5" fill="#fff" stroke="#f4978e" strokeWidth="2" />
                  </>
                )}
              </svg>
            </div>
            <span className="text-[10px] font-bold text-emerald-700 text-center">
              Vector (.SVG) · Nitidez 100%
            </span>
          </div>
        </div>

        {slideIdx === 3 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 bg-white px-2.5 py-1.5 rounded-lg border border-emerald-200 text-[10px]">
            <span className="font-semibold text-slate-600">Densidad de salida:</span>
            <div className="flex gap-1 flex-wrap">
              {(['72', '300'] as const).map((dpi) => (
                <button
                  key={dpi}
                  type="button"
                  onClick={() => setS1Dpi(dpi)}
                  className={`px-2 py-0.5 rounded font-bold whitespace-nowrap ${
                    s1Dpi === dpi ? 'bg-[#9381ff] text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {dpi} {dpi === '72' ? 'PPI (Web)' : 'DPI (Impresión)'}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // SESIÓN 2: CAPAS, OPACIDAD VS RELLENO & MODOS DE FUSIÓN
  // =========================================================================
  if (sessionId === 2) {
    return (
      <div className="mt-2 pt-2.5 border-t border-emerald-200/70 space-y-2.5">
        <div className="flex items-center justify-between flex-wrap gap-1.5">
          <span className="text-[10px] font-bold text-emerald-900 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-emerald-600" />
            Mini Laboratorio de Capas & Fusión
          </span>
          <div className="flex gap-1">
            {([
              { id: 'normal', label: 'Normal' },
              { id: 'multiply', label: 'Multiplicar' },
              { id: 'screen', label: 'Trama' },
            ] as const).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setS2Blend(m.id)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition ${
                  s2Blend === m.id
                    ? 'bg-[#9381ff] text-white border-[#9381ff]'
                    : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
          {/* Visual Canvas */}
          <div className="sm:col-span-7 h-24 rounded-xl border border-emerald-200 relative overflow-hidden bg-gradient-to-br from-[#6d597a] via-[#9381ff] to-[#f4978e] flex items-center justify-center">
            <span className="text-[10px] font-black text-white/80 tracking-widest uppercase">
              01_Foto_Base
            </span>

            {s2ShowTop && (
              <div
                className="absolute inset-2 rounded-lg border-4 border-white flex items-center justify-center shadow-md transition-all"
                style={{
                  mixBlendMode: s2Blend,
                  backgroundColor: s2FillZero
                    ? 'transparent'
                    : s2Blend === 'screen'
                    ? '#0f172a'
                    : '#ffffff',
                }}
              >
                <span
                  className={`text-[10px] font-black px-2 py-0.5 rounded text-center ${
                    s2FillZero
                      ? 'text-white drop-shadow'
                      : s2Blend === 'screen'
                      ? 'text-amber-300'
                      : 'text-slate-800'
                  }`}
                >
                  {s2FillZero ? 'Relleno 0% (Solo Trazo)' : s2Blend === 'multiply' ? 'Blanco invisible' : s2Blend === 'screen' ? 'Negro invisible' : 'Capa Sólida'}
                </span>
              </div>
            )}
          </div>

          {/* Layer Panel */}
          <div className="sm:col-span-5 grid grid-cols-2 sm:grid-cols-1 gap-1.5 text-[10px]">
            <button
              type="button"
              onClick={() => setS2ShowTop((v) => !v)}
              className="w-full px-2 py-1.5 sm:py-1 rounded-lg bg-white border border-purple-200 flex items-center justify-between font-bold text-slate-700"
            >
              <span className="truncate">02_Efecto</span>
              {s2ShowTop ? <Eye className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
            </button>
            <button
              type="button"
              onClick={() => setS2FillZero((v) => !v)}
              className={`w-full px-2 py-1.5 sm:py-1 rounded-lg border font-bold transition whitespace-nowrap ${
                s2FillZero
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              {s2FillZero ? 'Relleno: 0% ✓' : 'Probar Relleno 0%'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SESIÓN 3: MÁSCARA BLANCO / NEGRO NO DESTRUCTIVA
  // =========================================================================
  if (sessionId === 3) {
    return (
      <div className="mt-2 pt-2.5 border-t border-emerald-200/70 space-y-2.5">
        <div className="flex items-center justify-between flex-wrap gap-1.5">
          <span className="text-[10px] font-bold text-emerald-900 flex items-center gap-1">
            <Eye className="w-3.5 h-3.5 text-emerald-600" />
            Simulador de Máscara (Blanco = Ver · Negro = Ocultar)
          </span>
          <button
            type="button"
            onClick={() => setS3MaskEnabled((v) => !v)}
            className={`px-2 py-0.5 rounded text-[10px] font-bold border transition ${
              s3MaskEnabled
                ? 'bg-white text-slate-700 border-slate-300'
                : 'bg-rose-500 text-white border-rose-500'
            }`}
          >
            {s3MaskEnabled ? 'Shift+Clic: Apagar Máscara' : 'Máscara Apagada (Original intacto)'}
          </button>
        </div>

        <input
          type="range"
          min="15"
          max="85"
          value={s3MaskRadius}
          onChange={(e) => setS3MaskRadius(Number(e.target.value))}
          className="w-full accent-[#9381ff] cursor-pointer h-1.5"
        />

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
          {/* Result */}
          <div className="sm:col-span-8 h-24 rounded-xl relative overflow-hidden border border-emerald-200 bg-gradient-to-r from-amber-100 to-rose-100 flex items-center justify-center">
            <span className="text-[10px] font-bold text-rose-800/70">Fondo del Póster</span>
            <div
              className="absolute inset-0 bg-gradient-to-br from-[#9381ff] to-[#5b4bc4] flex items-center justify-center transition-all duration-150"
              style={{
                clipPath: s3MaskEnabled ? `circle(${s3MaskRadius}% at 50% 50%)` : 'none',
              }}
            >
              <span className="text-[10px] font-black text-white">SUJETO RECORTADO</span>
            </div>
          </div>

          {/* Mask Thumbnail */}
          <div className="sm:col-span-4 bg-white p-2 rounded-xl border border-slate-200 flex sm:flex-col items-center justify-center gap-2 sm:gap-1">
            <div className="w-12 h-12 rounded-lg bg-slate-900 border border-slate-300 flex items-center justify-center overflow-hidden shrink-0">
              <div
                className="rounded-full bg-white transition-all duration-150"
                style={{
                  width: s3MaskEnabled ? `${s3MaskRadius}%` : '100%',
                  height: s3MaskEnabled ? `${s3MaskRadius}%` : '100%',
                }}
              />
            </div>
            <span className="text-[9px] font-mono text-slate-500 text-center">
              Miniatura Máscara
            </span>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SESIÓN 4: ARMONÍA 60-30-10 & PÓSTER 1080×1080
  // =========================================================================
  if (sessionId === 4) {
    const presets = [
      { name: 'Pastel Serena', c60: '#fbf9f6', c30: '#9381ff', c10: '#f4978e', text: '#334155' },
      { name: 'Bosque Suave', c60: '#f4f9f6', c30: '#52796f', c10: '#f6bd60', text: '#1e293b' },
      { name: 'Editorial Coral', c60: '#fff5f5', c30: '#6d597a', c10: '#e07a5f', text: '#1e293b' },
    ];
    const p = presets[s4Preset];

    return (
      <div className="mt-2 pt-2.5 border-t border-emerald-200/70 space-y-2.5">
        <div className="flex items-center justify-between flex-wrap gap-1.5">
          <span className="text-[10px] font-bold text-emerald-900 flex items-center gap-1">
            <Palette className="w-3.5 h-3.5 text-emerald-600" />
            Comparador Gráfico 60-30-10
          </span>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setS4Balanced(true)}
              className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                s4Balanced ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              60-30-10 ✓
            </button>
            <button
              type="button"
              onClick={() => setS4Balanced(false)}
              className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                !s4Balanced ? 'bg-rose-500 text-white border-rose-500' : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              Saturada ✗
            </button>
          </div>
        </div>

        {/* Proportion Bar */}
        <div className="w-full h-3 rounded-full overflow-hidden flex border border-slate-200">
          {s4Balanced ? (
            <>
              <div style={{ width: '60%', backgroundColor: p.c60 }} title="60% Dominante" />
              <div style={{ width: '30%', backgroundColor: p.c30 }} title="30% Secundario" />
              <div style={{ width: '10%', backgroundColor: p.c10 }} title="10% Acento" />
            </>
          ) : (
            <>
              <div className="w-1/5 bg-[#ff00ff]" />
              <div className="w-1/5 bg-[#00ff00]" />
              <div className="w-1/5 bg-[#ffff00]" />
              <div className="w-1/5 bg-[#00ffff]" />
              <div className="w-1/5 bg-[#ff3300]" />
            </>
          )}
        </div>

        {/* Mini Poster Preview */}
        <div
          className="rounded-xl p-3 border border-slate-200 flex items-center justify-between gap-2 transition-colors"
          style={{ backgroundColor: s4Balanced ? p.c60 : '#ff00ff' }}
        >
          <div className="space-y-1">
            <span
              className="text-[10px] font-black block px-2 py-0.5 rounded w-fit text-white"
              style={{ backgroundColor: s4Balanced ? p.c30 : '#00ff00' }}
            >
              30% Estructura · Póster 1:1
            </span>
            <span
              className="text-[10px] font-bold block"
              style={{ color: s4Balanced ? p.text : '#ffff00' }}
            >
              {s4Balanced ? '60% Fondo limpio que deja respirar el diseño' : 'Sin jerarquía visual: todos los tonos compiten'}
            </span>
          </div>
          <span
            className="px-2.5 py-1 rounded-lg text-[10px] font-black text-white shrink-0 shadow-2xs"
            style={{ backgroundColor: s4Balanced ? p.c10 : '#00ffff' }}
          >
            10% CTA
          </span>
        </div>

        {s4Balanced && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
            {presets.map((item, idx) => (
              <button
                key={item.name}
                type="button"
                onClick={() => setS4Preset(idx)}
                className={`py-1 px-2 rounded-lg text-[10px] font-bold border transition ${
                  s4Preset === idx
                    ? 'bg-[#9381ff] text-white border-[#9381ff]'
                    : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // SESIÓN 5: OPERACIONES BOOLEANAS & TEST FAVICON 16PX
  // =========================================================================
  if (sessionId === 5) {
    return (
      <div className="mt-2 pt-2.5 border-t border-emerald-200/70 space-y-2.5">
        <div className="flex items-center justify-between flex-wrap gap-1.5">
          <span className="text-[10px] font-bold text-emerald-900 flex items-center gap-1">
            <Shapes className="w-3.5 h-3.5 text-emerald-600" />
            Constructor Booleano SVG (Penpot)
          </span>
          <div className="flex gap-1">
            {([
              { id: 'union', label: 'Unión' },
              { id: 'difference', label: 'Diferencia' },
              { id: 'intersection', label: 'Intersec.' },
            ] as const).map((op) => (
              <button
                key={op.id}
                type="button"
                onClick={() => setS5Op(op.id)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition ${
                  s5Op === op.id
                    ? 'bg-[#9381ff] text-white border-[#9381ff]'
                    : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                {op.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 bg-white rounded-xl border border-emerald-200 p-2.5">
          <svg
            viewBox="0 0 180 90"
            className={s5SmallPreview ? 'w-6 h-6 mx-auto' : 'w-36 h-20'}
          >
            <defs>
              <mask id="theoryDiffMask">
                <rect width="180" height="90" fill="white" />
                <circle cx="110" cy="45" r="28" fill="black" />
              </mask>
              <clipPath id="theoryInterClip">
                <circle cx="72" cy="45" r="28" />
              </clipPath>
            </defs>

            {s5Op === 'union' && (
              <g fill="#9381ff">
                <circle cx="72" cy="45" r="28" />
                <circle cx="110" cy="45" r="28" />
              </g>
            )}
            {s5Op === 'difference' && (
              <circle cx="72" cy="45" r="28" fill="#f4978e" mask="url(#theoryDiffMask)" />
            )}
            {s5Op === 'intersection' && (
              <circle cx="110" cy="45" r="28" fill="#52b788" clipPath="url(#theoryInterClip)" />
            )}

            {s5ShowHandles && !s5SmallPreview && (
              <g stroke="#4a4e69" strokeWidth="1" strokeDasharray="2 2" fill="none">
                <circle cx="72" cy="45" r="28" />
                <circle cx="110" cy="45" r="28" />
                <circle cx="72" cy="17" r="2.5" fill="#fff" stroke="#9381ff" strokeDasharray="none" />
                <circle cx="100" cy="45" r="2.5" fill="#fff" stroke="#9381ff" strokeDasharray="none" />
              </g>
            )}
          </svg>

          <div className="grid grid-cols-2 sm:flex sm:flex-col gap-1.5 w-full sm:w-auto shrink-0">
            <button
              type="button"
              onClick={() => setS5ShowHandles((v) => !v)}
              className={`px-2 py-1 rounded-lg text-[10px] font-bold border ${
                s5ShowHandles ? 'bg-purple-50 text-purple-900 border-purple-200' : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              {s5ShowHandles ? 'Ocultar Nodos' : 'Ver Nodos'}
            </button>
            <button
              type="button"
              onClick={() => setS5SmallPreview((v) => !v)}
              className={`px-2 py-1 rounded-lg text-[10px] font-bold border ${
                s5SmallPreview ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              {s5SmallPreview ? 'Tamaño Normal' : 'Test 16px Favicon'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SESIÓN 6: REGLA DE TERCIOS & CONTRASTE WCAG
  // =========================================================================
  if (sessionId === 6) {
    const modes = {
      fail: { bg: '#fff59d', fg: '#ffffff', ratio: '1.1:1', badge: 'FALLO WCAG', ok: false },
      aa: { bg: '#9381ff', fg: '#ffffff', ratio: '4.6:1', badge: 'NIVEL AA ✓', ok: true },
      aaa: { bg: '#fbf9f6', fg: '#1e293b', ratio: '13.8:1', badge: 'NIVEL AAA ✓', ok: true },
    };
    const active = modes[s6ContrastMode];

    return (
      <div className="mt-2 pt-2.5 border-t border-emerald-200/70 space-y-2.5">
        <div className="flex items-center justify-between flex-wrap gap-1.5">
          <span className="text-[10px] font-bold text-emerald-900 flex items-center gap-1">
            <Grid3X3 className="w-3.5 h-3.5 text-emerald-600" />
            Tercios 3×3 & Contraste Accesible
          </span>
          <button
            type="button"
            onClick={() => setS6ShowGrid((v) => !v)}
            className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
              s6ShowGrid ? 'bg-[#9381ff] text-white border-[#9381ff]' : 'bg-white text-slate-600 border-slate-200'
            }`}
          >
            {s6ShowGrid ? 'Rejilla 3×3 Activa' : 'Mostrar Rejilla'}
          </button>
        </div>

        {/* Visual Composition Box */}
        <div
          className="h-24 rounded-xl border border-slate-200 relative overflow-hidden flex items-center p-4 transition-colors"
          style={{ backgroundColor: active.bg, color: active.fg }}
        >
          {s6ShowGrid && (
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute left-1/3 top-0 bottom-0 w-px bg-rose-400/60" />
              <div className="absolute left-2/3 top-0 bottom-0 w-px bg-rose-400/60" />
              <div className="absolute top-1/3 left-0 right-0 h-px bg-rose-400/60" />
              <div className="absolute top-2/3 left-0 right-0 h-px bg-rose-400/60" />
              <span className="absolute left-1/3 top-1/3 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-rose-500 border border-white" />
              <span className="absolute left-2/3 top-1/3 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-rose-500 border border-white" />
            </div>
          )}

          <div className="relative z-10 flex items-center justify-between w-full">
            <div>
              <span className="text-xs font-black block">Titular en Punto Focal</span>
              <span className="text-[10px] font-semibold opacity-95">Ratio medido: {active.ratio}</span>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-black/15 flex items-center gap-1">
              {active.ok ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
              {active.badge}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1">
          {([
            { id: 'fail', label: '1.1:1 (Error)' },
            { id: 'aa', label: '4.6:1 (AA)' },
            { id: 'aaa', label: '13.8:1 (AAA)' },
          ] as const).map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setS6ContrastMode(btn.id)}
              className={`py-1 rounded-lg text-[10px] font-bold border ${
                s6ContrastMode === btn.id
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // =========================================================================
  // SESIÓN 7: JERARQUÍA TIPOGRÁFICA, ALINEACIÓN & INTERLINEADO
  // =========================================================================
  if (sessionId === 7) {
    return (
      <div className="mt-2 pt-2.5 border-t border-emerald-200/70 space-y-2.5">
        <div className="flex items-center justify-between flex-wrap gap-1.5">
          <span className="text-[10px] font-bold text-emerald-900 flex items-center gap-1">
            <Type className="w-3.5 h-3.5 text-emerald-600" />
            Prueba Tipográfica en Vivo
          </span>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setS7HierarchyPro((v) => !v)}
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                s7HierarchyPro ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-rose-500 text-white border-rose-500'
              }`}
            >
              {s7HierarchyPro ? 'Escala 3 Niveles ✓' : 'Sin Jerarquía ✗'}
            </button>
            <button
              type="button"
              onClick={() => setS7AlignLeft((v) => !v)}
              className="px-1.5 py-0.5 rounded text-[10px] font-bold border bg-white text-slate-700 border-slate-200"
            >
              {s7AlignLeft ? 'Izquierda ✓' : 'Centrado'}
            </button>
            <button
              type="button"
              onClick={() => setS7LineHeight((h) => (h > 1.2 ? 1.0 : 1.55))}
              className="px-1.5 py-0.5 rounded text-[10px] font-bold border bg-white text-slate-700 border-slate-200"
            >
              Interlineado {s7LineHeight}x
            </button>
          </div>
        </div>

        <div
          className={`bg-white rounded-xl border border-emerald-200 p-3 space-y-1 transition-all ${
            s7AlignLeft ? 'text-left' : 'text-center'
          }`}
        >
          <div className={s7HierarchyPro ? 'text-sm font-black text-slate-800' : 'text-[11px] font-normal text-slate-600'}>
            MARCA PERSONAL EKIRAYÁ
          </div>
          <div className={s7HierarchyPro ? 'text-[11px] font-bold text-[#9381ff]' : 'text-[11px] font-normal text-slate-600'}>
            Portafolio Digital de Diseño
          </div>
          <p
            className="text-[10px] text-slate-600"
            style={{ lineHeight: s7LineHeight }}
          >
            La combinación de tamaño, peso visual e interlineado aireado permite escanear el mensaje principal en menos de 3 segundos.
          </p>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SESIÓN 8: ECOSISTEMA DE MARCA, LOGO, PALETA & MINI WEBSITE
  // =========================================================================
  return (
    <div className="mt-2 pt-2.5 border-t border-emerald-200/70 space-y-2.5">
      <div className="flex items-center justify-between flex-wrap gap-1.5">
        <span className="text-[10px] font-bold text-emerald-900 flex items-center gap-1">
          <Globe className="w-3.5 h-3.5 text-emerald-600" />
          Mapa Visual del Reto (Logo + Paleta + Website)
        </span>
        <button
          type="button"
          onClick={() => setS8Mobile((v) => !v)}
          className="px-2 py-0.5 rounded text-[10px] font-bold border bg-white text-slate-700 border-slate-200 flex items-center gap-1"
        >
          {s8Mobile ? <Smartphone className="w-3 h-3 text-[#9381ff]" /> : <Monitor className="w-3 h-3 text-[#9381ff]" />}
          <span>{s8Mobile ? 'Vista Móvil' : 'Vista Web'}</span>
        </button>
      </div>

      {/* Pillar selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 text-[10px]">
        {([
          { id: 'logo', label: '1. Logo SVG' },
          { id: 'banner', label: '2. Photopea' },
          { id: 'colors', label: '3. 60-30-10' },
          { id: 'web', label: '4. Website' },
        ] as const).map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setS8FocusPillar(p.id)}
            className={`py-1 px-1.5 rounded-lg font-bold border transition whitespace-nowrap ${
              s8FocusPillar === p.id
                ? 'bg-[#9381ff] text-white border-[#9381ff]'
                : 'bg-white text-slate-600 border-slate-200'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Live Mini Ecosystem Diagram */}
      <div className={`mx-auto bg-white rounded-xl border border-purple-200 overflow-hidden transition-all ${s8Mobile ? 'max-w-[200px]' : 'w-full'}`}>
        <div className="px-2.5 py-1.5 bg-[#fbf9f6] border-b border-purple-100 flex items-center justify-between">
          <div className={`flex items-center gap-1.5 px-1.5 py-0.5 rounded ${s8FocusPillar === 'logo' ? 'ring-2 ring-[#f4978e] bg-rose-50' : ''}`}>
            <span className="w-4 h-4 rounded bg-[#9381ff] text-white text-[9px] font-black flex items-center justify-center">✦</span>
            <span className="text-[10px] font-black text-slate-800">Nébula</span>
          </div>
          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded text-white ${s8FocusPillar === 'colors' ? 'ring-2 ring-amber-400' : ''}`} style={{ backgroundColor: '#f4978e' }}>
            10% CTA
          </span>
        </div>

        <div className={`p-2 grid gap-1.5 ${s8Mobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
          <div className={`p-1.5 rounded-lg border text-[9px] ${s8FocusPillar === 'banner' ? 'bg-rose-50 border-[#f4978e] font-bold' : 'bg-slate-50 border-slate-100 text-slate-500'}`}>
            Hero · Banner Photopea
          </div>
          <div className={`p-1.5 rounded-lg border text-[9px] ${s8FocusPillar === 'colors' ? 'bg-purple-50 border-[#9381ff] font-bold' : 'bg-slate-50 border-slate-100 text-slate-500'}`}>
            Marca · Paleta 60-30-10
          </div>
          <div className={`p-1.5 rounded-lg border text-[9px] ${s8FocusPillar === 'web' ? 'bg-emerald-50 border-emerald-400 font-bold' : 'bg-slate-50 border-slate-100 text-slate-500'}`}>
            Canva Sites · 4 Secciones
          </div>
        </div>
      </div>
    </div>
  );
};
