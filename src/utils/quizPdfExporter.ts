import { jsPDF } from 'jspdf';
import { QuizQuestion, SessionData } from '../types';

export type QuizPdfMode = 'blank' | 'results';

export interface ExportQuizPdfOptions {
  session: SessionData;
  questions: QuizQuestion[];
  mode: QuizPdfMode;
  studentName?: string;
  brandName?: string;
  selectedAnswers?: number[];
  score?: number;
  passed?: boolean;
}

function cleanPdfText(input: string): string {
  return (input || '')
    .replace(/[✓✔]/g, '[OK]')
    .replace(/[⚠]/g, '[!]')
    .replace(/[•·]/g, '-')
    .replace(/[—–]/g, '-')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/…/g, '...')
    .replace(/→/g, '->')
    .replace(/≥/g, '>=')
    .replace(/≤/g, '<=')
    .replace(/×/g, 'x')
    .replace(/[^\x20-\xFF\n]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function exportQuizToPdf({
  session,
  questions,
  mode,
  studentName = 'Estudiante Ekirayá',
  brandName = 'Mi Marca Personal 2025',
  selectedAnswers = [],
  score = 0,
  passed = false,
}: ExportQuizPdfOptions): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
  const margin = 16; // 16mm left & right
  const contentWidth = pageWidth - margin * 2; // 178mm
  const bottomFloor = pageHeight - 20; // 277mm (leaves 20mm for footer)
  let y = 16;

  // Always set exact font & size BEFORE splitTextToSize so glyph width calculation is 100% accurate
  const wrapText = (
    text: string,
    fontStyle: 'normal' | 'bold' | 'italic' | 'bolditalic',
    fontSize: number,
    maxWidth: number
  ): string[] => {
    doc.setFont('helvetica', fontStyle);
    doc.setFontSize(fontSize);
    return doc.splitTextToSize(cleanPdfText(text), maxWidth);
  };

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > bottomFloor) {
      doc.addPage();
      y = 16;
    }
  };

  // ==========================================================
  // 1. HEADER BANNER (Altura dinámica, cero desbordamiento)
  // ==========================================================
  const headerInnerWidth = contentWidth - 10; // 168mm
  const instLines = wrapText(
    'COLEGIO BILINGÜE EKIRAYÁ - EVALUACIÓN DE SESIÓN',
    'bold',
    11,
    headerInnerWidth
  );
  const sessTitleLines = wrapText(session.title, 'bold', 9.5, headerInnerWidth);
  const subtitleLines = wrapText(
    `Eje Temático: ${session.subtitle}`,
    'normal',
    8.2,
    headerInnerWidth
  );

  const instLH = 5;
  const sessLH = 4.4;
  const subLH = 4;
  const headerHeight =
    5 +
    instLines.length * instLH +
    1.5 +
    sessTitleLines.length * sessLH +
    1.5 +
    subtitleLines.length * subLH +
    5;

  doc.setFillColor(244, 241, 252);
  doc.setDrawColor(216, 208, 245);
  doc.roundedRect(margin, y, contentWidth, headerHeight, 3, 3, 'FD');

  let hy = y + 6.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(51, 65, 85);
  doc.text(instLines, margin + 5, hy);
  hy += instLines.length * instLH + 1.2;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(120, 98, 214);
  doc.text(sessTitleLines, margin + 5, hy);
  hy += sessTitleLines.length * sessLH + 1;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(100, 116, 139);
  doc.text(subtitleLines, margin + 5, hy);

  y += headerHeight + 5;

  // ==========================================================
  // 2. METADATA BOX (2 columnas estrictas sin superposición)
  // ==========================================================
  const colGap = 6;
  const leftColW = 104;
  const rightColW = contentWidth - 8 - leftColW - colGap; // 60mm
  const leftX = margin + 4;
  const rightX = leftX + leftColW + colGap;
  const dateStr = new Date().toLocaleDateString('es-CO');

  if (mode === 'blank') {
    const left1 = wrapText('Estudiante: ______________________________________', 'bold', 8.5, leftColW);
    const left2 = wrapText('Curso / Grupo: ___________________', 'bold', 8.5, leftColW);
    const right1 = wrapText(`Fecha: ${dateStr}`, 'bold', 8.5, rightColW);
    const right2 = wrapText(`Herramienta: ${session.tool}`, 'normal', 8.2, rightColW);

    const leftH = left1.length * 4.4 + 2.5 + left2.length * 4.4;
    const rightH = right1.length * 4.4 + 2.5 + right2.length * 4.4;
    const metaHeight = Math.max(leftH, rightH) + 8;

    doc.setFillColor(253, 250, 248);
    doc.setDrawColor(236, 224, 218);
    doc.roundedRect(margin, y, contentWidth, metaHeight, 2.5, 2.5, 'FD');

    let ly = y + 6;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(left1, leftX, ly);
    ly += left1.length * 4.4 + 2.5;
    doc.text(left2, leftX, ly);

    let ry = y + 6;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(right1, rightX, ry);
    ry += right1.length * 4.4 + 2.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.text(right2, rightX, ry);

    y += metaHeight + 5;
  } else {
    const left1 = wrapText(`Estudiante: ${studentName}`, 'bold', 8.5, leftColW);
    const left2 = wrapText(`Proyecto de Marca: ${brandName}`, 'normal', 8.5, leftColW);
    const right1 = wrapText(`Fecha: ${dateStr}`, 'bold', 8.5, rightColW);
    const pillText = cleanPdfText(`Puntaje: ${score}% (${passed ? 'APROBADO' : 'REPASAR'})`);
    const pillLines = wrapText(pillText, 'bold', 8, rightColW - 4);
    const pillH = Math.max(7.5, pillLines.length * 4 + 3);

    const leftH = left1.length * 4.4 + 2.5 + left2.length * 4.4;
    const rightH = right1.length * 4.4 + 2 + pillH;
    const metaHeight = Math.max(leftH, rightH) + 8;

    doc.setFillColor(253, 250, 248);
    doc.setDrawColor(236, 224, 218);
    doc.roundedRect(margin, y, contentWidth, metaHeight, 2.5, 2.5, 'FD');

    let ly = y + 6;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(left1, leftX, ly);
    ly += left1.length * 4.4 + 2.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(left2, leftX, ly);

    let ry = y + 6;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(right1, rightX, ry);
    ry += right1.length * 4.4 + 1.5;

    if (passed) {
      doc.setFillColor(220, 247, 232);
      doc.setTextColor(22, 101, 52);
    } else {
      doc.setFillColor(254, 235, 232);
      doc.setTextColor(153, 27, 27);
    }
    doc.roundedRect(rightX, ry, rightColW, pillH, 1.8, 1.8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(pillLines, rightX + rightColW / 2, ry + 4.8, { align: 'center' });

    y += metaHeight + 5;
  }

  // ==========================================================
  // 3. INSTRUCTIONS LINE (Wrapped strictly to contentWidth)
  // ==========================================================
  const instrText =
    mode === 'blank'
      ? 'Instrucciones: Lee cuidadosamente cada pregunta y marca con una X el recuadro de la única opción correcta.'
      : 'Informe de Evidencia (Intento Único): Revisa tus respuestas marcadas frente a la clave oficial y su retroalimentación pedagógica.';
  const instrLines = wrapText(instrText, 'italic', 8.5, contentWidth);
  ensureSpace(instrLines.length * 4.2 + 4);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(instrLines, margin, y);
  y += instrLines.length * 4.2 + 4;

  // ==========================================================
  // 4. QUESTIONS & OPTIONS (Márgenes y saltos garantizados)
  // ==========================================================
  const questionTextMaxW = contentWidth - 8; // 170mm inside left accent padding
  const badgeColW = 11; // Dedicated left column for ( ) / OK / X / *
  const optionTextX = margin + 4 + badgeColW; // 31mm
  const optionTextMaxW = contentWidth - 4 - badgeColW - 4; // 159mm

  questions.forEach((item, qIdx) => {
    const typeLabel =
      item.type === 'boolean'
        ? 'Verdadero / Falso'
        : item.type === 'case'
        ? 'Análisis de Caso'
        : 'Selección Múltiple';

    const qLines = wrapText(
      `${qIdx + 1}. [${typeLabel}] ${item.q}`,
      'bold',
      9.5,
      questionTextMaxW
    );

    const studentChoice = selectedAnswers[qIdx];

    // Pre-measure every option using its EXACT render font style & size
    const preparedOptions = item.options.map((opt, optIdx) => {
      const letter = String.fromCharCode(65 + optIdx);
      const isCorrectOpt = optIdx === item.correct;
      const isChosenOpt = studentChoice === optIdx;

      let marker = '[ ]';
      let fontStyle: 'normal' | 'bold' = 'normal';
      let color: [number, number, number] = [51, 65, 85];

      if (mode === 'results') {
        if (isCorrectOpt && isChosenOpt) {
          marker = '[OK]';
          fontStyle = 'bold';
          color = [21, 128, 61];
        } else if (isChosenOpt && !isCorrectOpt) {
          marker = '[X]';
          fontStyle = 'bold';
          color = [190, 18, 60];
        } else if (isCorrectOpt) {
          marker = '[*]';
          fontStyle = 'bold';
          color = [21, 128, 61];
        } else {
          marker = '[ ]';
          fontStyle = 'normal';
          color = [100, 116, 139];
        }
      }

      const lines = wrapText(`${letter}. ${opt}`, fontStyle, 8.8, optionTextMaxW);
      return { marker, fontStyle, color, lines };
    });

    const firstOptionH = preparedOptions[0]
      ? preparedOptions[0].lines.length * 4.3 + 2
      : 6;

    // Ensure at least question + first option fit together so question is never orphaned
    ensureSpace(qLines.length * 4.6 + 4 + firstOptionH);

    // Subtle divider line above question (except first)
    if (qIdx > 0) {
      doc.setDrawColor(232, 228, 240);
      doc.line(margin, y, pageWidth - margin, y);
      y += 4;
    }

    // Left purple accent bar for question title
    const qBlockH = qLines.length * 4.6;
    doc.setFillColor(147, 129, 255);
    doc.rect(margin, y - 3.2, 1.4, qBlockH + 0.5, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    doc.text(qLines, margin + 4, y);
    y += qBlockH + 2.5;

    // Render each option strictly inside right margin
    preparedOptions.forEach((optData) => {
      const optH = optData.lines.length * 4.3 + 1.8;
      ensureSpace(optH + 1);

      doc.setFont('helvetica', optData.fontStyle);
      doc.setFontSize(8.8);
      doc.setTextColor(optData.color[0], optData.color[1], optData.color[2]);

      doc.text(optData.marker, margin + 4, y);
      doc.text(optData.lines, optionTextX, y);
      y += optH;
    });

    // Explanation box in results mode
    if (mode === 'results') {
      const expMaxW = contentWidth - 14; // 164mm
      const expLines = wrapText(`Explicación: ${item.explanation}`, 'normal', 8.2, expMaxW);
      const boxH = expLines.length * 4.1 + 5.5;
      ensureSpace(boxH + 4);

      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(margin + 3, y, contentWidth - 6, boxH, 1.8, 1.8, 'FD');

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(71, 85, 105);
      doc.text(expLines, margin + 6.5, y + 4.5);
      y += boxH + 4;
    } else {
      y += 3.5;
    }
  });

  if (mode === 'results') {
    const legendLines = wrapText(
      'Leyenda: [OK] Acierto del estudiante | [*] Respuesta correcta esperada | [X] Selección incorrecta',
      'italic',
      8,
      contentWidth
    );
    ensureSpace(legendLines.length * 4 + 6);
    y += 2;
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(legendLines, margin, y);
  }

  // ==========================================================
  // 5. FOOTERS IN EVERY PAGE ("Página X de Y" sin desbordar)
  // ==========================================================
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(230, 224, 240);
    doc.line(margin, pageHeight - 15, pageWidth - margin, pageHeight - 15);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(120, 125, 140);

    const footerLeft = cleanPdfText(
      `Colegio Bilingüe Ekirayá - Tecnología e Innovación CV-1.1 | ${session.title}`
    );
    const leftLines = doc.splitTextToSize(footerLeft, contentWidth - 32);
    doc.text(leftLines[0] || '', margin, pageHeight - 10);

    doc.text(cleanPdfText(`Página ${p} de ${totalPages}`), pageWidth - margin, pageHeight - 10, {
      align: 'right',
    });
  }

  const suffix = mode === 'blank' ? 'Evaluacion_Imprimir' : 'Informe_Resultados';
  doc.save(`Quiz_Sesion_${session.id}_${suffix}_Ekiraya.pdf`);
}
