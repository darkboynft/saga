# Saga de los Reinos
Plataformas 2D de fantasía épica en HTML5 Canvas. Sin dependencias ni compilación.

## Jugar
- **En local con doble clic:** abre `jugar-local.html` (todo el JS va en un solo archivo; funciona sin servidor).
- **Con servidor** (`python3 -m http.server` o `npx serve`): abre `index.html`.
- Tras editar `js/`, regenera la versión local: `python3 tools/build-local.py`.

## Controles
Flechas/WASD mover · Espacio saltar (doble salto, salto de pared) · J/X atacar · K/Z habilidad (gasta media barra) · P/Esc pausa · F pantalla completa · G FPS.
Táctil: joystick flotante a la izquierda y botones a la derecha. Entra en agua y salta para nadar.

## Publicar en GitHub Pages
1. Crea un repositorio y sube **todo el contenido** de esta carpeta (con `css/`, `js/` y `.nojekyll`) a la raíz.
2. Settings → Pages → Source: *Deploy from a branch* → rama `main`, carpeta `/ (root)` → Save.
3. En 1-2 minutos estará en `https://TU_USUARIO.github.io/NOMBRE_REPO/`.

## Contenido y sistemas
- 6 héroes, 5 niveles (el doble de largos, con tramos procedurales), 5 jefes, 3 dificultades.
- Power-ups (letra + forma + color): S escudo · V velocidad · J salto alto · M imán · 2 doble daño · I invencible · T arma mejorada · +1 vida. Salen de bloques `?` y por el escenario; el HUD muestra su temporizador.
- Bloques rompibles (golpe desde abajo; el Minotauro también al embestir), muelles, pinchos, lava, agua, plataformas móviles y que se hunden.
- Ajustes (volúmenes, calidad, táctil, teclas, idioma ES/EN…), guardado con versión, logros, récords, mando, PWA instalable.
- Llaves (K) y puertas secretas, viento, modo daltónico (rayas en lava, X en pinchos), color alternativo (se desbloquea al pasar el nivel 3), contrarreloj (se desbloquea al completar el juego), pantalla de carga con consejos e intro de jefe.
