import React, { useState } from 'react';
import { 
  ZoomIn, 
  Layers, 
  Eye, 
  Sliders, 
  Palette, 
  Shapes, 
  Contrast, 
  Type, 
  FileCheck2, 
  Printer, 
  Sparkles,
  Info,
  Check,
  AlertTriangle,
  RotateCcw,
  Globe,
  Monitor,
  Smartphone
} from 'lucide-react';
import { SessionData } from '../types';
import { calculateContrastRatio, getWcagLevel } from '../utils/wcag';
import { ActivityInstructions } from './ActivityInstructions';

interface SimulatorTabProps {
  session: SessionData;
  onOpenDossierModal: () => void;
}

export const SimulatorTab: React.FC<SimulatorTabProps> = ({ session, onOpenDossierModal }) => {
  // Session 1: Zoom State
  const [zoomLevel, setZoomLevel] = useState<number>(100);

  // Session 2: Blend Modes State
  const [blendMode, setBlendMode] = useState<string>('multiply');
  const [opacityVal, setOpacityVal] = useState<number>(75);

  // Session 3: Masking State
  const [maskActive, setMaskActive] = useState<boolean>(true);
  const [maskEraseLevel, setMaskEraseLevel] = useState<number>(60); // % erased by black brush

  // Session 4: 60-30-10 Palette State (blue and white defaults)
  const [domColor, setDomColor] = useState<string>('#0c4a6e'); // 60% azul profundo
  const [secColor, setSecColor] = useState<string>('#0284c7'); // 30% azul medio
  const [accColor, setAccColor] = useState<string>('#7dd3fc'); // 10% azul claro

  // Session 5: Boolean Operations State
  const [booleanOp, setBooleanOp] = useState<'union' | 'difference' | 'intersection'>('difference');

  // Session 6: WCAG Contrast State
  const [fgColor, setFgColor] = useState<string>('#ffffff');
  const [bgColor, setBgColor] = useState<string>('#0284c7');

  // Session 7: Typography State
  const [fontDistance, setFontDistance] = useState<number>(0); // 0m to 3m
  const [titleWeight, setTitleWeight] = useState<string>('font-black');

  // Session 8: Brand & Website Challenge State
  const [challengeBrand, setChallengeBrand] = useState<string>('Studio Nébula');
  const [challengeSlogan, setChallengeSlogan] = useState<string>('Diseño claro, accesible y con propósito');
  const [challengeLogoStyle, setChallengeLogoStyle] = useState<'monograma' | 'isotipo' | 'imagotipo'>('imagotipo');
  const [challengeView, setChallengeView] = useState<'desktop' | 'mobile'>('desktop');

  // WCAG Calculation
  const contrastRatio = calculateContrastRatio(fgColor, bgColor);
  const wcagResult = getWcagLevel(contrastRatio);

  return (
    <div className="space-y-4">
      <ActivityInstructions activityId="simulator" session={session} compact />

      {/* SIMULADOR SESIÓN 1: ZOOM COMPARATIVO PÍXELES VS VECTORES */}
      {session.id === 1 && (
        <div className="bg-sky-50/60 border border-sky-200 rounded-2xl p-5 space-y-4 shadow-xs">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-sky-200 pb-3">
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-[#0c4a6e] uppercase tracking-wide flex items-center gap-2">
                <ZoomIn className="w-4 h-4 text-[#0284c7]" />
                Simulador de Ampliación Espacial (100% a 1200%)
              </h4>
              <p className="text-[11px] text-stone-500">
                Observa cómo el motor gráfico interpola píxeles vs cómo renderiza curvas matemáticas.
              </p>
            </div>
            <div className="bg-[#0369a1] text-white font-mono px-3 py-1 rounded-xl text-xs font-bold shadow-2xs">
              Zoom: {zoomLevel}%
            </div>
          </div>

          {/* Slider */}
          <div className="space-y-1.5 max-w-lg mx-auto">
            <div className="flex justify-between text-xs font-semibold text-stone-600">
              <span>100% (Nativo)</span>
              <span>400%</span>
              <span>800%</span>
              <span className="text-[#0369a1] font-bold">1200% (Microscópico)</span>
            </div>
            <input
              type="range"
              min="100"
              max="1200"
              step="50"
              value={zoomLevel}
              onChange={(e) => setZoomLevel(parseInt(e.target.value))}
              className="w-full accent-[#0284c7] cursor-pointer h-2 bg-amber-100 rounded-lg"
            />
          </div>

          {/* Comparative Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            
            {/* Raster Box */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 text-center space-y-3 shadow-2xs flex flex-col justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                  Mapa de Bits / Raster (JPG / PNG)
                </span>
                <p className="text-[11px] text-slate-500">Matriz cuadrada fija de píxeles (DPI finito)</p>
              </div>

              {/* Raster preview with simulated pixel grid / blur */}
              <div className="h-44 bg-slate-900 rounded-xl flex items-center justify-center overflow-hidden relative border border-slate-700">
                <div
                  className="w-24 h-24 rounded-lg flex flex-col items-center justify-center font-bold text-white shadow-lg transition-all duration-100"
                  style={{
                    background: 'linear-gradient(135deg, #1e3a8a, #d97706)',
                    transform: `scale(${1 + (zoomLevel - 100) / 400})`,
                    filter: zoomLevel > 200 ? `blur(${(zoomLevel - 200) / 250}px)` : 'none',
                    imageRendering: zoomLevel > 400 ? 'pixelated' : 'auto',
                  }}
                >
                  <span className="text-xs">JPG 72 DPI</span>
                  <span className="text-[10px] opacity-80">Píxeles fijos</span>
                </div>

                {/* Pixel grid overlay if zoom > 400% */}
                {zoomLevel >= 400 && (
                  <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] opacity-30 pointer-events-none"></div>
                )}
              </div>

              <div className="text-[11px] font-semibold text-rose-700 bg-rose-50 p-2 rounded-lg border border-rose-200">
                {zoomLevel >= 400
                  ? `⚠️ Artefactos visibles: los bordes se vuelven dentados y borrosos por interpolación.`
                  : `Visualización a escala estándar.`}
              </div>
            </div>

            {/* Vector Box */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 text-center space-y-3 shadow-2xs flex flex-col justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase text-blue-900 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                  Gráficos Vectoriales (SVG / Nodos)
                </span>
                <p className="text-[11px] text-slate-500">Ecuaciones polinómicas Bézier de precisión infinita</p>
              </div>

              {/* Vector SVG preview */}
              <div className="h-44 bg-slate-900 rounded-xl flex items-center justify-center overflow-hidden relative border border-slate-700">
                <div
                  className="transition-all duration-100 flex items-center justify-center"
                  style={{
                    transform: `scale(${1 + (zoomLevel - 100) / 400})`,
                  }}
                >
                  <svg className="w-24 h-24" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="#f59e0b" strokeWidth="6" />
                    <polygon points="50,20 62,42 86,45 68,62 73,86 50,73 27,86 32,62 14,45 38,42" fill="#3b82f6" />
                  </svg>
                </div>
              </div>

              <div className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 p-2 rounded-lg border border-emerald-200">
                ✓ Nitidez al 100%: Los vectores se recalculan matemáticamente a cualquier escala.
              </div>
            </div>

          </div>
        </div>
      )}

      {/* SIMULADOR SESIÓN 2: MODOS DE FUSIÓN Y OPACIDAD */}
      {session.id === 2 && (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
          <div className="border-b border-slate-200 pb-3">
            <h4 className="font-bold text-xs sm:text-sm text-blue-950 uppercase tracking-wide flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-900" />
              Simulador Interactivo de Modos de Fusión & Opacidad
            </h4>
            <p className="text-[11px] text-slate-500">
              Prueba cómo interactúan matemáticamente los píxeles de una textura con la imagen base.
            </p>
          </div>

          {/* Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Modo de Fusión:</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'normal', name: 'Normal', note: 'Opaco estándar' },
                  { id: 'multiply', name: 'Multiplicar', note: 'Elimina blancos' },
                  { id: 'screen', name: 'Trama (Screen)', note: 'Elimina negros' },
                  { id: 'overlay', name: 'Superponer', note: 'Aumenta contraste' },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    onClick={() => setBlendMode(mode.id)}
                    className={`p-2 rounded-xl text-left border text-xs transition ${
                      blendMode === mode.id
                        ? 'border-blue-700 bg-blue-900 text-white font-bold shadow-2xs'
                        : 'border-slate-200 bg-white hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    <span className="block font-semibold">{mode.name}</span>
                    <span className={`text-[10px] block ${blendMode === mode.id ? 'text-amber-300' : 'text-slate-400'}`}>
                      {mode.note}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 bg-white p-3.5 rounded-xl border border-slate-200 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold text-slate-700">Opacidad de Capa Textura:</span>
                  <span className="font-mono text-blue-900 font-bold text-xs">{opacityVal}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={opacityVal}
                  onChange={(e) => setOpacityVal(parseInt(e.target.value))}
                  className="w-full accent-blue-900 cursor-pointer"
                />
              </div>

              <div className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-200">
                {blendMode === 'multiply' && 'Multiplicar oscurece: el blanco de la textura (#FFFFFF) se hace 100% transparente sin usar borrador.'}
                {blendMode === 'screen' && 'Trama aclara: el fondo negro (#000000) de los efectos de luz se desvanece por completo.'}
                {blendMode === 'overlay' && 'Superponer acentúa tonos medios: los claros se iluminan y los oscuros se profundizan.'}
                {blendMode === 'normal' && 'Modo normal: la capa superior simplemente tapa a la inferior según su nivel de opacidad.'}
              </div>
            </div>
          </div>

          {/* Canvas Preview */}
          <div className="h-56 rounded-2xl relative overflow-hidden border-2 border-slate-300 shadow-inner flex items-center justify-center bg-slate-800">
            {/* Background Base Layer */}
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-950 via-slate-900 to-indigo-900 flex items-center justify-center">
              <div className="text-center text-white/90 space-y-1">
                <span className="text-xl font-black tracking-widest uppercase block">COLEGIO EKIRAYÁ</span>
                <span className="text-xs text-amber-400 font-mono tracking-wider block">CAPA BASE INFERIOR (100% OPACIDAD)</span>
              </div>
            </div>

            {/* Overlay Texture Layer with dynamic blend mode & opacity */}
            <div
              className="absolute inset-0 pointer-events-none transition-all duration-150 flex items-center justify-center"
              style={{
                mixBlendMode: blendMode as any,
                opacity: opacityVal / 100,
                background: 'radial-gradient(circle, #f59e0b 20%, #ffffff 50%, #000000 90%)',
              }}
            >
              <div className="w-48 h-48 border-4 border-dashed border-white/60 rounded-full flex items-center justify-center">
                <span className="text-xs font-bold text-white uppercase tracking-widest bg-black/40 px-2 py-1 rounded">
                  Textura de Luz
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SIMULADOR SESIÓN 3: MÁSCARAS DE CAPA */}
      {session.id === 3 && (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
          <div className="border-b border-slate-200 pb-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-blue-950 uppercase tracking-wide flex items-center gap-2">
                <Eye className="w-4 h-4 text-blue-900 shrink-0" />
                Simulador de Máscara de Capa No Destructiva
              </h4>
              <p className="text-[11px] text-slate-500">
                Pinta en escala de grises para ocultar partes sin destruir nunca los píxeles originales.
              </p>
            </div>
            <button
              onClick={() => setMaskActive(!maskActive)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition shrink-0 ${
                maskActive
                  ? 'bg-blue-900 text-white border-blue-900'
                  : 'bg-rose-100 text-rose-800 border-rose-300'
              }`}
            >
              {maskActive ? 'Máscara Activada (Shift+Clic)' : 'Máscara Desactivada (Original)'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-3 bg-white p-4 rounded-xl border border-slate-200">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-700">Pincel Negro (Ocultar Fondo):</span>
                <span className="font-mono text-xs text-blue-900 font-bold">{maskEraseLevel}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={maskEraseLevel}
                onChange={(e) => setMaskEraseLevel(parseInt(e.target.value))}
                className="w-full accent-blue-900 cursor-pointer"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => setMaskEraseLevel(0)}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-lg font-bold"
                >
                  Pintar Blanco (Revelar todo)
                </button>
                <button
                  onClick={() => setMaskEraseLevel(80)}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-lg font-bold"
                >
                  Pintar Negro (Fundir sujeto)
                </button>
              </div>
            </div>

            <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 text-xs space-y-1.5 text-amber-950">
              <span className="font-bold block">Regla Fundamental:</span>
              <p>
                A diferencia de la goma de borrar, cuando deshabilitas la máscara (botón superior), la imagen vuelve al 100% de su estado original. ¡Cero pérdida destructiva!
              </p>
            </div>
          </div>

          {/* Visual Mask Result */}
          <div className="h-48 bg-slate-900 rounded-xl relative overflow-hidden flex items-center justify-center border border-slate-700">
            {/* Background Layer */}
            <div className="absolute inset-0 bg-gradient-to-r from-amber-700 to-amber-950 flex items-center justify-center">
              <span className="text-amber-200/50 text-2xl font-black uppercase tracking-widest">
                PAISAJE DE FONDO
              </span>
            </div>

            {/* Masked Foreground Subject */}
            <div
              className="absolute inset-0 bg-gradient-to-br from-blue-700 to-indigo-900 flex items-center justify-center transition-all duration-200"
              style={{
                clipPath: maskActive ? `circle(${100 - maskEraseLevel * 0.7}% at 50% 50%)` : 'none',
                opacity: maskActive ? 1 : 0.95,
              }}
            >
              <div className="text-center text-white">
                <span className="text-lg font-black block">SUJETO PRINCIPAL</span>
                <span className="text-[11px] text-amber-300 font-mono block">
                  {maskActive ? `Recorte suave (${maskEraseLevel}% enmascarado)` : 'Original completo sin borrado'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SIMULADOR SESIÓN 4: PALETA 60-30-10 */}
      {session.id === 4 && (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
          <div className="border-b border-slate-200 pb-3">
            <h4 className="font-bold text-xs sm:text-sm text-blue-950 uppercase tracking-wide flex items-center gap-2">
              <Palette className="w-4 h-4 text-blue-900" />
              Simulador de Armonía Cromática 60-30-10
            </h4>
            <p className="text-[11px] text-slate-500">
              Comprueba el balance visual cambiando los tonos dominante, secundario y de acento.
            </p>
          </div>

          {/* Color pickers */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1.5">
              <span className="text-xs font-bold text-blue-950 block">60% Color Dominante</span>
              <p className="text-[10px] text-slate-500">Fondos y atmósferas</p>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={domColor}
                  onChange={(e) => setDomColor(e.target.value)}
                  className="w-10 h-8 rounded border border-slate-300 cursor-pointer"
                />
                <span className="font-mono text-xs font-bold text-slate-800 uppercase">{domColor}</span>
              </div>
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1.5">
              <span className="text-xs font-bold text-blue-950 block">30% Color Secundario</span>
              <p className="text-[10px] text-slate-500">Marcos, tarjetas y soporte</p>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={secColor}
                  onChange={(e) => setSecColor(e.target.value)}
                  className="w-10 h-8 rounded border border-slate-300 cursor-pointer"
                />
                <span className="font-mono text-xs font-bold text-slate-800 uppercase">{secColor}</span>
              </div>
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1.5">
              <span className="text-xs font-bold text-blue-950 block">10% Acento Focal</span>
              <p className="text-[10px] text-slate-500">Botones de acción (CTA)</p>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={accColor}
                  onChange={(e) => setAccColor(e.target.value)}
                  className="w-10 h-8 rounded border border-slate-300 cursor-pointer"
                />
                <span className="font-mono text-xs font-bold text-slate-800 uppercase">{accColor}</span>
              </div>
            </div>
          </div>

          {/* Interactive Poster Mockup */}
          <div
            className="p-6 rounded-2xl shadow-md border border-slate-300 flex flex-col justify-between transition-colors min-h-[220px]"
            style={{ backgroundColor: domColor }}
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold tracking-widest uppercase text-white/90">
                Póster de Marca Personal
              </span>
              <span
                className="px-2.5 py-1 rounded-full text-[10px] font-black text-slate-900 shadow"
                style={{ backgroundColor: accColor }}
              >
                10% ACENTO
              </span>
            </div>

            <div
              className="p-4 rounded-xl border border-white/20 my-4 text-white shadow-md"
              style={{ backgroundColor: secColor }}
            >
              <h5 className="font-bold text-sm mb-1">Estructura Secundaria (30%)</h5>
              <p className="text-xs opacity-90">
                Esta tarjeta absorbe el 30% del peso visual para dar orden a la composición gráfica.
              </p>
            </div>

            <button
              className="self-end px-5 py-2 rounded-xl text-xs font-black shadow-lg uppercase tracking-wider text-slate-950 active:scale-95 transition"
              style={{ backgroundColor: accColor }}
            >
              Explorar Portafolio →
            </button>
          </div>
        </div>
      )}

      {/* SIMULADOR SESIÓN 5: OPERACIONES BOOLEANAS */}
      {session.id === 5 && (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
          <div className="border-b border-slate-200 pb-3 flex justify-between items-center">
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-blue-950 uppercase tracking-wide flex items-center gap-2">
                <Shapes className="w-4 h-4 text-blue-900" />
                Simulador de Operaciones Booleanas Vectoriales (Penpot)
              </h4>
              <p className="text-[11px] text-slate-500">
                Esculpe formas complejas a partir de círculos y rectángulos básicos.
              </p>
            </div>
          </div>

          {/* Boolean Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {[
              { id: 'union', label: 'Unión (Fusionar)', desc: 'Combina ambas figuras en una' },
              { id: 'difference', label: 'Diferencia (Resta)', desc: 'Troquela la figura de arriba' },
              { id: 'intersection', label: 'Intersección', desc: 'Conserva solo la zona común' },
            ].map((op) => (
              <button
                key={op.id}
                onClick={() => setBooleanOp(op.id as any)}
                className={`p-2.5 rounded-xl border text-center transition ${
                  booleanOp === op.id
                    ? 'border-blue-800 bg-blue-900 text-white font-bold shadow-2xs'
                    : 'border-slate-200 bg-white hover:bg-slate-100 text-slate-700'
                }`}
              >
                <span className="block text-xs">{op.label}</span>
                <span className={`text-[10px] block ${booleanOp === op.id ? 'text-amber-300' : 'text-slate-400'}`}>
                  {op.desc}
                </span>
              </button>
            ))}
          </div>

          {/* SVG Boolean Preview */}
          <div className="h-52 bg-slate-900 rounded-2xl flex items-center justify-center p-4 border border-slate-700">
            <svg width="240" height="160" viewBox="0 0 240 160">
              <defs>
                <mask id="diffMask">
                  <rect width="240" height="160" fill="white" />
                  <circle cx="140" cy="80" r="45" fill="black" />
                </mask>
                <clipPath id="intersectClip">
                  <circle cx="140" cy="80" r="45" />
                </clipPath>
              </defs>

              {booleanOp === 'union' && (
                <g fill="#f59e0b" stroke="#ffffff" strokeWidth="2">
                  <circle cx="95" cy="80" r="45" />
                  <circle cx="145" cy="80" r="45" />
                </g>
              )}

              {booleanOp === 'difference' && (
                <g>
                  {/* Base shape with punch hole */}
                  <circle cx="95" cy="80" r="45" fill="#3b82f6" mask="url(#diffMask)" stroke="#ffffff" strokeWidth="2" />
                  {/* Subtle outline of cutter */}
                  <circle cx="140" cy="80" r="45" fill="none" stroke="#f59e0b" strokeDasharray="4" strokeWidth="2" />
                </g>
              )}

              {booleanOp === 'intersection' && (
                <circle cx="95" cy="80" r="45" fill="#10b981" clipPath="url(#intersectClip)" stroke="#ffffff" strokeWidth="2" />
              )}
            </svg>
          </div>
        </div>
      )}

      {/* SIMULADOR SESIÓN 6: CALCULADORA WCAG CONTRASTE */}
      {session.id === 6 && (
        <div className="bg-white/85 border border-sky-100 rounded-2xl p-5 space-y-4 shadow-xs">
          <div className="border-b border-sky-100 pb-3">
            <h4 className="font-bold text-xs sm:text-sm text-slate-800 uppercase tracking-wide flex items-center gap-2">
              <Contrast className="w-4 h-4 text-[#0284c7]" />
              Calculadora Científica de Contraste WCAG 2.1 (Ratio 4.5:1)
            </h4>
            <p className="text-[11px] text-slate-500">
              Algoritmo de luminancia relativa oficial de W3C para validar lectura accesible y universal.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Color Pickers */}
            <div className="bg-slate-50/60 p-4 rounded-xl border border-slate-200/80 space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Color del Texto (Primer Plano):</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                    className="w-12 h-9 rounded border border-sky-200 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                    className="font-mono text-xs p-1.5 border border-sky-200 rounded w-28 uppercase font-bold text-slate-700"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Color del Fondo:</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="w-12 h-9 rounded border border-sky-200 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="font-mono text-xs p-1.5 border border-sky-200 rounded w-28 uppercase font-bold text-slate-700"
                  />
                </div>
              </div>

              {/* Quick Presets */}
              <div className="pt-2 border-t border-sky-100 space-y-1">
                <span className="text-[10px] font-bold text-slate-500">Presets pedagógicos sugeridos:</span>
                <div className="flex gap-1.5 flex-wrap">
                  <button
                    onClick={() => { setFgColor('#ffffff'); setBgColor('#0c4a6e'); }}
                    className="text-[10px] px-2 py-0.5 rounded bg-sky-100/70 hover:bg-sky-200/80 text-sky-900 font-bold"
                  >
                    Lavanda Oscuro/Blanco (Aprobado AA)
                  </button>
                  <button
                    onClick={() => { setFgColor('#ffffff'); setBgColor('#22223b'); }}
                    className="text-[10px] px-2 py-0.5 rounded bg-slate-200 hover:bg-slate-300 text-slate-900 font-bold"
                  >
                    Azul Profundo/Blanco (Excelente AAA)
                  </button>
                  <button
                    onClick={() => { setFgColor('#ffea75'); setBgColor('#ffffff'); }}
                    className="text-[10px] px-2 py-0.5 rounded bg-rose-50 hover:bg-rose-100 text-rose-800 font-bold"
                  >
                    Amarillo/Blanco (Fallo)
                  </button>
                </div>
              </div>
            </div>

            {/* Verdict Box */}
            <div className="bg-slate-50/60 p-4 rounded-xl border border-slate-200/80 flex flex-col justify-between space-y-3">
              <div>
                <span className="text-xs font-bold text-slate-600">Ratio Matemático Calculado:</span>
                <div className="text-3xl font-black text-slate-800 font-mono mt-1">
                  {contrastRatio}:1
                </div>
                <div className={`mt-2 text-xs font-bold p-2.5 rounded-lg border flex items-center gap-2 ${wcagResult.badgeColor}`}>
                  {wcagResult.aaNormal ? (
                    <Check className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{wcagResult.ratingText}</span>
                </div>
              </div>

              <div className="text-[11px] text-slate-500">
                El estándar Nivel AA requiere mínimo <span className="font-bold text-[#0ea5e9]">4.5:1</span> para textos regulares y <span className="font-bold text-[#0ea5e9]">3.0:1</span> para titulares grandes.
              </div>
            </div>
          </div>

          {/* Live Preview Sample */}
          <div
            className="p-5 rounded-2xl text-center shadow border transition-colors"
            style={{ backgroundColor: bgColor, color: fgColor }}
          >
            <h4 className="font-black text-base mb-1">
              Texto de Muestra Accesible (Colegio Bilingüe Ekirayá)
            </h4>
            <p className="text-xs max-w-lg mx-auto opacity-90">
              Diseño Gráfico & Marca Personal · La accesibilidad asegura que todo estudiante y usuario pueda interactuar con nitidez visual.
            </p>
          </div>
        </div>
      )}

      {/* SIMULADOR SESIÓN 7: TIPOGRAFÍA & TEST 2 METROS */}
      {session.id === 7 && (
        <div className="bg-sky-50/60 border border-sky-200 rounded-2xl p-5 space-y-4 shadow-xs">
          <div className="border-b border-sky-200 pb-3">
            <h4 className="font-bold text-xs sm:text-sm text-[#0c4a6e] uppercase tracking-wide flex items-center gap-2">
              <Type className="w-4 h-4 text-[#0284c7]" />
              Simulador de Jerarquía Tipográfica & Test de los 2 Metros
            </h4>
            <p className="text-[11px] text-stone-500">
              Valida que el titular sea legible en 3 segundos a distancia de visualización real.
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-sky-200 space-y-2">
            <div className="flex justify-between items-center text-xs font-bold text-stone-700">
              <span>Distancia Simulada del Espectador:</span>
              <span className="font-mono text-[#0369a1] font-bold">{fontDistance === 0 ? 'En pantalla (0m)' : `${fontDistance} metros de distancia`}</span>
            </div>
            <input
              type="range"
              min="0"
              max="3"
              step="0.5"
              value={fontDistance}
              onChange={(e) => setFontDistance(parseFloat(e.target.value))}
              className="w-full accent-[#0284c7] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-400">
              <span>0 Metros</span>
              <span>1 Metro</span>
              <span className="font-bold text-[#0369a1]">2 Metros (Prueba Oficial)</span>
              <span>3 Metros</span>
            </div>
          </div>

          {/* Typographic Layout with Simulated Distance Blur */}
          <div
            className="bg-white p-6 rounded-2xl border border-sky-200 shadow-sm transition-all duration-200 space-y-3"
            style={{
              filter: fontDistance > 0 ? `blur(${fontDistance * 1.2}px)` : 'none',
              transform: `scale(${1 - fontDistance * 0.08})`,
            }}
          >
            <div className="border-b border-sky-100 pb-2">
              <span className="text-[10px] font-black uppercase text-[#0284c7] tracking-widest">
                Nivel 1 · Titular Principal (&gt;36pt)
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0c4a6e] tracking-tight">
                INNOVACIÓN & MARCA PERSONAL
              </h2>
            </div>

            <div>
              <span className="text-[10px] font-black uppercase text-[#0369a1] tracking-wider">
                Nivel 2 · Subtítulo de Sección (18-24pt)
              </span>
              <h3 className="text-base font-bold text-stone-800">
                Cuaderno Virtual de Campo para la Educación Secundaria Ekirayá
              </h3>
            </div>

            <div>
              <span className="text-[10px] font-black uppercase text-stone-500 tracking-wider">
                Nivel 3 · Cuerpo de Texto (11-14pt)
              </span>
              <p className="text-xs text-stone-600 leading-relaxed">
                El dominio armónico de la forma, la tipografía y el color transforma una idea abstracta en un proyecto memorable para la comunidad educativa.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SIMULADOR SESIÓN 8: RETO DE IMAGEN, MARCA & MINI WEBSITE */}
      {session.id === 8 && (
        <div className="bg-[#f8fafc] border border-sky-100 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xs">
          <div className="border-b border-sky-100 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-slate-800 uppercase tracking-wide flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#0284c7]" />
                Arquitecto del Reto Final: Imagen, Marca Personal & Mini Website
              </h4>
              <p className="text-[11px] text-slate-500">
                Define las características de tu marca, valida tu maqueta web responsiva y revisa las herramientas obligatorias.
              </p>
            </div>
            <div className="flex items-center gap-1 bg-white border border-sky-100 rounded-xl p-0.5 shrink-0">
              <button
                type="button"
                onClick={() => setChallengeView('desktop')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition ${
                  challengeView === 'desktop' ? 'bg-[#0284c7] text-white' : 'text-slate-600 hover:bg-sky-50'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Escritorio</span>
              </button>
              <button
                type="button"
                onClick={() => setChallengeView('mobile')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition ${
                  challengeView === 'mobile' ? 'bg-[#0284c7] text-white' : 'text-slate-600 hover:bg-sky-50'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Móvil</span>
              </button>
            </div>
          </div>

          {/* Controles rápidos de Marca + Logo + Paleta */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-white p-3 rounded-xl border border-sky-100 space-y-1.5">
              <label className="text-[10px] font-bold uppercase text-slate-500 block">
                Nombre de tu Marca
              </label>
              <input
                type="text"
                value={challengeBrand}
                onChange={(e) => setChallengeBrand(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#0284c7]"
              />
            </div>

            <div className="bg-white p-3 rounded-xl border border-sky-100 space-y-1.5">
              <label className="text-[10px] font-bold uppercase text-slate-500 block">
                Eslogan / Propuesta de Valor
              </label>
              <input
                type="text"
                value={challengeSlogan}
                onChange={(e) => setChallengeSlogan(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:border-[#0284c7]"
              />
            </div>

            <div className="bg-white p-3 rounded-xl border border-sky-100 space-y-1.5">
              <label className="text-[10px] font-bold uppercase text-slate-500 block">
                Estructura del Logo (Penpot)
              </label>
              <div className="grid grid-cols-3 gap-1">
                {(['monograma', 'isotipo', 'imagotipo'] as const).map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setChallengeLogoStyle(style)}
                    className={`py-1.5 px-1 rounded-lg text-[10px] font-bold capitalize border transition ${
                      challengeLogoStyle === style
                        ? 'bg-[#0ea5e9] text-white border-[#0ea5e9]'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-sky-50'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Mini Website Live Mockup */}
          <div className="flex justify-center">
            <div
              className={`bg-white border border-sky-200 rounded-2xl overflow-hidden shadow-sm transition-all duration-200 ${
                challengeView === 'mobile' ? 'w-full max-w-[320px]' : 'w-full'
              }`}
            >
              {/* Browser top bar */}
              <div className="bg-slate-100 border-b border-slate-200 px-3 py-1.5 flex items-center justify-between text-[10px] text-slate-500">
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-rose-300" />
                  <span className="w-2 h-2 rounded-full bg-amber-300" />
                  <span className="w-2 h-2 rounded-full bg-emerald-300" />
                </div>
                <span className="font-mono truncate max-w-[180px]">
                  https://{(challengeBrand || 'mimarca').toLowerCase().replace(/[^a-z0-9]/g, '')}.my.canva.site
                </span>
                <span className="font-bold text-[#0284c7] uppercase">{challengeView}</span>
              </div>

              {/* Navbar */}
              <div className="px-3 sm:px-4 py-2.5 border-b border-slate-100 flex items-center justify-between gap-2 bg-[#f8fafc] flex-wrap">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-[#0284c7] text-white flex items-center justify-center font-black text-[11px] shrink-0">
                    {challengeLogoStyle === 'monograma'
                      ? (challengeBrand || 'M').slice(0, 2).toUpperCase()
                      : challengeLogoStyle === 'isotipo'
                      ? '◆'
                      : '✦'}
                  </div>
                  {challengeLogoStyle !== 'isotipo' && (
                    <span className="font-black text-xs text-slate-800 truncate max-w-[130px] sm:max-w-none">
                      {challengeBrand || 'Mi Marca'}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-500 shrink-0">
                  <span>Inicio</span>
                  {challengeView === 'desktop' && (
                    <>
                      <span className="hidden sm:inline">Marca</span>
                      <span className="hidden sm:inline">Portafolio</span>
                    </>
                  )}
                  <span className="px-2 py-0.5 rounded-md bg-[#0ea5e9] text-white font-bold">Contacto</span>
                </div>
              </div>

              {/* Hero + 4 Sections */}
              <div className="p-4 space-y-3 bg-gradient-to-br from-[#f0f9ff] via-white to-[#f8fafc]">
                <div className="text-center space-y-1.5 py-2">
                  <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-sky-100 text-sky-800">
                    Sección 1 · Hero Portada
                  </span>
                  <h5 className="text-base sm:text-lg font-black text-slate-800 leading-tight">
                    {challengeBrand || 'Tu Marca Personal'}
                  </h5>
                  <p className="text-[11px] text-slate-600 max-w-md mx-auto">
                    {challengeSlogan || 'Propuesta de valor clara y memorable'}
                  </p>
                </div>

                <div className={`grid gap-2 ${challengeView === 'mobile' ? 'grid-cols-1' : 'grid-cols-3'}`}>
                  <div className="bg-white/90 border border-sky-100 rounded-xl p-2.5 text-[10px]">
                    <strong className="text-[#0284c7] block mb-0.5">2 · Identidad & Paleta</strong>
                    <span className="text-slate-500 block mb-1.5">Regla 60-30-10 + WCAG ≥ 4.5:1</span>
                    <div className="flex gap-1">
                      <span className="h-3 flex-1 rounded bg-[#f8fafc] border border-slate-200" title="60%" />
                      <span className="h-3 w-8 rounded bg-[#0284c7]" title="30%" />
                      <span className="h-3 w-5 rounded bg-[#0ea5e9]" title="10%" />
                    </div>
                  </div>

                  <div className="bg-white/90 border border-sky-100 rounded-xl p-2.5 text-[10px]">
                    <strong className="text-[#0284c7] block mb-0.5">3 · Portafolio Visual</strong>
                    <span className="text-slate-500">Logo .SVG (Penpot) + Póster/Banner .PNG (Photopea)</span>
                  </div>

                  <div className="bg-white/90 border border-sky-100 rounded-xl p-2.5 text-[10px]">
                    <strong className="text-emerald-700 block mb-0.5">4 · Contacto & Dossier</strong>
                    <span className="text-slate-500">Datos de contacto, créditos de fotos y enlace público</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Matriz de Herramientas y Características del Reto */}
          <div className="bg-white border border-sky-100 rounded-2xl p-3.5 space-y-2">
            <h5 className="font-bold text-xs text-slate-800 uppercase tracking-wider">
              Matriz de Herramientas y Características del Reto Final
            </h5>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
              <div className="p-2.5 rounded-xl bg-sky-50/60 border border-sky-100">
                <strong className="text-sky-900 block">1. Logotipo → Penpot.app (.SVG)</strong>
                <span className="text-slate-600">Operaciones booleanas, versión a color y B/N legible a 16px, fondo transparente.</span>
              </div>
              <div className="p-2.5 rounded-xl bg-rose-50/60 border border-rose-100">
                <strong className="text-rose-900 block">2. Imágenes → Photopea.com (.PSD + .PNG)</strong>
                <span className="text-slate-600">Capas ordenadas, máscaras no destructivas y resolución nítida (1080×1080 / 1920×1080).</span>
              </div>
              <div className="p-2.5 rounded-xl bg-amber-50/60 border border-amber-100">
                <strong className="text-amber-900 block">3. Colores y Tipografía → 60-30-10 & WCAG</strong>
                <span className="text-slate-600">3 códigos HEX fijos con contraste ≥ 4.5:1 y máximo 2 familias tipográficas jerarquizadas.</span>
              </div>
              <div className="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-100">
                <strong className="text-emerald-900 block">4. Mini Website → Canva Websites</strong>
                <span className="text-slate-600">Sitio web de 4 secciones adaptado a escritorio/móvil con URL registrada en Bitácora.</span>
              </div>
            </div>
          </div>

          {/* Dossier A4 CTA */}
          <div className="bg-gradient-to-r from-[#f0f9ff] via-[#f8fafc] to-[#f0f9ff] border border-sky-200 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <span className="text-[10px] bg-sky-100 text-sky-900 px-2.5 py-0.5 rounded-full font-black uppercase tracking-wider border border-sky-200 inline-flex items-center gap-1">
                <FileCheck2 className="w-3 h-3 text-[#0284c7]" />
                Entrega Oficial de Portafolio
              </span>
              <h3 className="text-sm sm:text-base font-black text-slate-800 tracking-tight">
                Dossier Oficial de Marca, Website y Certificación A4
              </h3>
              <p className="text-xs text-slate-600 max-w-lg leading-relaxed">
                Consolida tu marca, paleta 60-30-10, 8 sesiones completadas y los 3 checkpoints docentes (CP-1, CP-2, CP-3) en PDF.
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenDossierModal}
              className="px-5 py-2.5 bg-gradient-to-r from-[#0ea5e9] to-[#7dd3fc] hover:opacity-90 text-white font-black rounded-xl text-xs sm:text-sm flex items-center gap-2 shadow-sm transition active:scale-95 shrink-0"
            >
              <Printer className="w-4 h-4" />
              <span>Ver y Exportar Dossier en PDF</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
