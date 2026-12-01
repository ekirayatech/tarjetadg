# Cuaderno Virtual de Campo — CV-1.1

Cuaderno autoguiado de **Diseño Gráfico y Marca Personal** para estudiantes de 12 a 15 años. Incluye 8 sesiones de 70 minutos, instrucciones por actividad, ejemplos, simuladores, quizzes y bitácora persistente.

## Novedades del rediseño

- Interfaz en **azul y blanco**, con foco accesible y botones táctiles amplios.
- Navegación sencilla en 5 áreas: **Aprender, Guía, Laboratorio, Quiz y Bitácora**.
- Instrucciones claras antes de cada actividad, con voz opcional.
- Plan de **70 minutos** por sesión con 5 fases, temporizador y punto de control.
- Bitácora con entradas fechadas, búsqueda, filtro por sesión, borradores reutilizables y autoguardado visible.
- **Seguimiento docente** con una ficha de evaluación para cada una de las 8 sesiones, protegida con la clave institucional.
- Acceso invitado local e inicio de sesión con Google para sincronizar en Firestore.
- Caché persistente de Firestore: el avance se consulta sin conexión y las escrituras pendientes se sincronizan después.

## Ejecutar en local

Requisitos: Node.js 20 o superior.

```bash
npm install
cp .env.example .env.local
npm run dev
```

La configuración de Firebase se encuentra en `firebase-applet-config.json`. Las reglas de Firestore están en `firestore.rules`.

## Verificación

```bash
npm run lint
npm run build
```

> En rutas de Windows que contienen `&`, los shims de npm pueden fallar. Como alternativa, ejecuta:
> `node node_modules/typescript/bin/tsc --noEmit` y `node node_modules/vite/bin/vite.js build`.

## Seguimiento docente

Desde **Mi bitácora / Seguimiento docente** en el panel lateral se abre el espacio del guía. Solicita la clave institucional (la misma de los puntos de control) y muestra:

- Una ficha de evaluación para cada sesión, incluso cuando aún está pendiente.
- Estado, nota, fecha de revisión, evidencias revisadas y retroalimentación.
- Acciones rápidas para marcar «Requiere ajustes» o «Registrar aprobación».
- Resumen de sesiones evaluadas, aprobadas, pendientes y promedio de notas.

Las fichas se guardan en `ekiraya_teacher_evaluations` y se sincronizan en el campo `teacherEvaluations` de `notebooks/{uid}`.

## Datos y privacidad

- Las claves locales usan el prefijo `ekiraya_`.
- La bitácora y las evaluaciones se guardan primero en el navegador y se respaldan en `notebooks/{uid}` cuando el estudiante ingresa con Google.
- Exporta todos los datos desde el dossier como JSON cuando necesites una copia portable.
