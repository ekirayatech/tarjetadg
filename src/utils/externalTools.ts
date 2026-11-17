export interface ExternalToolAction {
  id: string;
  label: string;
  url: string;
  description: string;
}

export const SESSION_EXTERNAL_TOOLS: Record<number, ExternalToolAction[]> = {
  1: [
    {
      id: 'photopea',
      label: 'Photopea.com',
      url: 'https://www.photopea.com',
      description: 'Análisis raster y zoom 800% sobre mapa de bits',
    },
    {
      id: 'penpot',
      label: 'Penpot.app',
      url: 'https://penpot.app',
      description: 'Trazado vectorial SVG y comprobación al 1200%',
    },
  ],
  2: [
    {
      id: 'photopea',
      label: 'Photopea.com',
      url: 'https://www.photopea.com',
      description: 'Organización de capas, opacidad y modos Multiplicar / Trama',
    },
  ],
  3: [
    {
      id: 'photopea',
      label: 'Photopea.com',
      url: 'https://www.photopea.com',
      description: 'Máscaras de capa no destructivas y ajustes vinculados',
    },
  ],
  4: [
    {
      id: 'photopea',
      label: 'Photopea.com',
      url: 'https://www.photopea.com',
      description: 'Composición de póster 1080×1080px con regla 60-30-10',
    },
    {
      id: 'unsplash',
      label: 'Unsplash (Fotos Libres)',
      url: 'https://unsplash.com',
      description: 'Banco de fotografías libres de derechos para atribución',
    },
  ],
  5: [
    {
      id: 'penpot',
      label: 'Penpot.app',
      url: 'https://penpot.app',
      description: 'Construcción de isotipo vectorial con operaciones booleanas',
    },
  ],
  6: [
    {
      id: 'canva',
      label: 'Canva.com',
      url: 'https://www.canva.com',
      description: 'Diagramación con regla de tercios y ajuste de contraste',
    },
  ],
  7: [
    {
      id: 'canva',
      label: 'Canva.com',
      url: 'https://www.canva.com',
      description: 'Ensamble final del póster, isotipo SVG y jerarquía tipográfica',
    },
  ],
  8: [
    {
      id: 'penpot',
      label: 'Penpot.app (Logo SVG)',
      url: 'https://penpot.app',
      description: 'Ajustar y exportar el logotipo final en formato vectorial .SVG',
    },
    {
      id: 'photopea',
      label: 'Photopea (Imágenes)',
      url: 'https://www.photopea.com',
      description: 'Exportar banners y piezas gráficas optimizadas para la web',
    },
    {
      id: 'canva',
      label: 'Canva (Mini Website)',
      url: 'https://www.canva.com',
      description: 'Construir y publicar el sitio web de marca personal integrando logo y paleta',
    },
    {
      id: 'drive',
      label: 'Google Drive',
      url: 'https://drive.google.com',
      description: 'Respaldar archivos .PSD, .SVG, enlace del website y PDFs de evidencia',
    },
  ],
};

export function resolveStepExternalUrl(toolName: string): { label: string; url: string } | null {
  const lower = (toolName || '').toLowerCase();
  if (lower.includes('photopea')) {
    return { label: 'Abrir Photopea en pestaña aparte', url: 'https://www.photopea.com' };
  }
  if (lower.includes('penpot')) {
    return { label: 'Abrir Penpot en pestaña aparte', url: 'https://penpot.app' };
  }
  if (lower.includes('canva')) {
    return { label: 'Abrir Canva en pestaña aparte', url: 'https://www.canva.com' };
  }
  if (lower.includes('drive')) {
    return { label: 'Abrir Google Drive en pestaña aparte', url: 'https://drive.google.com' };
  }
  return null;
}
