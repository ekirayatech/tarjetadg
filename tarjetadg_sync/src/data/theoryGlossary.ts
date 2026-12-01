export interface GlossaryItem {
  term: string;
  definition: string;
  practicalTip: string;
}

export interface ShortcutItem {
  action: string;
  key: string;
  app: string;
}

export interface CoreFormula {
  title: string;
  formula: string;
  explanation: string;
}

export interface SessionGlossaryData {
  sessionId: number;
  sessionTitle: string;
  toolName: string;
  coreFormula: CoreFormula;
  glossary: GlossaryItem[];
  shortcuts: ShortcutItem[];
  proTips: string[];
  reflectionQuestions: string[];
}

export const sessionGlossaryData: Record<number, SessionGlossaryData> = {
  // =========================================================================
  // SESIÓN 1: PÍXELES VS. VECTORES
  // =========================================================================
  1: {
    sessionId: 1,
    sessionTitle: 'Píxeles vs. Vectores: Fundamentos de Gráficos Digitales',
    toolName: 'Photopea & Penpot',
    coreFormula: {
      title: 'Cálculo de Megapíxeles y Tamaño Físico Impreso',
      formula: 'Megapíxeles = (Ancho_px × Alto_px) / 1,000,000  |  Pulgadas = Píxeles / DPI',
      explanation: 'Un archivo de 3000 × 2000 px tiene 6 Megapíxeles. Al imprimirse a 300 DPI mide 10 × 6.6 pulgadas (25.4 × 16.9 cm) sin perder nitidez.',
    },
    glossary: [
      {
        term: 'Píxel (Picture Element)',
        definition: 'La menor unidad homogénea de color que compone una imagen digital en pantalla. Cada píxel almacena valores numéricos RGB de 0 a 255 por canal.',
        practicalTip: 'Si haces zoom al 800% en Photopea, podrás ver la cuadrícula individual de cada celda de píxel.',
      },
      {
        term: 'Mapa de Bits (Gráficos Raster)',
        definition: 'Estructura o matriz bidimensional fija de píxeles. Formatos universales: JPG, PNG, WebP, TIFF y PSD. Depende estrictamente de la resolución de captura.',
        practicalTip: 'Se utiliza para fotografías, texturas complejas, efectos de iluminación y pintura digital.',
      },
      {
        term: 'Gráfico Vectorial (SVG)',
        definition: 'Representación gráfica construida mediante fórmulas matemáticas de coordenadas geométricas, curvas Bézier, estilos de relleno y contornos.',
        practicalTip: 'Son infinitamente escalables: puedes agrandar un logo SVG de 2 cm a una valla de 10 metros y mantendrá nitidez atómica.',
      },
      {
        term: 'Curva Bézier & Nodos de Control',
        definition: 'Ecuación matemática que describe trazos curvos mediante puntos de ancla (nodos) y manejadores directores tangenciales que modulan la tensión de la curva.',
        practicalTip: 'Las tipografías digitales y los iconos de interfaz se modelan íntegramente con curvas Bézier en editores como Penpot.',
      },
      {
        term: 'Interpolación Cromática / Pixelado',
        definition: 'Fenómeno óptico en el que un software intenta calcular o inventar píxeles inexistentes al estirar una imagen más allá de su resolución nativa.',
        practicalTip: 'Genera artefactos borrosos o bordes dentados. Nunca estires una foto pequeña descargada de internet para un cartel.',
      },
      {
        term: '72 PPI vs. 300 DPI',
        definition: 'PPI (Pixels Per Inch) es la densidad para pantallas digitales (estándar 72-96 PPI). DPI (Dots Per Inch) es la densidad de puntos de tinta sobre papel (estándar 300 DPI).',
        practicalTip: 'Para redes sociales o páginas web configura 72 PPI; para impresión en papel o carnés escolares configura siempre 300 DPI.',
      },
    ],
    shortcuts: [
      { action: 'Herramienta Zoom (Lupa)', key: 'Z', app: 'Photopea' },
      { action: 'Desplazamiento por el lienzo (Mano)', key: 'Barra Espaciadora + Arrastre', app: 'Photopea & Penpot' },
      { action: 'Zoom In / Zoom Out', key: 'Ctrl + [+] / [-]', app: 'Ambas' },
      { action: 'Ajustar lienzo completo a la pantalla', key: 'Ctrl + 0', app: 'Photopea' },
      { action: 'Herramienta Rectángulo', key: 'R', app: 'Penpot' },
      { action: 'Herramienta Círculo / Elipse', key: 'E', app: 'Penpot' },
    ],
    proTips: [
      'Un logotipo o isotipo institucional NUNCA debe crearse en mapa de bits (JPG/PNG): debe nacer siempre como vector SVG en Penpot.',
      'Guarda siempre una copia máster en formato nativo (.PSD o proyecto Penpot) antes de exportar a formatos comprimidos.',
      'Recuerda: cambiar el nombre de un archivo de "foto.jpg" a "foto.svg" no lo convierte en vector; solo incrusta los píxeles dentro de un contenedor.',
    ],
    reflectionQuestions: [
      '¿Por qué las marcas globales como Apple, Nike o Ekirayá actualizan sus identidades hacia gráficos cada vez más sintetizados y vectoriales?',
      'Si tienes una fotografía antigua de 400x300 píxeles, ¿por qué no basta con subir los DPI a 300 en el programa para que se vea nítida en un afiche grande?',
    ],
  },

  // =========================================================================
  // SESIÓN 2: CAPAS Y MODOS DE FUSIÓN
  // =========================================================================
  2: {
    sessionId: 2,
    sessionTitle: 'Capas y Modos de Fusión: Composición y Mezcla Cromática',
    toolName: 'Photopea.com',
    coreFormula: {
      title: 'Fórmulas Matemáticas de Modos de Fusión Esenciales',
      formula: 'Multiplicar: C = (A × B) / 255  |  Trama (Screen): C = 255 - ((255 - A) × (255 - B) / 255)',
      explanation: 'En Multiplicar, si un píxel es blanco (255), el resultado no cambia (se oculta). En Trama, si un píxel es negro (0), desaparece por completo.',
    },
    glossary: [
      {
        term: 'Paradigma de Capas (Layers)',
        definition: 'Hojas virtuales transparentes apiladas unas sobre otras. La capa superior tapa a las inferiores donde tiene píxeles opacos, y deja ver a través de sus zonas transparentes.',
        practicalTip: 'El orden de apilamiento en el panel determina qué elemento queda en primer plano y cuál en el fondo.',
      },
      {
        term: 'Canal Alfa (Transparencia)',
        definition: 'Canal de datos adicional que define el porcentaje de opacidad de cada píxel (de 0% completamente invisible a 100% totalmente opaco).',
        practicalTip: 'La cuadrícula de cuadros grises y blancos en Photopea indica zonas donde el canal alfa está vacío (transparente).',
      },
      {
        term: 'Opacidad vs. Relleno (Fill)',
        definition: 'La Opacidad atenúa simultáneamente los píxeles base y los efectos de capa (sombras, trazos). El Relleno atenúa únicamente el color interno, conservando intactos los efectos.',
        practicalTip: 'Para hacer un marco de cristal o botón transparente con trazo blanco brillante, pon Relleno en 0% y agrega un Estilo de Capa "Trazo".',
      },
      {
        term: 'Modo Multiplicar (Multiply)',
        definition: 'Algoritmo del grupo Oscurecer. Multiplica los valores RGB de ambas capas. El blanco puro (#FFFFFF) actúa como neutro matemático y se vuelve 100% invisible.',
        practicalTip: 'Ideal para integrar bocetos a lápiz en papel blanco sobre fondos de color, o para aplicar texturas de manchas y papel viejo.',
      },
      {
        term: 'Modo Trama (Screen)',
        definition: 'Algoritmo del grupo Aclarar. Invierte los valores, los multiplica y los vuelve a invertir. El negro puro (#000000) se vuelve 100% invisible.',
        practicalTip: 'Ideal para añadir efectos de iluminación, chispas de fuego, fuegos artificiales, rayos o humo con fondo negro.',
      },
      {
        term: 'Modo Superponer (Overlay)',
        definition: 'Algoritmo del grupo Contraste. Aplica Multiplicar en zonas oscuras y Trama en zonas claras, dejando el gris medio al 50% neutral.',
        practicalTip: 'Aumenta la fuerza, saturación y dramatismo de una fotografía sin perder detalle en medios tonos.',
      },
    ],
    shortcuts: [
      { action: 'Agrupar capas en carpeta', key: 'Ctrl + G', app: 'Photopea' },
      { action: 'Desagrupar capas', key: 'Ctrl + Shift + G', app: 'Photopea' },
      { action: 'Duplicar capa seleccionada', key: 'Ctrl + J', app: 'Photopea' },
      { action: 'Ciclar entre modos de fusión', key: 'Shift + [+] o [-]', app: 'Photopea' },
      { action: 'Renombrar capa activa', key: 'F2 (o doble clic en el nombre)', app: 'Photopea' },
      { action: 'Bloquear capa para no moverla', key: 'Clic en icono Candado', app: 'Photopea' },
    ],
    proTips: [
      'Nombra siempre tus capas desde el primer minuto ("01_Fondo", "02_Sujeto", "03_Luz"). La disciplina de orden es la firma de un diseñador profesional.',
      'Nunca uses el borrador para quitar fondos negros de chispas o fondos blancos de firmas: el modo Trama o Multiplicar lo hace en 1 segundo y de forma limpia.',
      'Usa carpetas para agrupar capas vinculadas y poder encenderlas o apagarlas juntas.',
    ],
    reflectionQuestions: [
      '¿Por qué acoplar todas las capas (Ctrl+E) en una sola etapa temprana de un proyecto es considerado una mala práctica profesional?',
      '¿Qué ventaja ofrece el control de "Relleno" frente a "Opacidad" cuando se diseñan botones de interfaz con bordes brillantes?',
    ],
  },

  // =========================================================================
  // SESIÓN 3: MÁSCARAS DE CAPA NO DESTRUCTIVAS
  // =========================================================================
  3: {
    sessionId: 3,
    sessionTitle: 'Máscaras de Capa: Filosofía de Edición No Destructiva',
    toolName: 'Photopea.com',
    coreFormula: {
      title: 'La Regla Mnemotécnica del Canal de Máscara',
      formula: '⬛ Negro (#000000) = Oculta  |  ⬜ Blanco (#FFFFFF) = Revela  |  🩶 Gris = Transparencia Suave',
      explanation: 'Una máscara es una imagen oculta en escala de grises de 8 bits. Pintar de negro actúa como una cortina opaca: los píxeles siguen existiendo debajo.',
    },
    glossary: [
      {
        term: 'Edición No Destructiva',
        definition: 'Metodología de trabajo donde los píxeles originales de la imagen nunca se borran ni sobreescriben, garantizando la reversibilidad total del proceso.',
        practicalTip: 'Permite responder a cambios de clientes o correcciones docentes sin tener que rehacer el proyecto desde cero.',
      },
      {
        term: 'Máscara de Capa (Raster Mask)',
        definition: 'Canal en escala de grises acoplado a una capa que modula la visibilidad de sus píxeles sin eliminarlos de la memoria del archivo.',
        practicalTip: 'Aparece como una miniatura blanca al lado de la capa en el panel. Clic en ella para pintarla.',
      },
      {
        term: 'Capa de Ajuste (Adjustment Layer)',
        definition: 'Capa no destructiva que aplica modificaciones de luminosidad, color o curvas sobre las capas inferiores sin alterar sus archivos fuente.',
        practicalTip: 'Viene con su propia máscara incorporada para limitar el efecto a zonas específicas (ej. cambiar el color de ojos o ropa).',
      },
      {
        term: 'Dureza del Pincel (Hardness)',
        definition: 'Ajuste del pincel que determina la caída perimetral del trazo. 100% genera bordes cortantes; 0% produce bordes difuminados y aterciopelados.',
        practicalTip: 'Para fundir dos fotografías orgánicamente (niebla, paisajes, cielos), usa Dureza en 0%.',
      },
      {
        term: 'Máscara de Recorte (Clipping Mask)',
        definition: 'Comando que restringe la visualización de una capa para que se muestre únicamente dentro de la silueta de la capa inmediatamente inferior.',
        practicalTip: 'Atajo rápido en Photopea: Clic derecho en la capa > "Crear máscara de recorte" (o Alt + Clic entre ambas capas).',
      },
    ],
    shortcuts: [
      { action: 'Herramienta Pincel', key: 'B', app: 'Photopea' },
      { action: 'Restablecer colores a Blanco y Negro puros', key: 'D', app: 'Photopea' },
      { action: 'Intercambiar color frontal y de fondo', key: 'X', app: 'Photopea' },
      { action: 'Desactivar / Reactivar máscara temporalmente', key: 'Shift + Clic en la máscara', app: 'Photopea' },
      { action: 'Ver canal de máscara en pantalla completa', key: 'Alt + Clic en la máscara', app: 'Photopea' },
      { action: 'Añadir nueva máscara de capa', key: 'Botón [Rectángulo con círculo]', app: 'Photopea' },
    ],
    proTips: [
      '¡En el diseño profesional la herramienta Borrador (Goma) está estrictamente prohibida para recortar sujetos!',
      'Si te pasas de recorte mientras estás usando una máscara, no uses "Deshacer" 10 veces: presiona X para pintar con blanco y recupera la zona al instante.',
      'Verifica siempre que la miniatura de la máscara tenga un recuadro blanco activo antes de pintar, para no manchar la foto accidentalmente.',
    ],
    reflectionQuestions: [
      '¿Qué impacto económico y de tiempo tiene para una agencia de diseño que un creativo use máscaras no destructivas en lugar del borrador?',
      '¿Por qué se dice que el gris medio (50%) en una máscara produce el mismo efecto que bajar la opacidad de la capa al 50%?',
    ],
  },

  // =========================================================================
  // SESIÓN 4: PÓSTER DE IDENTIDAD & CHECKPOINT 1
  // =========================================================================
  4: {
    sessionId: 4,
    sessionTitle: 'Póster de Identidad: Armonía Cromática 60-30-10 & Ética Digital',
    toolName: 'Photopea.com',
    coreFormula: {
      title: 'La Proporción Áurea del Color: Regla 60-30-10',
      formula: '60% Fondo / Base Neutra  +  30% Soporte / Estructura  +  10% Acento Focal (CTA)',
      explanation: 'El 60% genera estabilidad, el 30% da contraste estructural y el 10% guía la mirada humana exactamente al punto de máxima acción.',
    },
    glossary: [
      {
        term: 'Regla Cromática 60-30-10',
        definition: 'Regla de composición originada en el diseño arquitectónico y de interiores que previene la saturación cognitiva del espectador equilibrando las proporciones cromáticas.',
        practicalTip: 'El 60% suele ser un fondo neutro (blanco, gris suave, azul noche); el 30% bloques y tarjetas; el 10% botones o palabras clave.',
      },
      {
        term: 'Color de Acento Focal (10%)',
        definition: 'Tono cromático de alto contraste y viveza reservado con máxima disciplina para destacar botones (CTA), titulares o detalles críticos.',
        practicalTip: 'Si usas el color de acento en más del 15% del diseño, pierde su poder de atracción visual.',
      },
      {
        term: 'Licencia Creative Commons (CC0)',
        definition: 'Instrumento legal mediante el cual los autores ceden sus obras al dominio público mundial, permitiendo su modificación y uso libre.',
        practicalTip: 'Bancos recomendados para clase: Unsplash, Pexels y Pixabay. Nunca descargues fotos con marcas de agua comerciales.',
      },
      {
        term: 'Atribución y Ética Digital',
        definition: 'Responsabilidad profesional de registrar y citar al autor original y la URL de procedencia de cualquier recurso utilizado.',
        practicalTip: 'En el Cuaderno Virtual Ekirayá, debes anotar los créditos de tus fotos en la Bitácora de Evidencias.',
      },
      {
        term: 'Resolución de Lienzo Cuadrado (1080×1080px)',
        definition: 'Formato estándar de relación de aspecto 1:1 optimizado para publicaciones digitales, portafolios y redes sociales.',
        practicalTip: 'Configura siempre 1080×1080 píxeles a 72 DPI en Photopea para el Checkpoint 1 (CP-1).',
      },
    ],
    shortcuts: [
      { action: 'Crear nuevo proyecto', key: 'Ctrl + Alt + N', app: 'Photopea' },
      { action: 'Guardar archivo máster editable (.PSD)', key: 'Ctrl + S', app: 'Photopea' },
      { action: 'Exportar imagen final comprimida (.PNG)', key: 'Ctrl + Alt + Shift + S', app: 'Photopea' },
      { action: 'Transformación Libre (Escalar/Rotar)', key: 'Ctrl + Alt + T', app: 'Photopea' },
    ],
    proTips: [
      'Define tu paleta de 3 códigos HEX (#Dominante, #Secundario, #Acento) en una libreta antes de abrir Photopea.',
      'Aplica la técnica de entrecerrar los ojos: si entrecierras los párpados y miras tu póster, ¿qué elemento salta primero? Debe ser el color de acento.',
      'Para superar el Checkpoint 1 (CP-1), tu archivo PSD debe contener al menos 5 capas nombradas y 2 máscaras activas.',
    ],
    reflectionQuestions: [
      '¿Qué consecuencia tiene sobre la percepción del espectador cuando un cartel publicitario utiliza 6 o 7 colores intensos sin una proporción 60-30-10?',
      '¿Por qué como diseñadores éticos nunca debemos utilizar imágenes con marcas de agua de bancos de stock comercial (Shutterstock, Getty)?',
    ],
  },

  // =========================================================================
  // SESIÓN 5: LOGO VECTORIAL & OPERACIONES BOOLEANAS
  // =========================================================================
  5: {
    sessionId: 5,
    sessionTitle: 'Logo Vectorial & Operaciones Booleanas: Geometría de Marca',
    toolName: 'Penpot.app',
    coreFormula: {
      title: 'Las Cuatro Operaciones Booleanas de Conjuntos Geométricos',
      formula: 'Unión (A ∪ B)  |  Diferencia / Resta (A \\ B)  |  Intersección (A ∩ B)  |  Exclusión (A △ B)',
      explanation: 'Permiten modelar siluetas complejas a partir de figuras primarias (círculos, cuadrados, triángulos) manteniendo la pureza de curvas Bézier.',
    },
    glossary: [
      {
        term: 'Isotipo (Símbolo de Marca)',
        definition: 'La parte icónica, abstracta o figurativa de una identidad visual que se reconoce instantáneamente sin necesidad de leer ningún texto.',
        practicalTip: 'Ejemplos icónicos: el swoosh de Nike, la manzana de Apple, el pájaro de Twitter o el escudo de Ekirayá.',
      },
      {
        term: 'Operación Booleana de Unión',
        definition: 'Fusión que combina dos o más formas geométricas superpuestas en un único trazado vectorial cerrado continuo.',
        practicalTip: 'Úsala para crear siluetas de animales, nubes o figuras compuestas a partir de círculos y rectángulos.',
      },
      {
        term: 'Operación de Diferencia / Resta (Subtract)',
        definition: 'Técnica en la que la forma geométrica superior actúa como cuchilla de troquel para perforar o calar la forma inferior.',
        practicalTip: 'Ideal para hacer medialunas (restando un círculo de otro) o troquelar ojos o estrellas en un escudo.',
      },
      {
        term: 'Operación de Intersección',
        definition: 'Conserva únicamente la zona geométrica común donde todas las figuras seleccionadas coinciden.',
        practicalTip: 'Ideal para diseñar hojas vegetales perfectas a partir de la superposición de dos círculos idénticos.',
      },
      {
        term: 'Prueba del Favicon (Test de los 16×16px)',
        definition: 'Evaluación técnica de síntesis que verifica si un isotipo conserva su legibilidad y reconocimiento al reducirse al tamaño de un icono de pestaña de navegador.',
        practicalTip: 'Si tu logo se vuelve una mancha irreconocible a 16px, tiene exceso de líneas o detalles decorativos innecesarios.',
      },
      {
        term: 'Monocromía Estricta',
        definition: 'Principio que exige que un logotipo funcione perfectamente en blanco y negro puro antes de aplicarle gradientes o colores.',
        practicalTip: 'Garantiza que la marca se pueda bordar en un uniforme, grabar en metal, troquelar o imprimir en una sola tinta económica.',
      },
    ],
    shortcuts: [
      { action: 'Herramienta Selección', key: 'V', app: 'Penpot' },
      { action: 'Editar Nodos de la figura', key: 'Enter (con figura seleccionada)', app: 'Penpot' },
      { action: 'Herramienta Pluma Bézier', key: 'P', app: 'Penpot' },
      { action: 'Mantener proporciones 1:1 al dibujar', key: 'Mantener tecla Shift', app: 'Penpot' },
      { action: 'Dibujar desde el centro de la figura', key: 'Shift + Alt', app: 'Penpot' },
      { action: 'Exportar selección a SVG', key: 'Menú Exportar > SVG', app: 'Penpot' },
    ],
    proTips: [
      'Menos nodos es igual a mayor elegancia. Elimina los nodos redundantes para lograr contornos suaves y aerodinámicos.',
      'Sigue la filosofía de Mies van der Rohe: "Menos es más". Quita cualquier elemento que no sea estrictamente indispensable.',
      'Exporta tu isotipo en dos archivos: un .SVG vectorial puro y un .PNG de 512×512px con fondo transparente.',
    ],
    reflectionQuestions: [
      '¿Por qué los logos de marcas centenarias (como Shell, Pepsi o Starbucks) se han vuelto cada vez más geométricos y planos a lo largo de las décadas?',
      '¿Qué ocurre cuando intentas bordar en un saco de lana un logotipo que tiene degradados de color y sombras en mapa de bits?',
    ],
  },

  // =========================================================================
  // SESIÓN 6: COMPOSICIÓN & CONTRASTE ACCESIBLE WCAG
  // =========================================================================
  6: {
    sessionId: 6,
    sessionTitle: 'Composición & Contraste Accesible: Regla de Tercios y WCAG 2.1',
    toolName: 'Canva.com & Simulador WCAG',
    coreFormula: {
      title: 'Algoritmo Científico de Contraste W3C WCAG 2.1',
      formula: 'Ratio = (L1 + 0.05) / (L2 + 0.05)  |  Nivel AA ≥ 4.5:1  |  Nivel AAA ≥ 7.0:1',
      explanation: 'Donde L1 es la luminancia relativa del color más brillante y L2 del más oscuro. El umbral 4.5:1 garantiza lectura sin fatiga ocular.',
    },
    glossary: [
      {
        term: 'Regla de los Tercios',
        definition: 'Retícula compositiva que divide el espacio en 9 cuadrantes iguales mediante dos líneas verticales y dos horizontales equidistantes.',
        practicalTip: 'Las 4 intersecciones centrales son "puntos focales naturales". Ubica allí los elementos de mayor interés visual.',
      },
      {
        term: 'Espacio Negativo (Aire / Margen)',
        definition: 'El área vacía o no ocupada alrededor y entre los elementos de una composición gráfica.',
        practicalTip: 'El espacio negativo no es espacio perdido: le da jerarquía, sofisticación y descanso óptico a la vista del usuario.',
      },
      {
        term: 'Pautas de Accesibilidad Web (W3C WCAG 2.1)',
        definition: 'Conjunto internacional de estándares técnicos para asegurar que los contenidos digitales sean accesibles para personas con baja visión o daltonismo.',
        practicalTip: 'En la Unión Europea y EE.UU. cumplir el Nivel AA es un requisito legal en sitios educativos y corporativos.',
      },
      {
        term: 'Nivel AA de Accesibilidad',
        definition: 'Exige una relación de contraste mínima de 4.5:1 para texto normal (<18pt) y de 3.0:1 para textos grandes (≥18pt o negrita ≥14pt).',
        practicalTip: 'Verifica los códigos HEX de tu diseño en el simulador matemático integrado en esta plataforma.',
      },
      {
        term: 'Luminancia Relativa',
        definition: 'Medida fotométrica que calcula el brillo percibido de un color en pantalla ponderando las sensibilidades del ojo humano (Rojo 21.26%, Verde 71.52%, Azul 7.22%).',
        practicalTip: 'El ojo humano percibe el verde y el amarillo con altísima luminancia; por eso texto blanco sobre fondo amarillo tiene un ratio pésimo (<1.4:1).',
      },
    ],
    shortcuts: [
      { action: 'Mostrar Reglas y Guías', key: 'Shift + R', app: 'Canva' },
      { action: 'Añadir Caja de Texto', key: 'T', app: 'Canva' },
      { action: 'Alinear y distribuir equitativamente', key: 'Posición > Organizar', app: 'Canva' },
      { action: 'Duplicar elemento en línea recta', key: 'Alt + Arrastre', app: 'Canva' },
    ],
    proTips: [
      'Nunca confíes solo en tu gusto personal sobre si dos colores combinan: compruébalo siempre matemáticamente con el test WCAG.',
      'Si un texto no alcanza el ratio de 4.5:1, tienes dos opciones rápidas: oscurecer el fondo o aclarar la tipografía.',
      'Evita centrar todos los textos de una diapositiva: la alineación a la izquierda es mucho más descansada para el ojo que lee en español.',
    ],
    reflectionQuestions: [
      '¿Cómo afecta a un estudiante con baja visión o daltonismo leer una diapositiva con texto verde claro sobre fondo blanco?',
      '¿Por qué el diseño asimétrico apoyado en la regla de tercios resulta psicológicamente más dinámico que centrar todo rígidamente en el medio?',
    ],
  },

  // =========================================================================
  // SESIÓN 7: JERARQUÍA TIPOGRÁFICA & CHECKPOINT 2
  // =========================================================================
  7: {
    sessionId: 7,
    sessionTitle: 'Jerarquía Tipográfica: Escala de 3 Niveles & Prueba de los 2 Metros',
    toolName: 'Canva.com',
    coreFormula: {
      title: 'Escala Modular de Jerarquía Tipográfica',
      formula: 'Nivel 1: Titular (>36pt / Bold)  ->  Nivel 2: Subtítulo (18-24pt / Med)  ->  Nivel 3: Cuerpo (11-14pt / Regular / 1.5x)',
      explanation: 'Establece un recorrido de lectura estructurado en el que el cerebro comprende la idea central en los primeros 3 segundos.',
    },
    glossary: [
      {
        term: 'Jerarquía Tipográfica',
        definition: 'Organización visual de los textos mediante variaciones de tamaño, grosor (peso), espaciado y color para orientar el orden de lectura.',
        practicalTip: 'Permite que el lector escanee velozmente el contenido y decida qué partes leer en detalle.',
      },
      {
        term: 'Tipografías Serif vs. Sans-Serif',
        definition: 'Serif (con remates o patines terminales) evocan tradición, elegancia y libros clásicos. Sans-Serif (palo seco o sin remates) transmiten modernidad y nitidez en pantallas.',
        practicalTip: 'Fórmula ganadora: titular Serif con personalidad + cuerpo Sans-Serif ultra legible.',
      },
      {
        term: 'Interlineado (Leading / Line-Height)',
        definition: 'Espaciado vertical entre las líneas de un párrafo medido desde la línea base. El rango óptimo en textos es de 140% a 160% del tamaño de la fuente.',
        practicalTip: 'Un interlineado muy apretado (<110%) fatiga la vista; uno muy amplio (>180%) desconecta las líneas.',
      },
      {
        term: 'Interletrado (Tracking)',
        definition: 'Espaciado uniforme que se aplica entre todas las letras de una palabra o frase.',
        practicalTip: 'Añadir un ligero tracking (+50 a +100) en titulares en mayúsculas sostenidas les otorga elegancia premium.',
      },
      {
        term: 'Regla de Máximo 2 Familias Tipográficas',
        definition: 'Mandato profesional de diseño que restringe a 2 la cantidad de tipos de letra en una misma pieza gráfica.',
        practicalTip: 'Usa las variantes de una misma familia (Light, Regular, SemiBold, Bold) antes de agregar una fuente diferente.',
      },
      {
        term: 'Prueba de los 2 Metros (Test de 3 Segundos)',
        definition: 'Validación física en la que te alejas 2 metros de la pantalla: si en 3 segundos no puedes leer el título y reconocer el logo, la jerarquía falló.',
        practicalTip: 'Pruébalo con tu compañero de mesa antes de solicitar la revisión docente del Checkpoint 2 (CP-2).',
      },
    ],
    shortcuts: [
      { action: 'Negrita (Bold)', key: 'Ctrl + B', app: 'Canva' },
      { action: 'Cursiva (Italic)', key: 'Ctrl + I', app: 'Canva' },
      { action: 'Mayúsculas sostenidas', key: 'Ctrl + Shift + K', app: 'Canva' },
      { action: 'Alinear a la izquierda', key: 'Ctrl + Shift + L', app: 'Canva' },
      { action: 'Alinear al centro', key: 'Ctrl + Shift + C', app: 'Canva' },
      { action: 'Modo Presentación pantalla completa', key: 'Ctrl + Alt + P', app: 'Canva' },
    ],
    proTips: [
      'Para superar el Checkpoint 2 (CP-2) debes integrar el póster rasterizado de Photopea con tu logotipo vectorial de Penpot respetando máximo 2 tipografías.',
      'Alinea siempre los párrafos de más de 3 líneas a la izquierda. El texto justificado genera "ríos blancos" feos entre palabras.',
      'Si una palabra de tu titular es crucial, cámbiale el color al tono de acento del 10% para que resalte inmediatamente.',
    ],
    reflectionQuestions: [
      '¿Qué ocurre psicológicamente con un lector cuando entra a un póster o diapositiva que mezcla 5 tipografías de estilos incompatibles?',
      '¿Por qué en diseño web y cartelería digital las tipografías Sans-Serif suelen dominar frente a las tipografías góticas o script?',
    ],
  },

  // =========================================================================
  // SESIÓN 8: RETO FINAL: IMAGEN, MARCA PERSONAL & MINI WEBSITE
  // =========================================================================
  8: {
    sessionId: 8,
    sessionTitle: 'Reto Final: Ecosistema de Imagen, Marca Personal & Mini Website',
    toolName: 'Penpot · Photopea · Canva Websites',
    coreFormula: {
      title: 'Ecuación Integral del Ecosistema de Marca Digital',
      formula: 'Identidad Verbal + Logo .SVG (Penpot) + Banner .PSD (Photopea) + Mini Website (Canva) = Dossier Oficial A4',
      explanation: 'Una marca profesional no es una imagen suelta: es un sistema coordinado que transmite un mismo mensaje en todos los puntos de contacto.',
    },
    glossary: [
      {
        term: 'Ecosistema de Marca (Brand Ecosystem)',
        definition: 'Conjunto unificado de activos visuales, verbales y digitales coordinados bajo una misma guía de estilo (paleta HEX, fuentes, tono y valores).',
        practicalTip: 'Si cambias de colores en el website respecto a tu póster o logo, destruyes la coherencia de tu marca personal.',
      },
      {
        term: 'Mini Website / Landing Page',
        definition: 'Sitio web responsivo de una sola página estructurado verticalmente para presentar la propuesta de valor, piezas gráficas y vías de contacto.',
        practicalTip: 'En Canva Websites, publica tu proyecto como sitio web con navegación para obtener una URL pública accesible.',
      },
      {
        term: 'Sección Hero (Portada de Impacto)',
        definition: 'El primer bloque visible del sitio web antes de hacer scroll. Reúne el isotipo vectorial, titular con la propuesta de valor, eslogan y botón de acción (CTA).',
        practicalTip: 'El fondo debe incluir el banner retocado en Photopea con contraste medido para que el texto sea perfectamente legible.',
      },
      {
        term: 'Diseño Web Responsivo (Mobile First)',
        definition: 'Capacidad de un diseño para adaptarse armónicamente a pantallas de escritorio, tablets y teléfonos móviles sin cortes ni deformaciones.',
        practicalTip: 'Antes de entregar tu proyecto, activa el botón de vista móvil en Canva y verifica que los botones no se tapen.',
      },
      {
        term: 'Botón de Llamado a la Acción (CTA)',
        definition: 'Elemento interactivo pintado con el color de acento del 10% que invita al usuario a realizar una acción prioritaria (ej. "Ver Portafolio", "Contáctame").',
        practicalTip: 'Debe contrastar intensamente con el fondo y tener un texto directo y activo.',
      },
      {
        term: 'Dossier Oficial de Marca Personal A4',
        definition: 'Documento técnico e institucional exportable en PDF que consolida el nombre de marca, eslogan, paleta 60-30-10, enlaces de evidencias y firma docente CP-3.',
        practicalTip: 'Es el certificado imprimible que acredita el dominio de las 8 sesiones de Diseño Gráfico del Colegio Bilingüe Ekirayá.',
      },
    ],
    shortcuts: [
      { action: 'Publicar Sitio Web', key: 'Botón superior derecho [Publicar sitio web]', app: 'Canva Websites' },
      { action: 'Previsualizar en Celular', key: 'Icono de Smartphone en la barra', app: 'Canva' },
      { action: 'Exportar Dossier Oficial A4 a PDF', key: 'Botón "Descargar Dossier" o Ctrl + P', app: 'Plataforma Ekirayá' },
      { action: 'Guardar respaldo en Google Drive', key: 'Arrastrar archivos a carpeta compartida', app: 'Google Drive' },
    ],
    proTips: [
      'Comprueba que el logotipo insertado en el header del website esté en .SVG o .PNG con fondo transparente, jamás con un recuadro blanco alrededor.',
      'Guarda en una carpeta de Google Drive los 4 entregables obligatorios: 1) Archivo .SVG de Penpot, 2) Archivo .PSD de Photopea, 3) URL pública del website, 4) Dossier A4 en PDF.',
      'Para tu Pitch final de 2 minutos, ten abiertas en el navegador 3 pestañas listas: tu website publicado, tu logo en Penpot y tu póster en Photopea.',
    ],
    reflectionQuestions: [
      '¿Qué aprendizajes sobre perseverancia y autonomía te dejó tener que resolver problemas de capas, máscaras y contraste a lo largo de las 8 sesiones?',
      '¿Cómo puede ayudarte tener una marca personal y un portafolio web para tus proyectos académicos, de emprendimiento o universitarios?',
    ],
  },
};
