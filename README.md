# Cuaderno Virtual de Campo — CV-1.1

Cuaderno autoguiado de **Diseño Gráfico y Marca Personal** para estudiantes de 12 a 15 años. Incluye 8 sesiones de 70 minutos, instrucciones por actividad, ejemplos, simuladores, quizzes y bitácora persistente.

## Novedades del rediseño

- Interfaz en **azul y blanco**, con foco accesible y botones táctiles amplios.
- Navegación sencilla en 5 áreas: **Aprender, Guía, Laboratorio, Quiz y Bitácora**.
- Instrucciones claras antes de cada actividad, con voz opcional.
- Plan de **70 minutos** por sesión con 5 fases, temporizador y punto de control.
- Bitácora con entradas fechadas, búsqueda, filtro por sesión y autoguardado.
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

## Datos y privacidad

- Las claves locales usan el prefijo `ekiraya_`.
- La bitácora se guarda primero en el navegador y se respalda en `notebooks/{uid}` cuando el estudiante ingresa con Google.
- Exporta todos los datos desde el dossier como JSON cuando necesites una copia portable.
