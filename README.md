# Quiz Pro Starter (Vite + GSAP + Howler)

Este starter te deja listo un proyecto de **Vite** con **GSAP** para animaciones y **Howler** para audio.

## Requisitos
- Node.js LTS (22.x o superior)
- npm (viene con Node)

## Pasos
1. Abre una terminal en esta carpeta.
2. Instala dependencias:
   ```bash
   npm install
   ```
3. Arranca en desarrollo (recarga en caliente):
   ```bash
   npm run dev
   ```
   Si quieres verlo en tu celular en la misma red Wi‑Fi:
   ```bash
   npm run dev -- --host
   ```
4. Build para producción:
   ```bash
   npm run build
   ```
   El resultado queda en `dist/` (súbelo a Netlify/Vercel).

## Dónde poner tus archivos
- Imágenes: `public/img` (se sirven como `/img/...`)
- Audios: `public/audio` (se sirven como `/audio/...`)
- Lógica/JS: `src/main.js`
- Estilos: `src/styles.css`

## Notas importantes
- Por políticas de los navegadores, el audio solo se reproduce después de una **interacción del usuario** (clic/tap).
- Puedes agregar preguntas en el array `quiz` dentro de `src/main.js`.
- Si prefieres usar CDNs en vez de dependencias npm, también funciona con Vite.

¡Feliz construcción!
