import { QuizQuestion, SessionExercises, SessionSlide } from '../types';

export interface SessionSupplement {
  extraSlide: SessionSlide;
  slideExtras: Record<number, { keyExample: string; commonMistake: string }>;
  exercises: SessionExercises;
  quizQuestions: QuizQuestion[];
}

export const sessionSupplements: Record<number, SessionSupplement> = {
  // =========================================================================
  // SESIÓN 1: PÍXELES VS. VECTORES
  // =========================================================================
  1: {
    slideExtras: {
      0: {
        keyExample: 'Una foto tomada con celular de 12 MP tiene 4000 × 3000 píxeles. Si la imprimes en una valla de 4 metros sin escalar, cada píxel mediría varios milímetros y se vería borrosa.',
        commonMistake: 'Descargar una miniatura pequeña de Google (300 px) y estirarla para cubrir una diapositiva o póster completo.'
      },
      1: {
        keyExample: 'El escudo del Colegio Ekirayá en formato SVG pesa menos de 15 KB y se ve igual de perfecto en un carné estudiantil que en una pancarta de 5 metros.',
        commonMistake: 'Creer que convertir un archivo JPG a SVG automáticamente lo vuelve vectorial; en realidad requiere trazado con nodos.'
      },
      2: {
        keyExample: 'Un póster profesional combina ambos mundos: fotografía rasterizada editada en Photopea + logotipo y textos vectoriales en Penpot o Canva.',
        commonMistake: 'Diseñar el logotipo de una marca personal en un lienzo de 200 × 200 px usando solo pinceles raster.'
      }
    },
    extraSlide: {
      title: '4. Resolución DPI / PPI y Preparación de Lienzo',
      content: 'Además del formato, todo diseñador debe configurar la densidad de píxeles correcta según el destino final de su obra.',
      bullets: [
        '72 PPI (Píxeles por Pulgada): Estándar ligero para pantallas, redes sociales, web y presentaciones digitales.',
        '300 DPI (Puntos por Pulgada): Exigencia profesional para impresión nítida en papel, revistas, afiches y carnés.',
        'Relación de Aspecto: Cuadrado (1:1 = 1080×1080 px), Vertical Stories (9:16 = 1080×1920 px), Carta A4.'
      ],
      tipNote: 'Antes de iniciar cualquier proyecto en Photopea o Canva, define primero si se verá en pantalla o se imprimirá en papel.',
      keyExample: 'Un póster tamaño A4 para imprimir a 300 DPI requiere 2480 × 3508 píxeles para que los textos no salgan dentados.',
      commonMistake: 'Trabajar todo un proyecto a 72 DPI en tamaño diminuto y notar al final que sale borroso al imprimir.'
    },
    exercises: {
      flipCards: [
        {
          id: 'fc1_1',
          frontTitle: 'Píxel (Picture Element)',
          frontHint: 'Toca para descubrir la unidad mínima raster',
          backTitle: 'Celda cuadrada de color fijo',
          backDetail: 'Es el bloque elemental de las fotografías digitales. Almacena valores numéricos RGB.',
          example: 'Una imagen Full HD contiene 1920 × 1080 = 2.073.600 píxeles.'
        },
        {
          id: 'fc1_2',
          frontTitle: 'Curva Bézier & Nodos',
          frontHint: 'Base matemática del dibujo vectorial',
          backTitle: 'Trazado por coordenadas y tangentes',
          backDetail: 'Permite dibujar líneas rectas y curvas suaves mediante puntos de ancla y manejadores.',
          example: 'Las fuentes tipográficas e iconos SVG usan curvas Bézier.'
        },
        {
          id: 'fc1_3',
          frontTitle: 'Interpolación / Pixelado',
          frontHint: '¿Qué pasa al estirar una foto pequeña?',
          backTitle: 'Pérdida de nitidez al ampliar',
          backDetail: 'El programa intenta adivinar colores intermedios entre píxeles existentes, creando bordes borrosos.',
          example: 'Ampliar una foto de perfil de 150px al tamaño de un afiche.'
        },
        {
          id: 'fc1_4',
          frontTitle: '300 DPI vs 72 PPI',
          frontHint: 'Densidad para papel vs pantalla',
          backTitle: 'Resolución de salida profesional',
          backDetail: '300 DPI concentra muchos puntos para papel impreso; 72 PPI optimiza peso para web.',
          example: 'Tu Dossier A4 se exporta en alta calidad mientras un banner web usa 72 PPI.'
        }
      ],
      matchTitle: 'Empareja cada concepto con su definición técnica',
      matchInstruction: 'Selecciona primero un término de la columna izquierda y luego haz clic en su pareja de la derecha.',
      matchPairs: [
        { id: 'm1_1', left: 'Formato SVG', right: 'Vector escalable ideal para logotipos e iconos web' },
        { id: 'm1_2', left: 'Mapa de Bits (JPG/PNG)', right: 'Matriz fija de píxeles ideal para fotografías' },
        { id: 'm1_3', left: '300 DPI', right: 'Densidad recomendada para impresión nítida en papel' },
        { id: 'm1_4', left: 'Curva Bézier', right: 'Ecuación matemática controlada por nodos y manejadores' }
      ],
      classifyTitle: 'Clasificador de Formatos: ¿Raster o Vector?',
      classifyInstruction: 'Asigna cada caso real de diseño al motor gráfico que le corresponde.',
      categoryA: 'Gráfico Raster (Photopea)',
      categoryB: 'Gráfico Vectorial (Penpot)',
      classifyItems: [
        { id: 'cl1_1', label: 'Retoque fotográfico de un retrato escolar con iluminación natural', category: 'A', feedback: 'Las fotografías tienen millones de transiciones de luz y color que requieren píxeles (Raster).' },
        { id: 'cl1_2', label: 'Isotipo minimalista que irá bordado en uniforme y en valla de 5 metros', category: 'B', feedback: 'Un logo necesita escalar a cualquier tamaño físico sin perder definición (Vector).' },
        { id: 'cl1_3', label: 'Icono de menú en SVG de apenas 4 KB para una aplicación móvil', category: 'B', feedback: 'La iconografía de interfaz se construye en vectores SVG por su nitidez y mínimo peso.' },
        { id: 'cl1_4', label: 'Textura realista de acuarela y papel envejecido para fondo de póster', category: 'A', feedback: 'Las texturas orgánicas complejas se trabajan mejor en mapas de bits.' }
      ]
    },
    quizQuestions: [
      {
        id: 'q1_1',
        type: 'multiple',
        q: '¿Qué sucede físicamente con una figura geométrica vectorial SVG cuando se amplía al 1200% de zoom en pantalla?',
        options: [
          'Se distorsiona y se ven cuadros pixelados en los bordes',
          'Mantiene sus bordes 100% nítidos porque el procesador recalcula las curvas matemáticas',
          'Se pierde la capa de color y se transforma automáticamente en JPG',
          'Se reduce la resolución del monitor'
        ],
        correct: 1,
        explanation: 'Los vectores se basan en ecuaciones matemáticas de coordenadas y curvas Bézier, por lo que se redibujan con nitidez infinita a cualquier nivel de zoom.'
      },
      {
        id: 'q1_2',
        type: 'boolean',
        q: 'Verdadero o Falso: Si descargo una imagen JPG pixelada y simplemente la renombro o guardo como archivo SVG, automáticamente recupera nitidez perfecta.',
        options: [
          'Verdadero, el formato SVG repara cualquier foto borrosa',
          'Falso, para ser vectorial real debe trazarse mediante nodos y curvas matemáticas'
        ],
        correct: 1,
        explanation: 'Cambiar la extensión o incrustar una foto dentro de un SVG no vectoriza los píxeles; requiere trazado vectorial real con nodos.'
      },
      {
        id: 'q1_3',
        type: 'multiple',
        q: '¿Qué resolución estándar se recomienda al crear un documento en Photopea que será impreso en papel tamaño carta o afiche?',
        options: [
          '15 PPI para ahorrar tinta',
          '72 PPI únicamente',
          '300 DPI para garantizar trazos y fotos definidas en papel',
          '1000 KB por segundo'
        ],
        correct: 2,
        explanation: 'La industria gráfica exige 300 DPI (puntos por pulgada) para impresiones nítidas, mientras que 72 PPI es el estándar para pantallas.'
      },
      {
        id: 'q1_4',
        type: 'case',
        q: 'Caso Práctico: Estás diseñando la marca personal de un proyecto ecológico. ¿En qué herramienta y formato debes construir el logotipo principal?',
        options: [
          'En Photopea como mapa de bits de 150×150 píxeles en JPG',
          'En Penpot usando formas geométricas y nodos exportado en formato vectorial SVG',
          'Tomando una captura de pantalla de Word',
          'En formato GIF animado de baja calidad'
        ],
        correct: 1,
        explanation: 'Todo logotipo o isotipo debe nacer en un editor vectorial como Penpot y exportarse en SVG para garantizar escalabilidad universal.'
      },
      {
        id: 'q1_5',
        type: 'multiple',
        q: '¿Qué almacena individualmente cada píxel dentro de una imagen digital a color para pantallas?',
        options: [
          'Coordenadas Bézier infinitas',
          'Valores numéricos de color en los canales RGB (Rojo, Verde y Azul)',
          'Una fuente tipográfica incrustada',
          'El código fuente HTML del sitio web'
        ],
        correct: 1,
        explanation: 'En pantalla cada píxel combina intensidades de luz Roja, Verde y Azul (modelo aditivo RGB) para representar millones de tonos.'
      }
    ]
  },

  // =========================================================================
  // SESIÓN 2: CAPAS Y MODOS DE FUSIÓN
  // =========================================================================
  2: {
    slideExtras: {
      0: {
        keyExample: 'Ordenar capas como "01_Fondo", "02_Retrato", "03_Textura" permite apagar o mover un elemento en segundos sin dañar el resto.',
        commonMistake: 'Dejar 20 capas llamadas "Capa 1", "Capa 1 copia 4" o dibujar todo fusionado en el fondo.'
      },
      1: {
        keyExample: 'Un rectángulo con Relleno 0% y Estilo "Trazo blanco" muestra solo el marco transparente dejando ver intacta la foto debajo.',
        commonMistake: 'Bajar la Opacidad al 0% esperando que aún se vea la sombra o borde de la capa.'
      },
      2: {
        keyExample: 'Coloca una foto de chispas con fondo negro sobre un retrato y aplica "Trama (Screen)": el fondo negro desaparece al instante.',
        commonMistake: 'Intentar recortar chispas o humo con la varita mágica cuando un modo de fusión lo resuelve en un clic.'
      }
    },
    extraSlide: {
      title: '4. Arquitectura Profesional del Panel de Capas',
      content: 'Un archivo editable (.PSD) se evalúa tanto por su resultado visual como por la disciplina de organización interna.',
      bullets: [
        'Carpetas / Grupos (Ctrl+G): Reúne elementos por función (ej. "Tipografía", "Iluminación", "Fondo").',
        'Bloqueo de Capas (Candado): Protege el fondo para no moverlo accidentalmente mientras seleccionas detalles.',
        'Ojito de Visibilidad: Permite comparar versiones antes y después sin borrar capas experimentales.'
      ],
      tipNote: 'Piensa en el próximo diseñador (o en tu yo del futuro): si abre tu .PSD mañana, ¿entenderá qué hace cada capa en 5 segundos?',
      keyExample: 'Agrupar las 4 capas de sombras e iluminación dentro de una carpeta llamada "Atmósfera" permite activar/desactivar todo el efecto con un clic.',
      commonMistake: 'Acoplar o combinar todas las capas demasiado pronto (Ctrl+E), perdiendo la capacidad de editar textos o mover objetos.'
    },
    exercises: {
      flipCards: [
        {
          id: 'fc2_1',
          frontTitle: 'Modo Multiplicar (Multiply)',
          frontHint: 'Grupo Oscurecer · Ideal para texturas',
          backTitle: 'Elimina el blanco puro (#FFFFFF)',
          backDetail: 'Multiplica los tonos oscuros sobre las capas inferiores y vuelve transparente el blanco.',
          example: 'Integrar un boceto escaneado en papel blanco sobre un fondo de color.'
        },
        {
          id: 'fc2_2',
          frontTitle: 'Modo Trama (Screen)',
          frontHint: 'Grupo Aclarar · Ideal para destellos',
          backTitle: 'Elimina el negro puro (#000000)',
          backDetail: 'Proyecta las luces de la capa superior haciendo invisible el fondo negro.',
          example: 'Añadir rayos de luz, destellos o humo sobre una fotografía nocturna.'
        },
        {
          id: 'fc2_3',
          frontTitle: 'Superponer (Overlay)',
          frontHint: 'Grupo Contraste · Dramatismo visual',
          backTitle: 'Aclara luces y oscurece sombras',
          backDetail: 'Aumenta el contraste cromático preservando el gris medio al 50% como neutro.',
          example: 'Aplicar un degradado cálido suave sobre un póster para unificar su tono.'
        },
        {
          id: 'fc2_4',
          frontTitle: 'Canal Alfa (Transparencia)',
          frontHint: 'Cuadrícula gris y blanca en el lienzo',
          backTitle: 'Zonas sin píxeles visibles',
          backDetail: 'Permite apilar gráficos sin recuadros sólidos alrededor. Solo formatos como PNG y PSD lo guardan.',
          example: 'Exportar un sticker o logotipo sin fondo blanco en formato PNG.'
        }
      ],
      matchTitle: 'Conecta cada escenario con el modo de fusión ideal',
      matchInstruction: 'Relaciona el problema visual de la izquierda con la solución matemática de la derecha.',
      matchPairs: [
        { id: 'm2_1', left: 'Textura de papel con fondo blanco', right: 'Modo Multiplicar (oculta el blanco)' },
        { id: 'm2_2', left: 'Destello de luz con fondo negro', right: 'Modo Trama / Screen (oculta el negro)' },
        { id: 'm2_3', left: 'Potenciar contraste y saturación', right: 'Modo Superponer / Overlay' },
        { id: 'm2_4', left: 'Organizar 12 capas por categorías', right: 'Carpetas / Grupos (Ctrl + G)' }
      ],
      classifyTitle: 'Clasifica: ¿Opacidad o Modo de Fusión?',
      classifyInstruction: 'Identifica qué herramienta resuelve mejor cada necesidad en Photopea.',
      categoryA: 'Ajuste de Opacidad / Relleno',
      categoryB: 'Algoritmo de Modo de Fusión',
      classifyItems: [
        { id: 'cl2_1', label: 'Hacer una marca de agua semitransparente al 25% sin cambiar el algoritmo de color', category: 'A', feedback: 'La opacidad regula el porcentaje de visibilidad uniforme de toda la capa.' },
        { id: 'cl2_2', label: 'Desaparecer el fondo negro de una imagen de fuego real sobre una foto', category: 'B', feedback: 'Trama (Screen) elimina matemáticamente el negro puro manteniendo intactas las llamas.' },
        { id: 'cl2_3', label: 'Ocultar el relleno interior de un botón conservando visible únicamente su borde de trazo', category: 'A', feedback: 'Bajar el Relleno al 0% oculta el color interno pero mantiene vivos los estilos de borde o sombra.' },
        { id: 'cl2_4', label: 'Fusionar las líneas de tinta negra de un dibujo en papel blanco sobre un color pastel', category: 'B', feedback: 'Multiplicar hace invisible el papel blanco dejando solo el trazo de tinta.' }
      ]
    },
    quizQuestions: [
      {
        id: 'q2_1',
        type: 'multiple',
        q: '¿Qué modo de fusión debes seleccionar si quieres integrar una textura de papel arrugado con fondo blanco eliminando los blancos sin borrar?',
        options: [
          'Trama / Screen (Aclarar)',
          'Multiplicar / Multiply (Oscurecer)',
          'Diferencia / Difference',
          'Modo Normal al 10%'
        ],
        correct: 1,
        explanation: 'El modo Multiplicar hace invisible el blanco puro (#FFFFFF) mientras conserva los tonos oscuros y las vetas de la textura.'
      },
      {
        id: 'q2_2',
        type: 'case',
        q: 'Caso Práctico: Tienes una fotografía de chispas doradas sobre fondo totalmente negro y deseas añadirla encima de un retrato. ¿Qué modo usas?',
        options: [
          'Multiplicar, porque elimina el negro',
          'Trama (Screen), porque el negro puro se vuelve transparente y brillan las chispas',
          'Acoplar imagen inmediatamente',
          'Recortar chispa por chispa con el borrador'
        ],
        correct: 1,
        explanation: 'Los modos del grupo Aclarar (como Trama/Screen) vuelven transparente el negro puro (#000000) y dejan pasar la luz.'
      },
      {
        id: 'q2_3',
        type: 'multiple',
        q: '¿Cuál es la diferencia clave entre Opacidad y Relleno (Fill) en una capa que tiene aplicada una sombra paralela o un borde?',
        options: [
          'No hay ninguna diferencia, son sinónimos',
          'Opacidad atenúa tanto la capa como sus efectos; Relleno solo atenúa los píxeles base dejando visibles los efectos',
          'Relleno borra permanentemente el archivo',
          'Opacidad solo funciona en textos'
        ],
        correct: 1,
        explanation: 'Reducir el Relleno al 0% permite efectos espectaculares como marcos huecos o textos de cristal donde solo brillan el trazo y la sombra.'
      },
      {
        id: 'q2_4',
        type: 'boolean',
        q: 'Verdadero o Falso: El formato JPG conserva los fondos transparentes (Canal Alfa) al exportar un diseño de capas.',
        options: [
          'Verdadero, JPG soporta transparencia total',
          'Falso, JPG rellena las transparencias con blanco; debes exportar en PNG o PSD para conservarlas'
        ],
        correct: 1,
        explanation: 'JPG no admite canal alfa (transparencia). Para conservar transparencias debes exportar en PNG, WebP o el máster PSD.'
      },
      {
        id: 'q2_5',
        type: 'multiple',
        q: '¿Qué atajo de teclado en Photopea permite agrupar varias capas seleccionadas dentro de una carpeta ordenada?',
        options: [
          'Ctrl + G (Agrupar capas)',
          'Ctrl + E (Acoplar todo)',
          'Suprimir / Delete',
          'Alt + F4'
        ],
        correct: 0,
        explanation: 'Ctrl + G agrupa las capas seleccionadas en una carpeta limpia sin destruir ni fusionar sus elementos editables.'
      }
    ]
  },

  // =========================================================================
  // SESIÓN 3: MÁSCARAS DE CAPA NO DESTRUCTIVAS
  // =========================================================================
  3: {
    slideExtras: {
      0: {
        keyExample: 'Si recortaste el cabello de un retrato con máscara y faltó un mechón, solo cambias el pincel a blanco y lo recuperas al instante.',
        commonMistake: 'Usar la herramienta Borrador (E) directamente sobre la fotografía original.'
      },
      1: {
        keyExample: 'Aplicar un degradado lineal de blanco a negro sobre una máscara crea una transición suave perfecta entre dos paisajes.',
        commonMistake: 'Pintar con color rojo o azul pensando que la máscara entiende colores; las máscaras solo leen luminancia (blanco, gris y negro).'
      },
      2: {
        keyExample: 'Una capa de ajuste Blanco y Negro con una máscara negra y un círculo blanco en el centro deja solo el objeto central a color.',
        commonMistake: 'Pintar sobre la miniatura de la foto en vez de hacer clic primero sobre el recuadro de la máscara.'
      }
    },
    extraSlide: {
      title: '4. Recorte Profesional con Pincel Suave vs. Borde Duro',
      content: 'La calidad de un fotomontaje depende de qué tan natural es la transición de los bordes en la máscara.',
      bullets: [
        'Dureza 0% (Pincel difuminado): Ideal para fusionar atmósferas, nubes, degradados suaves y sombras.',
        'Dureza 85-100% (Pincel definido): Útil para bordes arquitectónicos o productos rígidos.',
        'Atajos maestros: Tecla D restablece Negro/Blanco por defecto; tecla X invierte al instante entre ocultar (negro) y revelar (blanco).'
      ],
      tipNote: 'Recuerda pulsar Shift + Clic sobre la miniatura de la máscara en Photopea para comprobar la imagen original intacta debajo.',
      keyExample: 'Combinar Opacidad de pincel al 30% con Dureza 0% permite esculpir fusiones graduales imposibles de lograr con tijeras o borrador.',
      commonMistake: 'Olvidar revisar si está seleccionada la miniatura blanca de la máscara y terminar pintando manchas negras sobre la fotografía.'
    },
    exercises: {
      flipCards: [
        {
          id: 'fc3_1',
          frontTitle: 'Negro (#000000) en Máscara',
          frontHint: 'Regla de oro de ocultamiento',
          backTitle: 'Oculta los píxeles sin borrarlos',
          backDetail: 'Funciona como tinta invisible: todo lo pintado de negro en la máscara desaparece temporalmente de la vista.',
          example: 'Ocultar el fondo detrás de un estudiante en un fotomontaje.'
        },
        {
          id: 'fc3_2',
          frontTitle: 'Blanco (#FFFFFF) en Máscara',
          frontHint: 'Regla de oro de revelación',
          backTitle: 'Muestra el 100% de la capa',
          backDetail: 'Cualquier zona pintada de blanco vuelve a ser visible, permitiendo deshacer cualquier error al instante.',
          example: 'Recuperar un borde del hombro que ocultaste accidentalmente.'
        },
        {
          id: 'fc3_3',
          frontTitle: 'Gris (50%) en Máscara',
          frontHint: 'Transición semitransparente',
          backTitle: 'Funde con suavidad (Veladura)',
          backDetail: 'Los tonos grises generan semitransparencia proporcional: ideal para humo, reflejos y degradados.',
          example: 'Fundir dos imágenes suavemente usando la herramienta Degradado.'
        },
        {
          id: 'fc3_4',
          frontTitle: 'Teclas D y X',
          frontHint: 'Atajos de flujo rápido',
          backTitle: 'Negro/Blanco instantáneo',
          backDetail: 'D reinicia la paleta a blanco y negro puros; X alterna entre ambos colores sin mover el mouse.',
          example: 'Refinar bordes complejos alternando X en segundos.'
        }
      ],
      matchTitle: 'Relaciona cada color o atajo con su efecto en la máscara',
      matchInstruction: 'Empareja el control de Photopea con el resultado que produce sobre la máscara de capa.',
      matchPairs: [
        { id: 'm3_1', left: 'Pintar con Negro puro', right: 'Oculta los píxeles de forma reversible' },
        { id: 'm3_2', left: 'Pintar con Blanco puro', right: 'Revela y recupera píxeles ocultos' },
        { id: 'm3_3', left: 'Pintar con Gris medio', right: 'Genera semitransparencia al 50%' },
        { id: 'm3_4', left: 'Shift + Clic en miniatura', right: 'Desactiva temporalmente la máscara para comparar' }
      ],
      classifyTitle: '¿Flujo Destructivo o Flujo No Destructivo?',
      classifyInstruction: 'Evalúa si cada práctica de edición protege o destruye la información original.',
      categoryA: 'Edición Destructiva (Evitar)',
      categoryB: 'Edición No Destructiva (Profesional)',
      classifyItems: [
        { id: 'cl3_1', label: 'Usar la herramienta Borrador (E) para eliminar el cielo de una foto', category: 'A', feedback: 'El borrador elimina los píxeles para siempre; si te equivocas no puedes pintarlos de vuelta luego.' },
        { id: 'cl3_2', label: 'Añadir una Máscara de Capa y ocultar el cielo pintando con pincel negro', category: 'B', feedback: 'El cielo sigue almacenado intacto en la capa y es recuperable en cualquier momento.' },
        { id: 'cl3_3', label: 'Aplicar una Capa de Ajuste de Tono/Saturación independiente encima de la foto', category: 'B', feedback: 'Las capas de ajuste permiten reajustar o apagar el color en cualquier etapa del proyecto.' },
        { id: 'cl3_4', label: 'Acoplar todas las capas y guardar únicamente en JPG sobrescribiendo el archivo', category: 'A', feedback: 'Al acoplar en JPG pierdes la estructura de capas y máscaras editables.' }
      ]
    },
    quizQuestions: [
      {
        id: 'q3_1',
        type: 'multiple',
        q: 'Cuando tienes seleccionada la Máscara de Capa y pintas con un pincel de color NEGRO puro, ¿qué ocurre exactamente?',
        options: [
          'Pintas una mancha negra encima de la foto',
          'Ocultas temporalmente los píxeles de esa zona sin eliminarlos del archivo original',
          'Se borra el archivo PSD del disco duro',
          'Se invierten los colores de toda la pantalla'
        ],
        correct: 1,
        explanation: 'El negro en una máscara actúa como cortina opaca: oculta sin destruir y basta pintar de blanco para revelar de nuevo.'
      },
      {
        id: 'q3_2',
        type: 'boolean',
        q: 'Verdadero o Falso: Si pintas con gris medio (50%) dentro de una máscara de capa, los píxeles en esa zona se mostrarán con un 50% de transparencia.',
        options: [
          'Verdadero, los grises producen transparencias proporcionales',
          'Falso, las máscaras solo funcionan en blanco o negro absolutos'
        ],
        correct: 0,
        explanation: 'Las máscaras trabajan en escala de grises (256 niveles), permitiendo degradados suaves y semitransparencias exactas.'
      },
      {
        id: 'q3_3',
        type: 'case',
        q: 'Caso Práctico: Al intentar ocultar el fondo en una máscara, notas que estás pintando rayas negras visibles sobre tu foto. ¿Qué olvidaste verificar?',
        options: [
          'Olvidaste cambiar el formato a SVG',
          'Tenías seleccionada la miniatura de la fotografía en lugar de la miniatura blanca de la máscara',
          'Tu monitor tiene poco brillo',
          'El modo de fusión debe estar en Diferencia'
        ],
        correct: 1,
        explanation: 'Es el error más común al iniciar: siempre haz clic sobre la miniatura de la máscara (verás un marco resaltado) antes de pintar.'
      },
      {
        id: 'q3_4',
        type: 'multiple',
        q: '¿Qué par de teclas agiliza el trabajo alternando rápidamente entre blanco y negro mientras refinas bordes con el pincel?',
        options: [
          'Tecla X para intercambiar color frontal/fondo y D para restablecer Negro/Blanco',
          'Ctrl + Q y Alt + Tab',
          'Tecla Z y Barra espaciadora',
          'F1 y F12'
        ],
        correct: 0,
        explanation: 'La tecla D restablece los colores puros Negro/Blanco y la tecla X los intercambia al instante.'
      },
      {
        id: 'q3_5',
        type: 'multiple',
        q: '¿Para qué sirve mantener presionado Shift y hacer clic en la miniatura de la máscara en el panel de capas?',
        options: [
          'Elimina definitivamente la máscara y la foto',
          'Deshabilita temporalmente la máscara (aparece una X roja) para inspeccionar los píxeles originales',
          'Exporta el diseño a PDF',
          'Cambia la tipografía del proyecto'
        ],
        correct: 1,
        explanation: 'Shift + Clic apaga y enciende la máscara sin perderla, demostrando que ningún píxel fue borrado.'
      }
    ]
  },

  // =========================================================================
  // SESIÓN 4: PÓSTER DE IDENTIDAD & CHECKPOINT 1
  // =========================================================================
  4: {
    slideExtras: {
      0: {
        keyExample: 'Un póster escolar en tonos pastel: 60% fondo crema suave, 30% tarjetas lavanda pálido y 10% botones coral para llamar la atención.',
        commonMistake: 'Usar 5 colores neón en partes iguales (20%-20%-20%-20%-20%), haciendo que todo grite al mismo tiempo.'
      },
      1: {
        keyExample: 'Banco recomendado: Unsplash / Pexels (licencia libre) registrando "Foto por [Autor] en Unsplash" en la bitácora.',
        commonMistake: 'Pegar imágenes con marcas de agua de Shutterstock o Getty Images en un proyecto de marca personal.'
      },
      2: {
        keyExample: 'Antes de llamar al profesor para el CP-1, revisa tu checklist: 1080×1080px, 5 capas nombradas, 2 máscaras y paleta 60-30-10.',
        commonMistake: 'Guardar únicamente una imagen PNG plana y perder el archivo .PSD editable con las capas.'
      }
    },
    extraSlide: {
      title: '4. Psicología del Color en Tu Marca Personal',
      content: 'Cada color comunica valores emocionales antes de que el público lea una sola palabra de tu proyecto.',
      bullets: [
        'Tonos Azules y Lavanda: Transmiten confianza, calma, tecnología, pensamiento crítico e innovación.',
        'Tonos Melocotón, Coral y Ámbar: Evocan cercanía, calidez humana, creatividad y energía juvenil.',
        'Tonos Menta y Salvia: Reflejan equilibrio, ecología, bienestar y crecimiento.'
      ],
      tipNote: 'Elige tu paleta 60-30-10 pensando en qué personalidad quieres proyectar en tu marca personal.',
      keyExample: 'Si tu marca personal es de ciencia creativa, combinar un fondo marfil (60%), azul pizarra (30%) y acento coral (10%) logra equilibrio técnico y humano.',
      commonMistake: 'Escoger colores al azar solo porque "se ven bonitos" sin verificar si comunican el propósito de tu proyecto.'
    },
    exercises: {
      flipCards: [
        {
          id: 'fc4_1',
          frontTitle: '60% Color Dominante',
          frontHint: 'La base visual del lienzo',
          backTitle: 'Descanso visual y fondo',
          backDetail: 'Ocupa la mayor superficie del diseño. Suelen ser tonos neutros, claros o profundos equilibrados.',
          example: 'El fondo crema (#FBF9F6) de este cuaderno virtual.'
        },
        {
          id: 'fc4_2',
          frontTitle: '30% Color Secundario',
          frontHint: 'Estructura y soporte',
          backTitle: 'Organiza bloques e información',
          backDetail: 'Da contraste al color dominante mediante tarjetas, paneles laterales o tipografía de soporte.',
          example: 'Los paneles lavanda y pizarra que estructuran las secciones.'
        },
        {
          id: 'fc4_3',
          frontTitle: '10% Color de Acento',
          frontHint: 'El punto focal de atención',
          backTitle: 'Guía la acción del usuario',
          backDetail: 'Se reserva exclusivamente para botones, insignias clave y titulares de alto impacto.',
          example: 'Un botón coral (#F4978E) que invita a iniciar una actividad.'
        },
        {
          id: 'fc4_4',
          frontTitle: 'Licencia CC0 / Libre Uso',
          frontHint: 'Ética de recursos digitales',
          backTitle: 'Uso legal y atribución transparente',
          backDetail: 'Permite usar fotografías libres de regalías sin infringir derechos de autor ni marcas de agua.',
          example: 'Descargar fotos de Unsplash/Pexels y citar la fuente en bitácora.'
        }
      ],
      matchTitle: 'Asocia cada porcentaje o norma con su aplicación real',
      matchInstruction: 'Conecta el principio de diseño de la izquierda con su uso correcto en el póster.',
      matchPairs: [
        { id: 'm4_1', left: '60% Dominante', right: 'Fondo amplio que reduce la fatiga visual' },
        { id: 'm4_2', left: '30% Secundario', right: 'Marcos, tarjetas de contenido y bloques de soporte' },
        { id: 'm4_3', left: '10% Acento', right: 'Botón principal, insignia o foco de atención' },
        { id: 'm4_4', left: 'Licencia CC0 / Unsplash', right: 'Recurso fotográfico limpio sin marcas de agua' }
      ],
      classifyTitle: 'Auditoría de Ética y Calidad CP-1',
      classifyInstruction: 'Clasifica cada acción según si cumple los estándares del Punto de Control 1.',
      categoryA: 'Cumple Estándar Profesional',
      categoryB: 'Fallo Técnico / Ético',
      classifyItems: [
        { id: 'cl4_1', label: 'Usar una fotografía libre de Pexels y anotar el enlace del autor en la bitácora', category: 'A', feedback: 'Excelente práctica ética y transparente de atribución digital.' },
        { id: 'cl4_2', label: 'Dejar una marca de agua de banco comercial sobre el rostro principal', category: 'B', feedback: 'Las marcas de agua denotan uso no autorizado y arruinan la calidad visual.' },
        { id: 'cl4_3', label: 'Aplicar paleta 60-30-10 en lienzo de 1080×1080px con 5 capas nombradas', category: 'A', feedback: 'Cumple exactamente la especificación técnica del Punto de Control 1.' },
        { id: 'cl4_4', label: 'Usar 7 colores brillantes distintos en igual proporción por todo el póster', category: 'B', feedback: 'Rompe la armonía 60-30-10 y genera caos visual.' }
      ]
    },
    quizQuestions: [
      {
        id: 'q4_1',
        type: 'multiple',
        q: 'En la regla de armonía cromática 60-30-10, ¿a qué elemento se debe destinar el 10% del diseño?',
        options: [
          'Al fondo general de toda la pantalla',
          'Al color de acento, foco visual y llamados a la acción clave',
          'A las marcas de agua transparentes',
          'A los márgenes exteriores invisibles'
        ],
        correct: 1,
        explanation: 'El 10% es el acento cromático: resalta con intención para dirigir la mirada hacia el punto más importante.'
      },
      {
        id: 'q4_2',
        type: 'multiple',
        q: '¿Cuáles son las dimensiones en píxeles solicitadas para el lienzo digital del Póster de Identidad en el Punto de Control 1?',
        options: [
          '100 × 100 píxeles',
          '1080 × 1080 píxeles (formato cuadrado digital)',
          '300 × 200 píxeles',
          '8000 × 8000 píxeles'
        ],
        correct: 1,
        explanation: 'El formato 1080 × 1080 px ofrece alta nitidez en pantallas y proporción cuadrada equilibrada.'
      },
      {
        id: 'q4_3',
        type: 'boolean',
        q: 'Verdadero o Falso: Es válido usar imágenes tomadas de Google Imágenes aunque tengan marcas de agua diagonales si el texto las tapa parcialmente.',
        options: [
          'Verdadero, si casi no se nota está permitido',
          'Falso, solo deben usarse recursos libres (CC0/Unsplash/Pexels) y registrar su atribución'
        ],
        correct: 1,
        explanation: 'Respetar la propiedad intelectual es obligatorio: usa siempre bancos abiertos libres de marcas de agua.'
      },
      {
        id: 'q4_4',
        type: 'case',
        q: 'Caso Práctico: Tu póster tiene 60% fondo blanco puro, 30% tarjetas gris claro y 10% texto gris medio. ¿Qué problema cromático presenta?',
        options: [
          'Falta contraste y un color de acento definido que cree un punto focal claro',
          'Tiene demasiados colores neón',
          'El archivo pesa demasiado',
          'No tiene ningún problema, es ideal'
        ],
        correct: 0,
        explanation: 'Si el 10% no contrasta frente al 60% y al 30%, la pieza luce plana y sin jerarquía visual.'
      },
      {
        id: 'q4_5',
        type: 'multiple',
        q: '¿Qué archivo debes conservar obligatoriamente para demostrar al docente que usaste 5 capas organizadas y 2 máscaras no destructivas?',
        options: [
          'Únicamente una fotografía tomada con el celular a la pantalla',
          'El archivo máster editable (.PSD) además de la exportación final en PNG',
          'Un documento de texto vacío',
          'Un enlace roto sin permisos'
        ],
        correct: 1,
        explanation: 'El archivo .PSD conserva el historial de capas, carpetas y máscaras activas exigido en el Punto de Control 1.'
      }
    ]
  },

  // =========================================================================
  // SESIÓN 5: LOGO VECTORIAL & OPERACIONES BOOLEANAS
  // =========================================================================
  5: {
    slideExtras: {
      0: {
        keyExample: 'El icono de Apple o la palomita de Nike se reconocen al instante incluso en blanco y negro a tamaño de 16 píxeles.',
        commonMistake: 'Incluir degradados complejos, 10 líneas diminutas y texto microscópico dentro del isotipo.'
      },
      1: {
        keyExample: 'Una luna creciente perfecta se construye en 3 segundos aplicando "Diferencia" entre dos círculos superpuestos.',
        commonMistake: 'Pintar un parche blanco encima de un círculo para fingir un hueco, en lugar de troquelarlo realmente con Diferencia.'
      },
      2: {
        keyExample: 'En Penpot, convertir un nodo de esquina a nodo suave despliega manejadores tangentes para lograr curvas fluidas sin quiebres.',
        commonMistake: 'Agregar demasiados nodos juntos en una misma curva, haciendo que el trazo quede tembloroso.'
      }
    },
    extraSlide: {
      title: '4. Área de Protección y Versiones del Logotipo',
      content: 'Un isotipo profesional necesita reglas claras de convivencia con otros elementos en cualquier pieza gráfica.',
      bullets: [
        'Área de Seguridad (Respiro): Espacio mínimo vacío alrededor del logo (ej. el ancho de una letra del propio logo) donde nadie puede invadir.',
        'Versión Positiva y Negativa: Versión oscura para fondos claros y versión blanca pura para fondos oscuros.',
        'Isotipo vs. Imagotipo: El isotipo es solo el símbolo; el imagotipo une símbolo + nombre tipográfico.'
      ],
      tipNote: 'Un buen logo no se deforma estirándolo de un solo borde: usa siempre Shift al escalar para mantener su proporción exacta.',
      keyExample: 'Al exportar tu logo en Penpot, guarda tanto la versión a color como una versión monocromática blanca para usar sobre fotografías oscuras.',
      commonMistake: 'Aplastar horizontalmente el logo para que quepa en una esquina estrecha, distorsionando su geometría original.'
    },
    exercises: {
      flipCards: [
        {
          id: 'fc5_1',
          frontTitle: 'Operación: Unión',
          frontHint: 'Sumar geometrías',
          backTitle: 'Funde múltiples figuras en una sola',
          backDetail: 'Elimina los trazos internos superpuestos creando un contorno exterior único y continuo.',
          example: 'Unir un rectángulo y un semicírculo para crear un escudo o cápsula.'
        },
        {
          id: 'fc5_2',
          frontTitle: 'Operación: Diferencia (Resta)',
          frontHint: 'Troquelado / Perforación',
          backTitle: 'Recorta la figura superior de la inferior',
          backDetail: 'Perfora huecos transparentes reales en lugar de taparlos con parches blancos.',
          example: 'Calar una estrella o una media luna dentro de un círculo.'
        },
        {
          id: 'fc5_3',
          frontTitle: 'Operación: Intersección',
          frontHint: 'Zona compartida',
          backTitle: 'Conserva únicamente el área común',
          backDetail: 'Desaparece todo lo que no esté superpuesto entre ambas formas.',
          example: 'Obtener una forma de hoja o pétalo traslapando dos círculos.'
        },
        {
          id: 'fc5_4',
          frontTitle: 'Prueba del Favicon (16px)',
          frontHint: 'Test de síntesis extrema',
          backTitle: 'Legibilidad en escala diminuta',
          backDetail: 'Si un logo sigue reconociéndose a 16×16 píxeles, su síntesis geométrica es exitosa.',
          example: 'El icono que ves arriba en la pestaña de tu navegador.'
        }
      ],
      matchTitle: 'Relaciona cada operación booleana con la figura resultante',
      matchInstruction: 'Selecciona la operación booleana y conéctala con su resultado geométrico entre dos círculos superpuestos.',
      matchPairs: [
        { id: 'm5_1', left: 'Unión (Union)', right: 'Silueta exterior fusionada de ambos círculos sin división interna' },
        { id: 'm5_2', left: 'Diferencia (Subtract)', right: 'Media luna perfecta al recortar un círculo sobre otro' },
        { id: 'm5_3', left: 'Intersección (Intersect)', right: 'Forma de hoja o almendra central donde ambos coinciden' },
        { id: 'm5_4', left: 'Exclusión (Exclude)', right: 'Conserva los extremos exteriores dejando transparente el cruce central' }
      ],
      classifyTitle: 'Diagnóstico de Logotipos: ¿Diseño Sólido o Error Común?',
      classifyInstruction: 'Evalúa si cada decisión de identidad visual fortalece o debilita un logotipo.',
      categoryA: 'Buena Práctica de Marca',
      categoryB: 'Error de Diseño Vectorial',
      classifyItems: [
        { id: 'cl5_1', label: 'Probar que el isotipo sea 100% reconocible en blanco y negro antes de elegir colores', category: 'A', feedback: 'La monocromía comprueba que la silueta funciona por sí sola.' },
        { id: 'cl5_2', label: 'Tapar un error de forma colocando un rectángulo blanco del mismo color del fondo', category: 'B', feedback: 'Al poner el logo sobre un fondo de color, el parche blanco quedará al descubierto. Usa Diferencia.' },
        { id: 'cl5_3', label: 'Escalar el logo manteniendo Shift para conservar sus proporciones exactas', category: 'A', feedback: 'Nunca se debe deformar o estirar desproporcionadamente una marca.' },
        { id: 'cl5_4', label: 'Incluir una fotografía realista con degradados de 20 tonos dentro del icono pequeño', category: 'B', feedback: 'Al reducirse a tamaño favicon o bordarse, los detalles fotográficos se vuelven una mancha.' }
      ]
    },
    quizQuestions: [
      {
        id: 'q5_1',
        type: 'multiple',
        q: '¿Qué operación booleana debes emplear si deseas calar o troquelar un agujero con forma de estrella en medio de un círculo sólido?',
        options: [
          'Unión',
          'Diferencia / Resta (Subtract)',
          'Intersección',
          'Duplicado de capa'
        ],
        correct: 1,
        explanation: 'La Diferencia perfora la figura inferior usando la superior como molde de corte transparente.'
      },
      {
        id: 'q5_2',
        type: 'case',
        q: 'Caso Práctico: Necesitas dibujar la silueta de una hoja orgánica usando únicamente dos círculos que se traslapan en el centro. ¿Qué operación booleana aplicas?',
        options: [
          'Intersección, porque conserva únicamente la zona central compartida por ambos círculos',
          'Unión, porque los junta en forma de ocho',
          'Desagrupar nodos',
          'Modo Multiplicar'
        ],
        correct: 0,
        explanation: 'La Intersección extrae precisamente la forma almendrada donde dos círculos se cruzan.'
      },
      {
        id: 'q5_3',
        type: 'boolean',
        q: 'Verdadero o Falso: Para saber si un isotipo está bien sintetizado, conviene probarlo en tamaño diminuto (16×16 px) y en un solo color plano.',
        options: [
          'Verdadero, si funciona en 16px y en monocromo es un signo fuerte y memorable',
          'Falso, un logo solo se evalúa en pantalla gigante y con degradados complejos'
        ],
        correct: 0,
        explanation: 'La prueba del favicon y la monocromía aseguran que el símbolo sea legible desde un sello hasta un edificio.'
      },
      {
        id: 'q5_4',
        type: 'multiple',
        q: '¿Por qué es un error "tapar" una parte de un logo vectorial con un rectángulo blanco en lugar de usar la operación Diferencia?',
        options: [
          'Porque al exportar el logo en PNG transparente o ponerlo sobre un fondo de color, el parche blanco se verá como un error',
          'Porque Penpot prohíbe el color blanco',
          'Porque ocupa menos memoria RAM',
          'No es un error, es lo más profesional'
        ],
        correct: 0,
        explanation: 'Un verdadero hueco transparente se logra troquelando la geometría con Diferencia, no ocultándola con figuras blancas.'
      },
      {
        id: 'q5_5',
        type: 'multiple',
        q: '¿Qué formato de exportación conserva intactos los nodos y las curvas matemáticas de tu logotipo creado en Penpot?',
        options: [
          'SVG (Scalable Vector Graphics)',
          'JPG comprimido al 40%',
          'BMP mapa de bits',
          'Audio WAV'
        ],
        correct: 0,
        explanation: 'El formato SVG almacena la descripción vectorial matemática pura para escalar sin pérdida.'
      }
    ]
  },

  // =========================================================================
  // SESIÓN 6: COMPOSICIÓN & CONTRASTE ACCESIBLE WCAG
  // =========================================================================
  6: {
    slideExtras: {
      0: {
        keyExample: 'Colocar el retrato del sujeto en la intersección izquierda superior y el título en la derecha genera un recorrido visual fluido.',
        commonMistake: 'Pegar todos los textos contra el borde extremo del lienzo sin dejar márgenes de respiro.'
      },
      1: {
        keyExample: 'Texto gris pizarra (#334155) sobre fondo marfil (#FBF9F6) alcanza un ratio cercano a 10:1 (Nivel AAA), súper cómodo de leer.',
        commonMistake: 'Usar texto amarillo pastel o verde claro sobre fondo blanco solo porque "combina bonito".'
      },
      2: {
        keyExample: 'En el simulador WCAG de esta sesión puedes probar en 1 segundo si tu par HEX alcanza mínimo 4.5:1.',
        commonMistake: 'Evaluar el contraste confiando solo en el brillo máximo del monitor nuevo sin pensar en proyectores o vista cansada.'
      }
    },
    extraSlide: {
      title: '4. Espacio Negativo (Aire) y Peso Visual',
      content: 'El espacio vacío no es espacio desperdiciado: es el elemento que da jerarquía, lujo y legibilidad a tu composición.',
      bullets: [
        'Márgenes de Respiro: Mantén siempre un margen seguro interior (al menos 5-8% del ancho) libre de textos.',
        'Agrupación por Proximidad: Lo que está cerca se percibe relacionado (título junto a su subtítulo); lo que pertenece a otro tema necesita separación.',
        'Equilibrio Asimétrico: Un elemento grande y suave a un lado puede equilibrarse con un elemento pequeño pero de color intenso al otro.'
      ],
      tipNote: 'Si sientes que tu diseño está "apretado", no encogas la letra primero: quita adornos innecesarios y deja respirar los bordes.',
      keyExample: 'Los sitios y afiches modernos de marcas tecnológicas dejan entre 30% y 45% de espacio limpio para dirigir la atención al mensaje central.',
      commonMistake: 'Llenar cada rincón libre con estrellitas, marcos dobles y stickers saturando la lectura.'
    },
    exercises: {
      flipCards: [
        {
          id: 'fc6_1',
          frontTitle: 'Ratio 4.5:1 (Nivel AA)',
          frontHint: 'Estándar mínimo W3C',
          backTitle: 'Legibilidad para texto estándar',
          backDetail: 'Garantiza que personas con baja visión moderada o en pantallas con reflejo lean el contenido sin esfuerzo.',
          example: 'Texto blanco (#FFFFFF) sobre lavanda oscuro (#4A4E69).'
        },
        {
          id: 'fc6_2',
          frontTitle: 'Ratio 7.0:1 (Nivel AAA)',
          frontHint: 'Estándar óptimo de lectura',
          backTitle: 'Máxima claridad y confort visual',
          backDetail: 'Ideal para párrafos educativos extensos, cuadernos digitales y documentos oficiales.',
          example: 'Texto azul profundo (#22223B) sobre fondo crema claro (#FBF9F6).'
        },
        {
          id: 'fc6_3',
          frontTitle: 'Regla de Tercios',
          frontHint: 'Cuadrícula de 3 × 3',
          backTitle: '4 Puntos Focales Naturales',
          backDetail: 'Ubicar elementos clave en los cruces de las líneas genera equilibrio dinámico y profesional.',
          example: 'Alinear el titular principal en el tercio superior izquierdo.'
        },
        {
          id: 'fc6_4',
          frontTitle: 'Espacio Negativo (Aire)',
          frontHint: 'El poder del vacío',
          backTitle: 'Orden y descanso para el ojo',
          backDetail: 'Las zonas libres separan bloques de información y evitan el agobio cognitivo.',
          example: 'Dejar márgenes limpios alrededor de tarjetas y botones.'
        }
      ],
      matchTitle: 'Asocia cada combinación o regla con su calificación visual',
      matchInstruction: 'Conecta los pares de color o composición de la izquierda con su diagnóstico técnico.',
      matchPairs: [
        { id: 'm6_1', left: 'Texto Amarillo claro sobre Fondo Blanco', right: 'Fallo crítico WCAG (< 1.5:1), texto ilegible' },
        { id: 'm6_2', left: 'Texto Negro (#1E293B) sobre Fondo Marfil (#FBF9F6)', right: 'Nivel AAA (> 12:1), lectura óptima' },
        { id: 'm6_3', left: '4 intersecciones de cuadrícula 3×3', right: 'Puntos focales de la Regla de Tercios' },
        { id: 'm6_4', left: 'Texto grande (>18pt Negrita) en Nivel AA', right: 'Requiere mínimo 3.0:1 de contraste' }
      ],
      classifyTitle: 'Inspector de Accesibilidad WCAG',
      classifyInstruction: 'Clasifica cada decisión de diseño en Accesible (Aprobada) o Inaccesible (Rechazada).',
      categoryA: 'Diseño Accesible (WCAG AA/AAA)',
      categoryB: 'Barrera Visual (Falla WCAG)',
      classifyItems: [
        { id: 'cl6_1', label: 'Acompañar un indicador de error rojo con un icono de alerta y texto claro', category: 'A', feedback: 'Correcto: nunca dependas solo del color para comunicar, así incluyes a personas con daltonismo.' },
        { id: 'cl6_2', label: 'Colocar texto rosa pastel claro sobre un fondo blanco puro para párrafos pequeños', category: 'B', feedback: 'El bajo contraste impide leer en proyectores y fatiga la vista.' },
        { id: 'cl6_3', label: 'Mantener un ratio medido de 5.8:1 entre texto y tarjeta de fondo', category: 'A', feedback: 'Supera con holgura el mínimo de 4.5:1 exigido por el estándar AA.' },
        { id: 'cl6_4', label: 'Poner texto gris claro encima de una fotografía muy brillante sin oscurecer el fondo', category: 'B', feedback: 'Las zonas claras de la foto destruyen la legibilidad del texto encima.' }
      ]
    },
    quizQuestions: [
      {
        id: 'q6_1',
        type: 'multiple',
        q: 'Según las pautas de accesibilidad web W3C WCAG Nivel AA, ¿cuál es la relación mínima de contraste exigida entre texto regular y fondo?',
        options: [
          '1:1 (Idéntico)',
          '4.5:1 (Mínimo exigido para texto estándar)',
          '100:1 (Solo blanco y negro)',
          '2.0:1 (Cualquier tono suave)'
        ],
        correct: 1,
        explanation: 'El ratio 4.5:1 es el estándar internacional Nivel AA para garantizar lectura cómoda y accesible en textos normales.'
      },
      {
        id: 'q6_2',
        type: 'multiple',
        q: '¿Qué es la Regla de los Tercios en composición gráfica?',
        options: [
          'Usar exactamente 3 fuentes distintas en cada párrafo',
          'Dividir el lienzo en 3 columnas y 3 filas cuyas 4 intersecciones son puntos focales naturales',
          'Reducir la opacidad de todas las capas al 33%',
          'Exportar 3 copias idénticas en JPG'
        ],
        correct: 1,
        explanation: 'Las 4 intersecciones de la retícula 3×3 atraen la atención visual de forma equilibrada y orgánica.'
      },
      {
        id: 'q6_3',
        type: 'case',
        q: 'Caso Práctico: Tienes un botón melocotón muy clarito (#FFD6BA) con letras blancas (#FFFFFF) y la calculadora WCAG marca 1.4:1. ¿Cómo lo resuelves manteniendo la paleta pastel?',
        options: [
          'Dejarlo así porque el color se ve lindo',
          'Cambiar el texto del botón a pizarra oscuro (#334155) u oscurecer el fondo del botón hasta superar 4.5:1',
          'Aumentar la velocidad del audio TTS',
          'Convertir el botón en JPG'
        ],
        correct: 1,
        explanation: 'Sobre fondos pastel luminosos, usar tipografía oscura profunda (#334155 o #1E293B) conserva la estética suave y supera fácilmente 7:1.'
      },
      {
        id: 'q6_4',
        type: 'boolean',
        q: 'Verdadero o Falso: Para diseñar pensando en personas con daltonismo, basta usar únicamente círculos rojos y verdes sin iconos ni etiquetas de texto.',
        options: [
          'Verdadero, todos ven igual el rojo y el verde',
          'Falso, debe combinarse el color con iconos (✓ / ⚠) o etiquetas textuales descriptivas'
        ],
        correct: 1,
        explanation: 'Las personas con deuteranopia o protanopia confunden el rojo y el verde; los iconos y textos garantizan comprensión universal.'
      },
      {
        id: 'q6_5',
        type: 'multiple',
        q: '¿Por qué es importante el "espacio negativo" o aire en una composición gráfica?',
        options: [
          'Porque ahorra batería del computador',
          'Porque evita la saturación, organiza jerarquías y dirige la mirada hacia los elementos importantes',
          'Porque elimina la necesidad de usar márgenes',
          'Porque hace que la letra sea invisible'
        ],
        correct: 1,
        explanation: 'El espacio vacío ordena visualmente los bloques y permite que el lector procese la información con calma.'
      }
    ]
  },

  // =========================================================================
  // SESIÓN 7: JERARQUÍA TIPOGRÁFICA & CHECKPOINT 2
  // =========================================================================
  7: {
    slideExtras: {
      0: {
        keyExample: 'Titular 44pt Bold ("MARCA EKIRAYÁ"), Subtítulo 20pt Semibold ("Portafolio Digital") y Cuerpo 13pt Regular con interlineado 1.5.',
        commonMistake: 'Escribir título, subtítulo y párrafo casi del mismo tamaño (ej. 18pt, 16pt, 15pt), haciendo todo monótono.'
      },
      1: {
        keyExample: 'Combina una Display o Serif expresiva en el título con una Sans-Serif geométrica neutra (Plus Jakarta Sans / Inter) para el cuerpo.',
        commonMistake: 'Mezclar Comic Sans, cursiva caligráfica, fuente gótica y fuente futurista en el mismo afiche.'
      },
      2: {
        keyExample: 'Poner el diseño en pantalla completa y dar dos pasos atrás (2 metros) revela al instante si el título tiene suficiente peso.',
        commonMistake: 'Usar letras muy delgadas (Thin/Light) sobre fondos con textura para un titular que debe leerse de lejos.'
      }
    },
    extraSlide: {
      title: '4. Alineación, Interlineado y Legibilidad en Español',
      content: 'Pequeños ajustes tipográficos transforman un texto amateur en una pieza editorial impecable.',
      bullets: [
        'Alineación a la Izquierda: Es la más rápida y cómoda para lectura de párrafos en idiomas occidentales; evita centrar textos largos.',
        'Interlineado (Line Height) 1.4x - 1.6x: Da aire vertical entre renglones para que las líneas no choquen entre sí.',
        'Longitud de Línea Ideal: Entre 45 y 75 caracteres por línea para evitar que el ojo se pierda al saltar al siguiente renglón.'
      ],
      tipNote: 'En titulares en MAYÚSCULAS sostenidas, añade un ligero espaciado entre letras (tracking +5% a +8%) para mejorar su aire y elegancia.',
      keyExample: 'Un párrafo de 14px con interlineado de 21px (150%) se lee con el doble de fluidez que con interlineado apretado de 14px.',
      commonMistake: 'Centrar párrafos de 8 líneas o justificar textos en columnas estrechas creando "ríos" blancos entre palabras.'
    },
    exercises: {
      flipCards: [
        {
          id: 'fc7_1',
          frontTitle: 'Nivel 1: Titular (>36pt)',
          frontHint: 'Gancho visual inmediato',
          backTitle: 'Comunica la idea en 3 a 5 palabras',
          backDetail: 'Debe captar la atención en los primeros 3 segundos, incluso a 2 metros de distancia.',
          example: 'Peso Bold o ExtraBold con máximo contraste.'
        },
        {
          id: 'fc7_2',
          frontTitle: 'Nivel 2: Subtítulo (18-24pt)',
          frontHint: 'Puente informativo',
          backTitle: 'Amplía el contexto del titular',
          backDetail: 'Organiza secciones y prepara al lector antes de entrar al detalle técnico.',
          example: 'Subtítulo en peso Medium o SemiBold.'
        },
        {
          id: 'fc7_3',
          frontTitle: 'Nivel 3: Cuerpo (11-14pt)',
          frontHint: 'Lectura cómoda y detallada',
          backTitle: 'Tipografía limpia e interlineado 1.5x',
          backDetail: 'Prioriza la legibilidad absoluta con fuentes Sans-Serif neutras y alineación izquierda.',
          example: 'Inter, Plus Jakarta Sans o Roboto en párrafos descriptivos.'
        },
        {
          id: 'fc7_4',
          frontTitle: 'Regla de 2 Familias',
          frontHint: 'Coherencia editorial',
          backTitle: 'Máximo 2 fuentes por diseño',
          backDetail: 'Una fuente con carácter para títulos + una neutra para lectura. Usa pesos (Bold/Regular) para variar.',
          example: 'Playfair Display (títulos) + Plus Jakarta Sans (textos).'
        }
      ],
      matchTitle: 'Conecta cada elemento tipográfico con su parámetro ideal',
      matchInstruction: 'Relaciona el elemento de diagramación de la izquierda con su especificación profesional.',
      matchPairs: [
        { id: 'm7_1', left: 'Titular Principal (Nivel 1)', right: 'Tamaño > 36pt, breve (3-5 palabras) y peso Bold' },
        { id: 'm7_2', left: 'Cuerpo de Párrafo (Nivel 3)', right: '11-14pt con interlineado amplio (140%-160%)' },
        { id: 'm7_3', left: 'Alineación para textos largos', right: 'Alineado a la izquierda para lectura rápida' },
        { id: 'm7_4', left: 'Test de los 2 metros', right: 'Validación física de lectura en menos de 3 segundos' }
      ],
      classifyTitle: 'Auditoría Tipográfica CP-2',
      classifyInstruction: 'Clasifica cada práctica como Acierto Editorial o Error Tipográfico.',
      categoryA: 'Acierto Editorial',
      categoryB: 'Error Tipográfico',
      classifyItems: [
        { id: 'cl7_1', label: 'Usar variaciones de peso (Bold, Medium, Regular) dentro de 2 familias tipográficas', category: 'A', feedback: 'Mantiene armonía y jerarquía clara sin saturar el diseño.' },
        { id: 'cl7_2', label: 'Combinar 5 tipografías decorativas diferentes en un mismo póster', category: 'B', feedback: 'Rompe la unidad visual y dificulta el escaneo rápido.' },
        { id: 'cl7_3', label: 'Alinear a la izquierda un párrafo descriptivo de 5 líneas con interlineado 1.5', category: 'A', feedback: 'Es el estándar de máxima legibilidad editorial.' },
        { id: 'cl7_4', label: 'Escribir un párrafo completo de 60 palabras en letra cursiva muy fina centrada', category: 'B', feedback: 'Las cursivas decorativas fatigan la vista en bloques largos.' }
      ]
    },
    quizQuestions: [
      {
        id: 'q7_1',
        type: 'multiple',
        q: '¿Cuál es la recomendación profesional sobre la cantidad máxima de familias tipográficas a combinar en una misma pieza gráfica?',
        options: [
          'Máximo 2 familias tipográficas para garantizar coherencia y orden',
          'Al menos 6 familias para mostrar variedad',
          'No hay límite, mientras más fuentes mejor',
          'Solo está permitido usar 1 sola palabra'
        ],
        correct: 0,
        explanation: 'Limitar el diseño a 1 o máximo 2 familias contrastantes asegura coherencia de marca y lectura fluida.'
      },
      {
        id: 'q7_2',
        type: 'multiple',
        q: '¿Qué busca comprobar la "Prueba de los 2 Metros (3 Segundos)" antes del Punto de Control 2?',
        options: [
          'Que el cable del monitor alcance hasta la puerta',
          'Que el titular principal y el isotipo se lean y reconozcan al instante a distancia',
          'Que las letras pequeñas del pie de página midan 2 metros',
          'Que el archivo pese exactamente 2 MB'
        ],
        correct: 1,
        explanation: 'Si el foco visual y el título no se distinguen en 3 segundos a 2 metros, hace falta mayor contraste de tamaño o peso.'
      },
      {
        id: 'q7_3',
        type: 'boolean',
        q: 'Verdadero o Falso: Para párrafos informativos de varias líneas en español, la alineación centrada es más cómoda de leer que la alineación a la izquierda.',
        options: [
          'Verdadero, el texto centrado se lee mucho más rápido',
          'Falso, la alineación a la izquierda da un margen fijo de inicio donde el ojo descansa al cambiar de línea'
        ],
        correct: 1,
        explanation: 'En textos de más de 2-3 líneas, la alineación izquierda facilita el retorno visual automático al inicio del renglón.'
      },
      {
        id: 'q7_4',
        type: 'case',
        q: 'Caso Práctico: En tu póster, el titular mide 22pt y el cuerpo de texto mide 18pt. El lector no sabe por dónde empezar a leer. ¿Qué debes corregir?',
        options: [
          'Aumentar el contraste de escala: llevar el titular a >36pt Bold y bajar el cuerpo a 12-14pt Regular',
          'Poner todo en cursiva amarilla',
          'Subir el cuerpo a 30pt',
          'Quitar el título completamente'
        ],
        correct: 0,
        explanation: 'La jerarquía tipográfica requiere un salto claro de escala (al menos 2x o 2.5x entre el titular y el cuerpo).'
      },
      {
        id: 'q7_5',
        type: 'multiple',
        q: '¿Qué proporción de interlineado (altura de línea) se recomienda para que un párrafo sea legible y aireado?',
        options: [
          '80% (líneas montadas una encima de otra)',
          '140% a 160% respecto al tamaño de la fuente',
          '500% (un renglón por página)',
          '0% sin espacio vertical'
        ],
        correct: 1,
        explanation: 'Un interlineado de 1.4x a 1.6x separa adecuadamente los ascendentes y descendentes entre renglones.'
      }
    ]
  },

  // =========================================================================
  // SESIÓN 8: RETO FINAL DE IMAGEN, MARCA & MINI WEBSITE
  // =========================================================================
  8: {
    slideExtras: {
      0: {
        keyExample: 'Ejemplo de ecosistema: Marca "Studio Nébula" ("Diseño claro para ideas jóvenes") -> Logo SVG en Penpot + Banner 1920×1080 en Photopea + Landing en Canva Websites.',
        commonMistake: 'Diseñar el logotipo con unos colores, el póster con otros distintos y el website con una tipografía sin relación alguna.'
      },
      1: {
        keyExample: 'Matriz del reto: Logo = Penpot (.SVG), Imagen Hero = Photopea (.PSD/.PNG), Website = Canva Sites (Responsivo + WCAG >= 4.5:1), Respaldo = Drive + Dossier A4.',
        commonMistake: 'Subir un logotipo JPG con fondo blanco cuadrado encima de un banner de color en el website en lugar de usar .SVG o .PNG transparente.'
      },
      2: {
        keyExample: 'Durante tu pitch abre 3 pestañas: tu Mini Website publicado, tu archivo .SVG en Penpot y tu archivo .PSD con máscaras en Photopea.',
        commonMistake: 'Cerrar el proyecto sin copiar la URL pública del website en la bitácora ni validar el Checkpoint CP-3.'
      }
    },
    extraSlide: {
      title: '4. Arquitectura del Mini Website de Marca Personal (4 Secciones)',
      content: 'Un sitio web efectivo organiza la identidad de tu marca para guiar al visitante en segundos desde la primera impresión hasta el contacto:',
      bullets: [
        '1. Sección Hero (Portada): Logotipo vectorial arriba, titular de marca (>36pt), eslogan breve, banner editado en Photopea y botón CTA con el 10% de acento.',
        '2. Identidad y Valores: Explica quién eres, qué problema resuelve tu marca y presenta tu paleta 60-30-10 y tipografías oficiales.',
        '3. Portafolio de Piezas: Muestra tu póster 1080×1080px, variaciones del isotipo (color y B/N) y breve ficha técnica de herramientas usadas.',
        '4. Pie de Página (Footer): Datos de contacto, créditos de imágenes libres y verificación de contraste WCAG >= 4.5:1 en móvil y escritorio.'
      ],
      tipNote: 'Antes de publicar tu website en Canva, activa la vista previa de teléfono celular para comprobar que ningún título o botón se corte.',
      keyExample: 'En Canva Websites, publica como "Sitio web de una sola página con barra de navegación" para que los visitantes salten directo a Hero, Marca o Portafolio.',
      commonMistake: 'Poner textos enormes de 15 líneas en la portada del sitio web sin aire ni botón claro de llamada a la acción.'
    },
    exercises: {
      flipCards: [
        {
          id: 'fc8_1',
          frontTitle: 'Logotipo en Penpot (.SVG)',
          frontHint: 'Pilar 1 del Reto',
          backTitle: 'Identidad geométrica escalable',
          backDetail: 'Construido con operaciones booleanas y nodos limpios. Debe funcionar en versión principal a color y versión monocromática legible a 16px.',
          example: 'Exportado en .SVG transparente para insertar en el header del website.'
        },
        {
          id: 'fc8_2',
          frontTitle: 'Imágenes en Photopea (.PSD/.PNG)',
          frontHint: 'Pilar 2 del Reto',
          backTitle: 'Banners y póster con máscaras',
          backDetail: 'Piezas raster de alta resolución (1080×1080px o 1920×1080px) con capas nombradas, ajustes de color y recorte no destructivo.',
          example: 'Banner hero de portada del website optimizado en PNG.'
        },
        {
          id: 'fc8_3',
          frontTitle: 'Paleta 60-30-10 & Tipografía',
          frontHint: 'Pilar 3 del Reto',
          backTitle: 'Coherencia cromática y WCAG',
          backDetail: '3 códigos HEX fijos (fondo dominante 60%, tarjetas 30%, botones CTA 10%) con ratio >= 4.5:1 y máximo 2 fuentes.',
          example: 'Titular Display Bold + cuerpo Sans-Serif 14pt interlineado 1.5x.'
        },
        {
          id: 'fc8_4',
          frontTitle: 'Mini Website en Canva',
          frontHint: 'Pilar 4 del Reto',
          backTitle: 'Sitio web responsivo de 4 bloques',
          backDetail: 'Reúne Hero, Identidad de Marca, Galería de Portafolio y Contacto, adaptado a escritorio y móvil sin saturación.',
          example: 'URL publicada y registrada en bitácora + Dossier Oficial A4.'
        }
      ],
      matchTitle: 'Conecta cada componente del Reto Final con su herramienta y especificación',
      matchInstruction: 'Relaciona cada entregable de marca y website (izquierda) con su herramienta y característica técnica obligatoria (derecha).',
      matchPairs: [
        { id: 'm8_1', left: 'Logotipo Vectorial de la Marca', right: 'Penpot.app -> Booleans, versión B/N 16px y exportación .SVG' },
        { id: 'm8_2', left: 'Banner Hero y Póster Visual', right: 'Photopea.com -> Capas, máscaras no destructivas y salida .PSD/.PNG' },
        { id: 'm8_3', left: 'Mini Website de Marca Personal', right: 'Canva Websites -> 4 secciones (Hero, Marca, Portafolio, Contacto) móvil' },
        { id: 'm8_4', left: 'Sistema de Color y Legibilidad', right: 'Regla 60-30-10 con códigos HEX medidos a contraste WCAG >= 4.5:1' }
      ],
      classifyTitle: 'Auditoría del Reto de Marca & Website: ¿Cumple o Incumple?',
      classifyInstruction: 'Clasifica cada característica del proyecto final antes de presentarlo en el Punto de Control 3.',
      categoryA: 'Especificación Aprobada (Estándar Pro)',
      categoryB: 'Error de Diseño / Herramienta Incorrecta',
      classifyItems: [
        { id: 'cl8_1', label: 'El website usa exactamente el mismo logo .SVG, paleta HEX 60-30-10 y 2 fuentes del póster', category: 'A', feedback: '¡Excelente! La coherencia transversal construye una marca sólida y reconocible.' },
        { id: 'cl8_2', label: 'El logo del sitio web está en JPG con un cuadro blanco tapando el fondo pastel del Hero', category: 'B', feedback: 'Siempre usa .SVG o .PNG transparente de Penpot/Photopea para integrar el logo limpiamente.' },
        { id: 'cl8_3', label: 'La página Hero tiene titular corto, eslogan, banner retocado, botón CTA al 10% y vista móvil limpia', category: 'A', feedback: 'Cumple la arquitectura web clara y prioriza la experiencia del visitante.' },
        { id: 'cl8_4', label: 'El website incluye 5 tipografías distintas y texto claro sobre fondo claro con contraste 1.8:1', category: 'B', feedback: 'Rompe la regla de máximo 2 familias tipográficas y falla el estándar WCAG >= 4.5:1.' }
      ]
    },
    quizQuestions: [
      {
        id: 'q8_1',
        type: 'multiple',
        q: '¿Qué cuatro componentes principales integran el Reto Final de Imagen y Marca Personal en la Sesión 8?',
        options: [
          'Nombre/eslogan de marca, logotipo vectorial (.SVG), sistema de color 60-30-10 + tipografía, y mini website publicado',
          'Únicamente una foto sin editar descargada de internet',
          'Solo un documento en blanco sin logotipo ni colores definidos',
          'Cinco animaciones de videojuegos sin relación con la marca'
        ],
        correct: 0,
        explanation: 'El reto integra identidad verbal (marca/eslogan), logotipo vectorial, sistema visual (60-30-10 y tipografía) y presencia web (mini website) documentados en el dossier.'
      },
      {
        id: 'q8_2',
        type: 'multiple',
        q: 'Si necesitas editar fotografías con máscaras no destructivas para el banner Hero del website y además construir el isotipo vectorial escalable, ¿qué combinación de herramientas debes usar?',
        options: [
          'Bloc de notas para el logo y calculadora para el banner',
          'Photopea (.PSD/.PNG) para el retoque de imagen y Penpot (.SVG) para el logotipo vectorial',
          'Paint en formato BMP para ambos elementos',
          'Únicamente hojas de cálculo'
        ],
        correct: 1,
        explanation: 'Photopea se especializa en edición raster por capas y máscaras, mientras Penpot permite crear vectores matemáticos .SVG infinitamente escalables.'
      },
      {
        id: 'q8_3',
        type: 'multiple',
        q: '¿Cuáles son las 4 secciones esenciales recomendadas para estructurar el Mini Website de marca personal en Canva Websites?',
        options: [
          'Cuatro páginas idénticas con solo un enlace roto',
          'Hero (portada con logo, eslogan y CTA), Identidad/Marca, Portafolio de Piezas y Pie/Contacto',
          'Únicamente una tabla de precios sin título ni logotipo',
          'Diez párrafos seguidos sin imágenes ni márgenes'
        ],
        correct: 1,
        explanation: 'Esa arquitectura de 4 bloques presenta quién eres, qué propones, tus evidencias técnicas y cómo contactarte con total claridad.'
      },
      {
        id: 'q8_4',
        type: 'case',
        q: 'Caso Práctico: Al probar tu Mini Website en vista móvil, notas que el botón de acción (10% acento) tiene texto blanco sobre amarillo claro y en el celular casi no se lee. ¿Cómo lo corriges correctamente?',
        options: [
          'Subir el brillo del celular del profesor',
          'Ajustar el color del texto del botón a tono oscuro profundo (#1E293B) u oscurecer el fondo hasta lograr ratio WCAG >= 4.5:1',
          'Eliminar todos los botones y textos del sitio web',
          'Cambiar la fuente por una cursiva muy delgada de 8px'
        ],
        correct: 1,
        explanation: 'Ajustar la relación de contraste hasta superar 4.5:1 asegura legibilidad real en cualquier pantalla móvil y cumple WCAG AA.'
      },
      {
        id: 'q8_5',
        type: 'boolean',
        q: 'Verdadero o Falso: Para aprobar el Punto de Control 3 (CP-3) y emitir el Dossier A4, basta mostrar una captura borrosa del website aunque se hayan borrado los editables .PSD y .SVG.',
        options: [
          'Verdadero, los archivos editables no importan al final',
          'Falso, se requiere respaldar el ecosistema completo: enlace del website, editables (.PSD y .SVG), paleta HEX y validación docente CP-3'
        ],
        correct: 1,
        explanation: 'Los archivos máster editables (.PSD y .SVG), el sitio web funcional y la documentación de paleta/WCAG demuestran autoría y dominio técnico completo.'
      }
    ]
  }
};
