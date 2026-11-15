// WCAG 2.1 Contrast Ratio Calculator

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const cleanHex = hex.replace('#', '');
  if (cleanHex.length === 3) {
    const r = parseInt(cleanHex[0] + cleanHex[0], 16);
    const g = parseInt(cleanHex[1] + cleanHex[1], 16);
    const b = parseInt(cleanHex[2] + cleanHex[2], 16);
    return { r, g, b };
  } else if (cleanHex.length === 6) {
    const r = parseInt(cleanHex.substring(0, 2), 16);
    const g = parseInt(cleanHex.substring(2, 4), 16);
    const b = parseInt(cleanHex.substring(4, 6), 16);
    return { r, g, b };
  }
  return null;
}

function getRelativeLuminance(rgb: { r: number; g: number; b: number }): number {
  const rs = rgb.r / 255;
  const gs = rgb.g / 255;
  const bs = rgb.b / 255;

  const r = rs <= 0.03928 ? rs / 12.92 : Math.pow((rs + 0.055) / 1.055, 2.4);
  const g = gs <= 0.03928 ? gs / 12.92 : Math.pow((gs + 0.055) / 1.055, 2.4);
  const b = bs <= 0.03928 ? bs / 12.92 : Math.pow((bs + 0.055) / 1.055, 2.4);

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function calculateContrastRatio(colorA: string, colorB: string): number {
  const rgbA = hexToRgb(colorA);
  const rgbB = hexToRgb(colorB);

  if (!rgbA || !rgbB) return 1;

  const lumA = getRelativeLuminance(rgbA);
  const lumB = getRelativeLuminance(rgbB);

  const brightest = Math.max(lumA, lumB);
  const darkest = Math.min(lumA, lumB);

  const ratio = (brightest + 0.05) / (darkest + 0.05);
  return Number(ratio.toFixed(2));
}

export function getWcagLevel(ratio: number): {
  aaNormal: boolean;
  aaLarge: boolean;
  aaaNormal: boolean;
  ratingText: string;
  badgeColor: string;
} {
  const aaNormal = ratio >= 4.5;
  const aaLarge = ratio >= 3.0;
  const aaaNormal = ratio >= 7.0;

  let ratingText = 'Insuficiente (Falla WCAG)';
  let badgeColor = 'bg-rose-100 text-rose-800 border-rose-300';

  if (aaaNormal) {
    ratingText = 'Excelente (Pasa WCAG AAA)';
    badgeColor = 'bg-emerald-100 text-emerald-800 border-emerald-300';
  } else if (aaNormal) {
    ratingText = 'Aprobado (Pasa WCAG AA - Mínimo exigido)';
    badgeColor = 'bg-blue-100 text-blue-800 border-blue-300';
  } else if (aaLarge) {
    ratingText = 'Solo válido para textos grandes (>18pt)';
    badgeColor = 'bg-amber-100 text-amber-800 border-amber-300';
  }

  return { aaNormal, aaLarge, aaaNormal, ratingText, badgeColor };
}
