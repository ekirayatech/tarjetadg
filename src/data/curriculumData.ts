import { ChapterData } from '../types';

export const curriculumData: ChapterData[] = [
  {
    id: 1,
    title: 'CAPÍTULO 1: Imagen Digital & Edición',
    subtitle: 'Fundamentos de mapa de bits, capas y máscaras no destructivas',
    badge: 'Photopea & Penpot',
    color: 'from-[#7dd3fc] to-[#7dd3fc]',
    sessions: [
      {
        id: 1,
        title: 'Sesión 1 · Píxeles vs. Vectores',
        subtitle: 'Resolución espacial, mapa de bits (raster) vs ecuaciones matemáticas (SVG)',
        tool: 'Photopea & Penpot',
        link: 'https://www.photopea.com',
        badge: 'Fundamentos',
        simulatorType: 'zoom',
        slides: [
          {
            title: '1. Mapa de Bits (Gráficos Raster)',
            content: 'Las fotografías en formatos como JPG, PNG o WebP están construidas por una matriz bidimensional fija de celdas cuadradas llamadas píxeles.',
            bullets: [
              'Cada píxel almacena información numérica de color (RGB: Rojo, Verde, Azul).',
              'Al ampliar una imagen más allá de su resolución nativa, el software debe inventar (interpolar) información.',
              'Consecuencia: se produce el efecto visual conocido como "pixelado" o artefactos de compresión con bordes dentados.'
            ],
            tipNote: 'Clave de Observación: Compara visualmente cómo reacciona una foto frente a un dibujo lineal al hacer zoom.'
          },
          {
            title: '2. Gráficos Vectoriales (Vectores SVG)',
            content: 'Los gráficos vectoriales no almacenan píxeles, sino ecuaciones matemáticas que describen puntos coordenados (nodos), líneas, curvas Bézier y rellenos.',
            bullets: [
              'Son escalables infinitamente sin perder ni un 0.01% de nitidez.',
              'Ideales para identidades visuales, logotipos, iconografía y tipografía digital.',
              'Tienen un peso en bytes extremadamente reducido y optimizado para la web.'
            ],
            tipNote: 'Práctica Visual: Experimenta creando figuras básicas en el editor vectorial y ampliándolas al 1200%.'
          },
          {
            title: '3. Criterio Profesional de Elección',
            content: '¿Cuándo usar cada formato en tu flujo de trabajo de diseño?',
            bullets: [
              'Usa Raster (Photopea): Fotografías de personas, paisajes, texturas complejas, efectos de luz y pintura digital.',
              'Usa Vector (Penpot): Isotipos de marca, tipografías, señalética, logotipos y elementos de interfaz de usuario.',
              'Regla de oro: Nunca diseñes un logotipo en mapa de bits si planeas imprimirlo en gran formato.'
            ],
            tipNote: 'Pregunta Guía: Reflexiona sobre las marcas que ves a diario (Nike, Apple, Ekirayá). ¿Por qué sus logos son vectoriales?'
          }
        ],
        quiz: {
          q: '¿Qué sucede físicamente con una figura geométrica vectorial SVG cuando se amplía al 1200% de zoom en pantalla?',
          options: [
            'Se distorsiona y se ven cuadros pixelados en los bordes',
            'Mantiene sus bordes 100% nítidos porque el procesador recalcula las curvas',
            'Se pierde la capa de color y se transforma a JPG',
            'Se borra la memoria RAM del navegador'
          ],
          correct: 1,
          explanation: '¡Exacto! Los vectores se basan en fórmulas matemáticas de coordenadas y curvas Bézier, por lo que el renderizador redibuja los bordes con máxima nitidez sin importar el nivel de ampliación.'
        },
        visualSteps: [
          {
            title: 'Paso 1: Análisis Raster en Photopea',
            tool: 'Photopea.com',
            shortcut: 'Z (Lupa) / Ctrl + +',
            desc: 'Abre Photopea, ve a Archivo > Abrir y carga una fotografía. Presiona la tecla Z para activar la lupa y haz zoom al 800% sobre un detalle para observar la retícula de píxeles.',
            tip: 'Inspecciona en Imagen > Tamaño de Imagen los píxeles de ancho y alto.'
          },
          {
            title: 'Paso 2: Comprobación Vectorial en Penpot',
            tool: 'Penpot.app',
            shortcut: 'E (Círculo) / R (Rectángulo)',
            desc: 'Abre Penpot, dibuja un círculo perfecto manteniendo la tecla Shift. Haz zoom al 1200% con Ctrl+Rueda del ratón y comprueba cómo el contorno permanece perfecto.',
            tip: 'Exporta ambos archivos: compara el peso en KB del SVG frente al PNG.'
          }
        ],
        checklist: [
          { id: 'c1_1', phase: 'Fase 1 · Teoría y Ejercicios', time: '15 min', text: 'Revisar las 4 cápsulas teóricas (7 min) y completar los 3 bloques de ejercicios interactivos (8 min)' },
          { id: 'c1_2', phase: 'Fase 2 · Práctica Raster', time: '15 min', text: 'Abrir una foto en Photopea, probar zoom al 800% y verificar dimensiones en el Simulador' },
          { id: 'c1_3', phase: 'Fase 3 · Práctica Vectorial', time: '15 min', text: 'Crear 2 formas geométricas compuestas en Penpot y probar zoom al 1200% sin pixelado' },
          { id: 'c1_4', phase: 'Fase 4 · Comparativa', time: '10 min', text: 'Exportar en SVG y PNG para comparar nitidez y peso en disco' },
          { id: 'c1_5', phase: 'Fase 5 · Quiz y Bitácora', time: '15 min', text: 'Resolver el Quiz de 5 preguntas (exportable PDF) y guardar hallazgos en la bitácora' }
        ]
      },
      {
        id: 2,
        title: 'Sesión 2 · Capas y Modos de Fusión',
        subtitle: 'Jerarquía visual, canales alfa, opacidad y algoritmos de mezcla cromática',
        tool: 'Photopea.com',
        link: 'https://www.photopea.com',
        badge: 'Composición',
        simulatorType: 'blend',
        slides: [
          {
            title: '1. El Paradigma de Capas',
            content: 'Las capas funcionan exactamente como láminas de acetato transparente apiladas una sobre otra en un proyector.',
            bullets: [
              'La capa superior oculta a las inferiores donde contiene píxeles opacos.',
              'Donde una capa es transparente (canal alfa vacío), permite ver lo que hay debajo.',
              'Nombrar y ordenar las capas es el primer hábito de un profesional del diseño.'
            ],
            tipNote: 'Metáfora Visual: Piensa en capas como collages físicos de papel calco y acetatos transparentes recortados.'
          },
          {
            title: '2. Opacidad vs Relleno',
            content: 'Modulan la cantidad de luz y color que atraviesa una capa.',
            bullets: [
              'Opacidad (0% a 100%): Afecta simultáneamente al contenido de los píxeles y a los estilos de capa (sombras, trazos).',
              'Relleno: Modifica únicamente la visibilidad de los píxeles base sin atenuar los efectos aplicados.',
              'Permite crear veladuras sutiles y atmósferas envolventes.'
            ],
            tipNote: 'Consejo Práctico: Ajusta el control deslizante en el simulador para comprobar el cambio de densidad cromática.'
          },
          {
            title: '3. Algoritmos de Modos de Fusión',
            content: 'Los modos de fusión ejecutan fórmulas matemáticas entre los valores de píxel de la capa activa y las inferiores.',
            bullets: [
              'Grupo Oscurecer (Multiplicar): Multiplica los valores de color. El blanco puro (#FFFFFF) se vuelve invisible.',
              'Grupo Aclarar (Trama / Screen): Invierte, multiplica e invierte. El negro puro (#000000) se vuelve invisible.',
              'Grupo Contraste (Superponer / Overlay): Combina Multiplicar y Trama según el brillo de las capas subyacentes.'
            ],
            tipNote: 'Uso Práctico: Para colocar humo o chispas con fondo negro, usa Trama. Para aplicar textura de papel viejo con fondo blanco, usa Multiplicar.'
          }
        ],
        quiz: {
          q: '¿Qué modo de fusión debes seleccionar si quieres integrar una textura de papel arrugado con fondo blanco eliminando por completo los blancos sin borrar?',
          options: [
            'Trama / Screen (Aclarar)',
            'Multiplicar / Multiply (Oscurecer)',
            'Diferencia / Difference',
            'Modo Normal al 10%'
          ],
          correct: 1,
          explanation: '¡Excelente! El modo Multiplicar multiplica matemáticamente los valores RGB; como el blanco tiene valor 1 (o 255), no altera las capas inferiores y desaparece de forma no destructiva.'
        },
        visualSteps: [
          {
            title: 'Paso 1: Organización de Capas',
            tool: 'Photopea.com',
            shortcut: 'Ctrl + G (Agrupar) / F2 (Renombrar)',
            desc: 'Carga 3 imágenes diferentes. Haz doble clic en cada capa para nombrarlas técnicamente: "Fondo", "Sujeto_Principal" y "Textura_Luz".',
            tip: 'Usa carpetas para mantener ordenado el panel de capas.'
          },
          {
            title: 'Paso 2: Aplicación de Fusión',
            tool: 'Photopea.com',
            shortcut: 'Menú desplegable de Fusión',
            desc: 'Ubica la capa de textura arriba. Abre el selector de modos de fusión en el panel de capas y prueba "Multiplicar" y "Superponer". Ajusta la opacidad al 65%.',
            tip: 'Presiona Shift + [+] o [-] para ciclar rápidamente entre modos de fusión.'
          }
        ],
        checklist: [
          { id: 'c2_1', phase: 'Fase 1 · Teoría y Ejercicios', time: '15 min', text: 'Explorar las 4 cápsulas de capas/fusión y resolver los 3 ejercicios interactivos' },
          { id: 'c2_2', phase: 'Fase 2 · Montaje y Fusión', time: '20 min', text: 'Importar 2-3 imágenes en Photopea, nombrar capas y aplicar Multiplicar / Trama' },
          { id: 'c2_3', phase: 'Fase 3 · Calibración', time: '10 min', text: 'Ajustar opacidad y relleno, probando mezclas previamente en el Simulador' },
          { id: 'c2_4', phase: 'Fase 4 · Estructura', time: '10 min', text: 'Agrupar capas en carpetas (Ctrl+G) y exportar máster editable (.PSD) y PNG' },
          { id: 'c2_5', phase: 'Fase 5 · Quiz y Bitácora', time: '15 min', text: 'Completar el Quiz evaluativo de la sesión y registrar el enlace en bitácora' }
        ]
      },
      {
        id: 3,
        title: 'Sesión 3 · Máscaras de Capa No Destructivas',
        subtitle: 'Canales en escala de grises, pincel suave y preservación de píxeles',
        tool: 'Photopea.com',
        link: 'https://www.photopea.com',
        badge: 'Técnica Pro',
        simulatorType: 'mask',
        slides: [
          {
            title: '1. Filosofía de Edición No Destructiva',
            content: 'En la industria profesional del diseño, la herramienta Borrador (E) está estrictamente prohibida para recortar elementos principales.',
            bullets: [
              'Al borrar con la goma, los píxeles originales se eliminan para siempre de la memoria.',
              'Si el cliente o el docente te pide recuperar una zona, tendrías que empezar de cero.',
              'La solución maestra es la Máscara de Capa: oculta sin destruir.'
            ],
            tipNote: 'Aprender del Error: Con máscaras puedes corregir cualquier trazo con un simple clic, fomentando la autonomía y la experimentación.'
          },
          {
            title: '2. La Regla del Blanco, Negro y Gris',
            content: 'Una máscara de capa es una imagen oculta en escala de grises vinculada a la capa visible.',
            bullets: [
              '⬛ Negro (#000000): Oculta completamente el contenido de la capa en esa zona.',
              '⬜ Blanco (#FFFFFF): Muestra al 100% el contenido de la capa.',
              '🩶 Escala de Grises: Genera grados proporcionales de transparencia (humo, cabello, degradados suaves).'
            ],
            tipNote: 'Regla Mnemotécnica: "El negro esconde, el blanco revela, el gris fusiona como niebla".'
          },
          {
            title: '3. Capas de Ajuste con Máscara Vinculada',
            content: 'Puedes aplicar ajustes tonales (Curvas, Niveles, Tono/Saturación) limitados a áreas específicas.',
            bullets: [
              'Cada capa de ajuste viene con su propia máscara incorporada.',
              'Pinta de negro sobre la máscara para proteger áreas que no quieres que cambien de color.',
              'Permite retoques fotográficos de alta precisión.'
            ],
            tipNote: 'Simulación en Vivo: En el simulador puedes alternar entre ver la máscara en blanco/negro y el resultado combinado.'
          }
        ],
        quiz: {
          q: 'Cuando tienes seleccionada la Máscara de Capa y pintas con un pincel de color NEGRO puro, ¿qué ocurre exactamente?',
          options: [
            'Pintas una mancha negra encima de la foto',
            'Ocultas temporalmente los píxeles de esa zona sin eliminarlos del archivo original',
            'Se borra el archivo PSD del disco duro',
            'Se cambia el contraste general de la pantalla'
          ],
          correct: 1,
          explanation: '¡Correcto! El negro en una máscara actúa como una cortina opaca: los píxeles siguen existiendo debajo intactos y basta con pintar de blanco para recuperarlos en cualquier momento.'
        },
        visualSteps: [
          {
            title: 'Paso 1: Vincular la Máscara',
            tool: 'Photopea.com',
            shortcut: 'Botón [Máscara de Raster]',
            desc: 'Selecciona la capa a recortar. En la parte inferior del panel de capas, haz clic en el icono de rectángulo con círculo en el centro ("Añadir máscara"). Aparecerá una miniatura blanca al lado.',
            tip: 'Asegúrate de tener seleccionada la miniatura de la máscara (recuadro blanco) y no la imagen.'
          },
          {
            title: 'Paso 2: Fundido con Pincel Suave',
            tool: 'Photopea.com',
            shortcut: 'B (Pincel) / X (Alternar Blanco/Negro)',
            desc: 'Selecciona el Pincel (B), pon la Dureza en 0% para bordes difuminados y asegúrate de pintar con color Negro (D para colores por defecto, X para alternar). Pasa el pincel por los bordes.',
            tip: 'Mantén pulsada la tecla Shift y haz clic en la miniatura de la máscara para encenderla y apagarla.'
          }
        ],
        checklist: [
          { id: 'c3_1', phase: 'Fase 1 · Teoría y Ejercicios', time: '15 min', text: 'Estudiar la regla Blanco/Negro en las cápsulas y completar los 3 ejercicios interactivos' },
          { id: 'c3_2', phase: 'Fase 2 · Pincelado en Máscara', time: '20 min', text: 'Superponer 2 fotos en Photopea, añadir Máscara y fundir con pincel suave (Dureza 0%)' },
          { id: 'c3_3', phase: 'Fase 3 · Ajuste Tonal', time: '10 min', text: 'Agregar capa de ajuste Tono/Saturación vinculada y probar en el Simulador' },
          { id: 'c3_4', phase: 'Fase 4 · Verificación PSD', time: '10 min', text: 'Comprobar con Shift+Clic que no hubo borrado destructivo y guardar archivo .PSD' },
          { id: 'c3_5', phase: 'Fase 5 · Quiz y Bitácora', time: '15 min', text: 'Responder el Quiz de 5 preguntas (exportar PDF si aplica) y guardar evidencia' }
        ]
      },
      {
        id: 4,
        title: 'Sesión 4 · Póster de Identidad & Checkpoint 1',
        subtitle: 'Armonía de color 60-30-10, licencias libres y punto de control docente',
        tool: 'Photopea.com',
        link: 'https://www.photopea.com',
        badge: 'Hito Evaluativo',
        simulatorType: 'palette',
        checkpoint: {
          code: 'CP-1',
          title: 'PUNTO DE CONTROL 1: Dominio de Edición Raster',
          description: 'Validación obligatoria por el docente guía. Se verificará: lienzo de 1080x1080px, mínimo 5 capas organizadas, 2 máscaras no destructivas activas y paleta 60-30-10.'
        },
        slides: [
          {
            title: '1. La Regla Cromática 60-30-10',
            content: 'Es una fórmula clásica de diseño y arquitectura de interiores para garantizar balance visual armónico.',
            bullets: [
              '60% Color Dominante: Usualmente fondos neutros o tonos profundos institucionales (da estabilidad).',
              '30% Color Secundario: Estructura, marcos, tarjetas o elementos tipográficos de soporte.',
              '10% Color de Acento: Botones, llamados de acción (CTA) y focos visuales de máxima atención.'
            ],
            tipNote: 'Psicología Visual: El cerebro humano busca orden visual. La proporción 60-30-10 reduce la fatiga visual.'
          },
          {
            title: '2. Ética Digital y Licencias Creative Commons',
            content: 'Todo diseñador profesional debe respetar la propiedad intelectual y el derecho de autor.',
            bullets: [
              'Solo utilizamos recursos de dominio público o CC0 (Unsplash, Pexels, Pixabay).',
              'Debes registrar la URL de procedencia y autor en la bitácora de evidencias.',
              'Nunca uses imágenes con marcas de agua de bancos de stock comerciales.'
            ],
            tipNote: 'Responsabilidad Social: El cuaderno Ekirayá inculca el uso ético de los recursos abiertos y de libre distribución.'
          },
          {
            title: '3. Requisitos Técnicos del Punto de Control 1',
            content: 'Tu proyecto debe superar la revisión técnica del docente guía antes de avanzar al Capítulo 2.',
            bullets: [
              'Lienzo oficial: 1080 x 1080 píxeles a 72 DPI (formato cuadrado digital).',
              'Mínimo 5 capas etiquetadas con nombres técnicos.',
              'Al menos 2 máscaras de capa no destructivas activas.',
              'Paleta 60-30-10 claramente definida y documentada.'
            ],
            tipNote: 'Punto de control presencial con clave de desbloqueo docente (2025 o 1234).'
          }
        ],
        quiz: {
          q: 'En la regla de armonía cromática 60-30-10, ¿a qué elemento se debe destinar el 10% del diseño?',
          options: [
            'Al fondo general de toda la pantalla',
            'Al color de acento, foco visual y llamados a la acción (botones/títulos clave)',
            'A los textos largos de párrafo',
            'A las marcas de agua transparentes'
          ],
          correct: 1,
          explanation: '¡Excelente! El 10% es el acento cromático: debe resaltar con fuerza para guiar la mirada del espectador exactamente a donde tú quieres que mire.'
        },
        visualSteps: [
          {
            title: 'Paso 1: Bocetación Analógica',
            tool: 'Cuaderno Físico',
            shortcut: 'Lápiz y Papel',
            desc: 'Traza 2 bocetos rápidos con la distribución de espacios en tu cuaderno físico. Selecciona la muestra de 3 colores (60-30-10).',
            tip: 'Define qué emoción quieres transmitir: serenidad, energía o elegancia.'
          },
          {
            title: 'Paso 2: Montaje Técnico en Photopea',
            tool: 'Photopea.com',
            shortcut: 'Ctrl + Alt + N (Nuevo Proyecto)',
            desc: 'Crea un lienzo de 1080x1080px. Aplica el fondo 60%, coloca los sujetos con máscaras suaves y añade los acentos del 10% con formas vectoriales.',
            tip: 'Guarda continuamente tu archivo con Ctrl+S para no perder avances.'
          }
        ],
        checklist: [
          { id: 'c4_1', phase: 'Fase 1 · Teoría, Boceto y Ejercicios', time: '15 min', text: 'Revisar regla 60-30-10, completar los 3 ejercicios y trazar 1 boceto rápido de distribución' },
          { id: 'c4_2', phase: 'Fase 2 · Producción del Póster', time: '25 min', text: 'Diseñar póster en Photopea (1080×1080px, 5 capas, 2 máscaras, paleta 60-30-10 y fotos libres)' },
          { id: 'c4_3', phase: 'Fase 3 · Validación CP-1', time: '10 min', text: 'Presentar estación al docente guía para aprobar el Punto de Control 1 (Clave requerida)' },
          { id: 'c4_4', phase: 'Fase 4 · Exportación y Fuente', time: '10 min', text: 'Exportar PNG final y anotar URLs de atribución de imágenes libres en la bitácora' },
          { id: 'c4_5', phase: 'Fase 5 · Quiz Evaluativo', time: '10 min', text: 'Completar el Quiz de la Sesión 4 y guardar respaldo en la nube' }
        ]
      }
    ]
  },
  {
    id: 2,
    title: 'CAPÍTULO 2: Logo, Composición & Marca Personal',
    subtitle: 'Vectores booleanos, contraste cromático, jerarquía tipográfica y feria de proyectos',
    badge: 'Penpot & Canva',
    color: 'from-[#bae6fd] to-[#7dd3fc]',
    sessions: [
      {
        id: 5,
        title: 'Sesión 5 · Logo Vectorial & Operaciones Booleanas',
        subtitle: 'Morfología de marca, isotipos geométricos y edición de nodos',
        tool: 'Penpot.app',
        link: 'https://penpot.app',
        badge: 'Identidad',
        simulatorType: 'boolean',
        slides: [
          {
            title: '1. Principios del Isotipo Memorable',
            content: 'Un logotipo profesional debe ser simple, sintetizado, memorable y funcional en cualquier escala.',
            bullets: [
              'Prueba del Favicon: Si se reduce a 16x16 píxeles en la pestaña de un navegador, ¿sigue reconociéndose?',
              'Monocromía: Antes de ponerle color, debe funcionar perfectamente en blanco y negro puro.',
              'Síntesis: Menos es más. Elimina todo detalle decorativo que no aporte al concepto.'
            ],
            tipNote: 'Concepto Montessori: La abstracción geométrica permite construir ideas complejas desde formas elementales.'
          },
          {
            title: '2. Las Cuatro Operaciones Booleanas',
            content: 'Combinan dos o más figuras geométricas cerradas para esculpir siluetas complejas.',
            bullets: [
              'Unión: Fusiona todas las formas en una sola silueta continua.',
              'Diferencia / Resta: Recorta la figura superior de la inferior (troquelado como un molde de galletas).',
              'Intersección: Conserva únicamente la zona geométrica común donde ambas figuras coinciden.',
              'Exclusión: Conserva todo excepto el área donde ambas se tocan.'
            ],
            tipNote: 'Experimenta en el simulador interactivo para ver en tiempo real cómo cambia la geometría.'
          },
          {
            title: '3. Control Quirúrgico de Nodos y Curvas Bézier',
            content: 'Pasa de la geometría estricta a la fluidez orgánica mediante nodos.',
            bullets: [
              'Puntos de ancla rectos (esquinas) vs. Puntos suaves (con manejadores tangentes).',
              'Alinear y distribuir uniformemente los nodos garantiza curvas aerodinámicas sin abolladuras.',
              'Exportación definitiva: el formato SVG conserva la pureza matemática.'
            ],
            tipNote: 'Tip de Eficiencia: Usa el teclado para alternar entre selección global y edición de nodos en Penpot.'
          }
        ],
        quiz: {
          q: '¿Qué operación booleana debes emplear si deseas calar o troquelar un agujero con forma de estrella en medio de un círculo sólido?',
          options: [
            'Unión',
            'Diferencia / Resta (Subtract)',
            'Intersección',
            'Duplicado de capa'
          ],
          correct: 1,
          explanation: '¡Exacto! La Diferencia o Resta utiliza la forma superior como cuchilla de troquel para perforar la silueta inferior, creando una ventana transparente.'
        },
        visualSteps: [
          {
            title: 'Paso 1: Geometría de Base',
            tool: 'Penpot.app',
            shortcut: 'R (Rectángulo) / E (Círculo)',
            desc: 'Crea dos figuras superpuestas en Penpot. Selecciona ambas manteniendo presionado Shift.',
            tip: 'Activa la cuadrícula magnética para que las figuras encajen a la perfección.'
          },
          {
            title: 'Paso 2: Operación Booleana y Exportación',
            tool: 'Penpot.app',
            shortcut: 'Barra superior de Booleanas',
            desc: 'Presiona el botón "Diferencia" en la barra de herramientas superior. Haz doble clic para ajustar los nodos con la herramienta pluma. Exporta como SVG.',
            tip: 'Verifica la silueta exportando también una versión a 32x32px para comprobar legibilidad.'
          }
        ],
        checklist: [
          { id: 'c5_1', phase: 'Fase 1 · Teoría y Ejercicios', time: '15 min', text: 'Explorar las 4 cápsulas booleanas, probar el Simulador y completar los 3 ejercicios' },
          { id: 'c5_2', phase: 'Fase 2 · Boceto y Vectorización', time: '20 min', text: 'Bosquejar 2 ideas rápidas en papel y construir el isotipo en Penpot con operaciones booleanas' },
          { id: 'c5_3', phase: 'Fase 3 · Ajuste de Nodos', time: '10 min', text: 'Suavizar curvas Bézier con edición directa de nodos' },
          { id: 'c5_4', phase: 'Fase 4 · Test Favicon y SVG', time: '10 min', text: 'Probar versión en blanco y negro a 16px/200px y exportar máster SVG + PNG sin fondo' },
          { id: 'c5_5', phase: 'Fase 5 · Quiz y Bitácora', time: '15 min', text: 'Resolver el Quiz de Sesión 5 y guardar el enlace del isotipo en bitácora' }
        ]
      },
      {
        id: 6,
        title: 'Sesión 6 · Composición & Contraste Accesible WCAG',
        subtitle: 'Regla de tercios, peso visual y cálculo de contraste cromático 4.5:1',
        tool: 'Canva.com',
        link: 'https://www.canva.com',
        badge: 'Composición & Color',
        simulatorType: 'wcag',
        slides: [
          {
            title: '1. La Regla de los Tercios y Puntos Áureos',
            content: 'Divide el lienzo con dos líneas horizontales y dos verticales equidistantes creando 9 cuadrantes iguales.',
            bullets: [
              'Las 4 intersecciones centrales son "puntos focales naturales" donde el ojo humano se posa de forma instintiva.',
              'Colocar los elementos principales en estas intersecciones genera dinamismo y equilibrio asimétrico.',
              'Evita centrar todo rígidamente en el medio a menos que busques simetría ceremonial.'
            ],
            tipNote: 'Ritmo Visual: Lee el espacio gráfico como una partitura musical, con silencios y notas fuertes.'
          },
          {
            title: '2. Accesibilidad Digital y Estándar W3C WCAG 2.1',
            content: 'El diseño profesional exige que cualquier persona, incluidas aquellas con daltonismo o baja agudeza visual, pueda leer tu diseño.',
            bullets: [
              'Nivel AA (Mínimo legal/educativo): Ratio de contraste de 4.5:1 para texto normal y 3.0:1 para texto grande (>18pt).',
              'Nivel AAA (Excelente accesibilidad): Ratio de contraste superior a 7.0:1.',
              'No dependas únicamente del color para comunicar significado (añade iconos o texto descriptivo).'
            ],
            tipNote: 'Diseño Inclusivo: Un buen diseñador no solo hace piezas bonitas, sino piezas universalmente legibles.'
          },
          {
            title: '3. El Algoritmo Matemático de Luminancia',
            content: 'El contraste no se mide por gusto personal, sino por la diferencia de luminancia relativa reflejada.',
            bullets: [
              'Los colores amarillo brillante y blanco tienen luminancias muy altas: poner texto blanco sobre fondo amarillo es ilegible (ratio <1.5:1).',
              'Usa fondos oscuros con texto claro, o fondos muy claros con tipografía oscura profunda.',
              'Verifica los códigos HEX (#FFFFFF, #334155) en nuestro simulador matemático integrado.'
            ],
            tipNote: 'Prueba el simulador WCAG de esta sesión para medir cualquier par de colores en vivo.'
          }
        ],
        quiz: {
          q: 'Según las pautas de accesibilidad web W3C WCAG Nivel AA, ¿cuál es la relación mínima de contraste exigida entre texto regular y fondo?',
          options: [
            '1:1 (Idéntico)',
            '4.5:1 (Mínimo exigido para texto estándar)',
            '100:1 (Solo blanco y negro extremo)',
            '2.0:1 (Cualquier color suave)'
          ],
          correct: 1,
          explanation: '¡Correcto! El ratio 4.5:1 es el umbral científico internacional que garantiza que personas con discapacidades visuales moderadas puedan leer cómodamente sin fatiga ocular.'
        },
        visualSteps: [
          {
            title: 'Paso 1: Guías de Tercios en Canva',
            tool: 'Canva.com',
            shortcut: 'Menú Archivo > Mostrar Guías',
            desc: 'Abre tu lienzo en Canva. Activa las reglas y guías para dividir el espacio en 3 filas y 3 columnas. Ubica el foco principal en una intersección.',
            tip: 'Deja "aire" o espacio negativo alrededor de tus titulares para que respiren.'
          },
          {
            title: 'Paso 2: Validación de Contraste',
            tool: 'Simulador Integrado',
            shortcut: 'Calculadora WCAG',
            desc: 'Copia los códigos HEX de tu fondo y texto. Pégalos en el simulador WCAG de esta sesión para comprobar si obtienes la insignia verde de aprobación.',
            tip: 'Si el ratio da menor a 4.5, oscurece el fondo o aclara la tipografía.'
          }
        ],
        checklist: [
          { id: 'c6_1', phase: 'Fase 1 · Teoría y Ejercicios', time: '15 min', text: 'Leer las 4 cápsulas de tercios/WCAG y resolver los 3 ejercicios interactivos' },
          { id: 'c6_2', phase: 'Fase 2 · Rejilla en Canva', time: '15 min', text: 'Activar guías de tercios en Canva y ubicar elementos en los puntos focales naturales' },
          { id: 'c6_3', phase: 'Fase 3 · Medición WCAG', time: '15 min', text: 'Validar códigos HEX en el Simulador WCAG y calibrar hasta superar un ratio de 4.5:1' },
          { id: 'c6_4', phase: 'Fase 4 · Exportación', time: '10 min', text: 'Exportar comparativa antes/después del ajuste de contraste accesible' },
          { id: 'c6_5', phase: 'Fase 5 · Quiz y Bitácora', time: '15 min', text: 'Completar el Quiz de Sesión 6 y documentar los ratios WCAG logrados en bitácora' }
        ]
      },
      {
        id: 7,
        title: 'Sesión 7 · Jerarquía Tipográfica & Checkpoint 2',
        subtitle: 'Familias tipográficas, escala de 3 niveles y prueba de legibilidad a 2 metros',
        tool: 'Canva.com',
        link: 'https://www.canva.com',
        badge: 'Hito Evaluativo',
        simulatorType: 'typography',
        checkpoint: {
          code: 'CP-2',
          title: 'PUNTO DE CONTROL 2: Integración de Marca y Composición',
          description: 'Revisión docente presencial obligatoria. Se evalúa: integración del póster (Photopea) + logo vectorial (Penpot), máximo 2 fuentes y contraste WCAG >4.5:1 superado.'
        },
        slides: [
          {
            title: '1. Los Tres Niveles de Jerarquía Tipográfica',
            content: 'La tipografía no solo se lee, se mira. Guía la velocidad de escaneo del usuario.',
            bullets: [
              'Nivel 1 (Titular Principal): >36pt. Impactante, breve (3 a 5 palabras), comunica la propuesta de valor.',
              'Nivel 2 (Subtitulares y Secciones): 18 a 24pt. Organiza el contenido en bloques digeribles.',
              'Nivel 3 (Cuerpo de Texto y Metadatos): 11 a 14pt. Lectura cómoda, interlineado amplio (140-160%).'
            ],
            tipNote: 'Lectura Dinámica: Estructurar la información jerárquicamente guía el escaneo del ojo sin saturar la atención.'
          },
          {
            title: '2. La Regla de Oro: Máximo 2 Familias Tipográficas',
            content: 'Combinar demasiadas fuentes genera caos y resta profesionalismo a tu marca personal.',
            bullets: [
              'Fórmula Clásica: Una tipografía con personalidad para el titular (Display, Serif o Sans geométrica) + Una neutral y limpia para el cuerpo (Sans-Serif legible como Plus Jakarta Sans o Inter).',
              'Usa variaciones de peso (Bold, Medium, Regular) de la misma familia antes de agregar una fuente nueva.',
              'Cuida el espaciado entre letras (tracking) en mayúsculas.'
            ],
            tipNote: 'Consistencia de Marca: La repetición ordenada crea identidad institucional sólida.'
          },
          {
            title: '3. La Prueba de Lectura a 2 Metros (3 Segundos)',
            content: 'Test físico indispensable en publicidad y diseño de cartelería.',
            bullets: [
              'Pon tu diseño en pantalla completa o imprímelo en borrador.',
              'Aléjate 2 metros exactos de la pantalla.',
              'Si en 3 segundos no puedes leer el título y reconocer el logo, tu jerarquía ha fallado.'
            ],
            tipNote: 'Prueba Cooperativa: Realiza este test junto a tu compañero de mesa antes de llamar al profesor.'
          }
        ],
        quiz: {
          q: '¿Cuál es la recomendación profesional sobre la cantidad máxima de familias tipográficas a combinar en una misma pieza gráfica?',
          options: [
            'Máximo 2 familias tipográficas para garantizar coherencia y orden',
            'Al menos 6 familias para mostrar mucha variedad',
            'No hay límite, mientras más fuentes diferentes mejor',
            'Solo está permitido usar 1 sola palabra por página'
          ],
          correct: 0,
          explanation: '¡Exacto! Limitar el diseño a máximo 2 familias tipográficas bien contrastadas asegura elegancia, lectura fluida y consistencia de marca.'
        },
        visualSteps: [
          {
            title: 'Paso 1: Diagramación Integral',
            tool: 'Canva.com',
            shortcut: 'T (Añadir Caja de Texto)',
            desc: 'Integra en un solo diseño final el fondo de Photopea y el isotipo vectorial de Penpot. Define la caja de título con tamaño 48pt y peso Bold.',
            tip: 'Alinea los textos a la izquierda para mayor comodidad lectora en español.'
          },
          {
            title: 'Paso 2: Test de los 2 Metros',
            tool: 'Modo Presentación',
            shortcut: 'Ctrl + Alt + P (Presentar)',
            desc: 'Pon la pantalla en modo presentación. Levántate de tu silla, retrocede dos pasos grandes y verifica que el mensaje clave se entienda al instante.',
            tip: 'Si tienes dudas, ajusta el grosor de la tipografía.'
          }
        ],
        checklist: [
          { id: 'c7_1', phase: 'Fase 1 · Teoría y Ejercicios', time: '15 min', text: 'Revisar jerarquía tipográfica en cápsulas y completar los 3 ejercicios interactivos' },
          { id: 'c7_2', phase: 'Fase 2 · Ensamble y Tipografía', time: '25 min', text: 'Integrar póster (.PSD/.PNG) + logo (.SVG) en Canva aplicando 3 niveles con máximo 2 fuentes' },
          { id: 'c7_3', phase: 'Fase 3 · Test 2m y Validación CP-2', time: '15 min', text: 'Realizar prueba a 2 metros con un compañero y validar Punto de Control 2 con el docente' },
          { id: 'c7_4', phase: 'Fase 4 · Exportación Final', time: '5 min', text: 'Exportar la pieza final integrada en PDF de impresión y PNG' },
          { id: 'c7_5', phase: 'Fase 5 · Quiz y Bitácora', time: '10 min', text: 'Completar el Quiz evaluativo de la Sesión 7 y registrar enlace final' }
        ]
      },
      {
        id: 8,
        title: 'Sesión 8 · Reto Final: Imagen, Marca Personal & Mini Website',
        subtitle: 'Construcción integral del ecosistema de marca: logotipo, paleta, identidad visual, sitio web y dossier A4',
        tool: 'Penpot · Photopea · Canva Website',
        link: '#',
        badge: 'Reto Final',
        simulatorType: 'dossier',
        checkpoint: {
          code: 'CP-3',
          title: 'PUNTO DE CONTROL 3: Validación de Marca, Website y Certificación',
          description: 'Revisión integral del ecosistema construido (logo SVG, paleta 60-30-10, póster y mini website) y firma pedagógica para emitir el Dossier Oficial A4.'
        },
        slides: [
          {
            title: '1. El Reto a Construir: Ecosistema de Imagen y Marca',
            content: 'Tu desafío final consiste en integrar todo lo aprendido para construir y presentar una identidad de marca personal real y coherente, compuesta por cuatro pilares técnicos:',
            bullets: [
              'Identidad y Propósito de Marca: Define nombre comercial o personal, eslogan memorable y público objetivo.',
              'Logotipo Vectorial (.SVG): Diseña un isotipo o imagotipo geométrico limpio y escalable en versión a color y monocromática.',
              'Sistema de Color (60-30-10) y Tipografía: Establece 3 códigos HEX con contraste accesible WCAG (>= 4.5:1) y máximo 2 familias tipográficas.',
              'Mini Website / Landing Page: Publica un sitio web de una página que reúna tu marca, logotipo, banner visual, portafolio de piezas y contacto.'
            ],
            tipNote: 'Visión de Portafolio: Una marca profesional no vive aislada en una sola imagen; funciona coordinada en piezas gráficas, logotipo y presencia web.'
          },
          {
            title: '2. Herramientas y Características Técnicas Obligatorias',
            content: 'Cada componente del reto debe construirse con la herramienta adecuada y cumplir especificaciones verificables:',
            bullets: [
              'Penpot.app -> Logotipo Vectorial: Trazado con operaciones booleanas y nodos suavizados, exportado en .SVG y legible hasta a 16px (favicon).',
              'Photopea.com -> Banner & Póster Hero: Imagen raster 1080×1080px o 1920×1080px editada con capas nombradas y máscaras no destructivas (.PSD + .PNG).',
              'Canva.com (Canva Websites) -> Mini Website: Sitio responsivo de 4 secciones (Hero, Sobre la Marca, Galería de Trabajos, Pie/Contacto) con regla de tercios y aire.',
              'Google Drive & Cuaderno -> Respaldo y Dossier A4: Archivos editables guardados en la nube y ficha técnica consolidada.'
            ],
            tipNote: 'Regla de Integración: Usa exactamente los mismos 3 códigos HEX (60-30-10) y las mismas 2 tipografías en tu logo, póster y website.'
          },
          {
            title: '3. Sustentación del Reto, Website y Dossier Oficial A4',
            content: 'El cierre del ciclo combina la demostración práctica de tu marca y website con la reflexión metacognitiva sobre tu proceso:',
            bullets: [
              'Pitch Técnico de 2 Minutos: Explica por qué elegiste tus colores, cómo construiste el logo en Penpot, cómo editaste en Photopea y navega tu website en vivo.',
              'Prueba Multi-Dispositivo: Comprueba que tu mini website se lea con nitidez tanto en computador como en vista móvil.',
              'Emisión del Dossier A4: Documenta tu enlace web, códigos HEX y valida el Checkpoint CP-3 para descargar tu portafolio oficial.'
            ],
            tipNote: '¡Culminas las 8 sesiones con una identidad digital completa lista para usar en proyectos académicos o emprendimientos reales!'
          }
        ],
        quiz: {
          q: 'En el reto final de Imagen y Marca de la Sesión 8, ¿qué herramienta y formato garantizan que el logotipo escale con nitidez desde un favicon de 16px hasta un banner web?',
          options: [
            'Photopea exportado en JPG de baja calidad',
            'Penpot exportado en formato vectorial .SVG con trazos y operaciones booleanas limpias',
            'Una captura de pantalla recortada en Paint',
            'Un archivo de audio MP3'
          ],
          correct: 1,
          explanation: 'Penpot permite diseñar geometría vectorial pura y exportarla en .SVG, manteniendo bordes nítidos tanto en un mini website como en impresión.'
        },
        visualSteps: [
          {
            title: 'Paso 1: Ensamblar el Mini Website de Marca en Canva',
            tool: 'Canva.com',
            shortcut: 'Tipo: Sitio Web / 4 Secciones',
            desc: 'Crea un proyecto de Sitio Web en Canva. Configura tu paleta 60-30-10, inserta tu logotipo .SVG (Penpot) y tu póster/banner .PNG (Photopea), y arma 4 bloques: Hero con eslogan, Identidad de Marca, Portafolio y Contacto.',
            tip: 'Aplica la regla de tercios, márgenes limpios y máximo 2 familias tipográficas.'
          },
          {
            title: 'Paso 2: Verificar Vista Móvil, URL Web y Dossier A4',
            tool: 'Canva / Google Drive / Dossier',
            shortcut: 'Vista Móvil + Ctrl + P',
            desc: 'Previsualiza el website en modo escritorio y celular comprobando contraste WCAG >= 4.5:1. Copia el enlace público en la bitácora, valida CP-3 con el docente y exporta el Dossier Oficial A4 en PDF.',
            tip: 'Respalda en Google Drive tu .PSD, .SVG, enlace del website y PDFs del curso.'
          }
        ],
        checklist: [
          { id: 'c8_1', phase: 'Fase 1 · Teoría y Briefing del Reto', time: '15 min', text: 'Revisar las 4 cápsulas del reto (logo, colores, marca y website), resolver los 3 ejercicios y definir nombre, eslogan y HEX' },
          { id: 'c8_2', phase: 'Fase 2 · Construcción de Marca & Website', time: '25 min', text: 'Integrar en Canva Website (o Penpot) el logo SVG, banner Photopea, paleta 60-30-10 y 4 secciones web' },
          { id: 'c8_3', phase: 'Fase 3 · Test Web y Validación CP-3', time: '10 min', text: 'Probar vista móvil/contraste WCAG, presentar marca y website ante el docente para aprobar CP-3' },
          { id: 'c8_4', phase: 'Fase 4 · Quiz Final y Enlace Web', time: '10 min', text: 'Completar el Quiz evaluativo de Sesión 8 (intento único) y registrar URL del website + archivos en bitácora' },
          { id: 'c8_5', phase: 'Fase 5 · Dossier Oficial A4 PDF', time: '10 min', text: 'Generar e imprimir el Dossier Oficial de Marca Personal A4 y respaldar evidencias en Google Drive' }
        ]
      }
    ]
  }
];

export const allFlatSessions = curriculumData.flatMap(c => c.sessions);
