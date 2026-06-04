# Plan de desarrollo — «Cabezones de Fútbol» (PC / móvil)

Documento alineado con la **estructura real** del repositorio en la raíz del proyecto. Todas las rutas, nombres y dimensiones provienen del inventario actual (junio 2026).

---

## 1. Inventario de la raíz

```
Definamos esto/
├── index.html                    # ★ entrada única del juego (a crear)
├── css/                          # estilos UI + animaciones portería/menús (a crear)
├── js/                           # lógica juego + canvas (a crear)
├── Fondos de Juego en espera/    # 3 fondos (menú / lobby)
├── Fondos de Juego en partida/   # 3 fondos (durante el partido)
├── pelota/                       # 1 sprite de balón
├── personajes/                   # 2 cabezas + 2 tenis (jugador sin cuerpo)
└── plan.md                       # este archivo
```

**No hay aún:** `index.html`, archivos JavaScript, archivos CSS, sonidos, iconos de poderes ni carpeta `porterías/` (las porterías del plan original serán overlay CSS sobre el canvas).

---

## 0. Arquitectura de ejecución (obligatoria)

Todo el juego debe poder **abrirse y ejecutarse desde un único archivo HTML principal** en el navegador, sin build ni framework.

| Capa | Responsabilidad |
|------|-----------------|
| **`index.html`** (principal) | Punto de entrada: estructura DOM (`#game-container`, `#gameCanvas`, `#field-overlay`, menús, HUD, `#touch-controls`), meta viewport, y **enlaces** a hojas CSS y scripts JS (orden: config → assets → input → game → …). No debe contener lógica de juego extensa inline. |
| **`css/`** | **Diseño y estilos de la interfaz de usuario:** layout responsivo, menús, lobby, configuración, botones táctiles, HUD superpuesto, overlay de porterías, mensajes de orientación, estados hover/disabled. |
| **`css/` (animaciones no-canvas)** | **Animaciones de UI y escena auxiliar:** vibración de portería (`.vibrar`), transiciones de pantallas, parpadeos del HUD (gol doble 30 s), fades de menú. Lo que sea efecto visual del DOM/CSS vive aquí. |
| **`js/`** | **Lógica del juego y animaciones en canvas:** bucle `requestAnimationFrame`, dibujo de fondos/sprites, física del balón, composición cabeza+tenis, orientación del chute, colisiones, goles, poderes, red (PeerJS). |

**Regla:** abrir `index.html` (vía servidor estático local recomendado por rutas con espacios) debe cargar el juego completo. Los PNG siguen en sus carpetas actuales; solo se referencian por ruta relativa desde el HTML/JS.

---

## 0.1 Reglas de personaje, arco y física (obligatorias)

### Jugador = solo cabeza + calzado (sin cuerpo)

- **No hay cuerpo:** ni PNG de torso, ni rectángulo/cápsula dibujado entre cabeza y pie. El avatar es únicamente:
  - **Cabeza:** `personajes/izquierda.png` o `personajes/derecha.png`
  - **Calzado:** `personajes/tenisizquierda.png` o `personajes/tenisderecha.png`
- El **tenis va pegado al pie de la cabeza:** definir un punto de anclaje fijo en la cabeza (p. ej. `footAnchor` en coordenadas locales del sprite, mismo offset para ambos jugadores) y dibujar el tenis de modo que la suela quede alineada con ese punto en cada frame.
- La **hitbox de juego** puede ser un rectángulo o círculo derivado del tamaño de la cabeza (no un “cuerpo” visible).

### Mismo tamaño exacto para ambos jugadores

- Definir **una sola constante global** de tamaño, p. ej. `PLAYER_HEAD_SIZE` (altura lógica en px del sprite de cabeza dibujado en canvas).
- **Jugador izquierda y jugador derecha usan exactamente el mismo valor** al escalar `izquierda.png` y `derecha.png`. Prohibido escalados distintos, factores por jugador o ajustes “a ojo”.
- El calzado se escala en proporción a `PLAYER_HEAD_SIZE` (p. ej. `SHOE_HEIGHT = PLAYER_HEAD_SIZE * 0.35`) con la **misma fórmula** para ambos lados.
- Verificación en QA: medir en pantalla que ambas cabezas tengan la misma altura y ancho visual en píxeles lógicos (tolerancia 0 px).

### Orientación del tenis en el chute (disparo/golpe)

Al activar patada (tecla de poder, botón Poder o contacto de disparo):

| Jugador | Sprite tenis | Orientación al chutar |
|---------|--------------|------------------------|
| Izquierda | `tenisizquierda.png` | Hacia la **derecha** (hacia el centro del campo / hacia el balón y la portería rival). |
| Derecha | `tenisderecha.png` | Hacia la **izquierda** (hacia el centro / balón / portería rival). |

- En reposo: el tenis sigue el anclaje al pie; puede reflejarse con `scaleX` según la dirección de **movimiento** (caminar).
- En **frame de chute:** rotar o reflejar el sprite para que la punta del pie apunte al lado correcto; aplicar impulso al balón en esa misma dirección.
- El impulso del balón debe ser coherente con la orientación del tenis (no chutar hacia atrás salvo rebote en pared).

### Arco (portería): ancho = 3,3 cabezas

- Ancho interior jugable del arco: **`GOAL_WIDTH = PLAYER_HEAD_SIZE * 3.3`** (constante compartida para portería izquierda y derecha).
- Altura del arco: derivada proporcionalmente (p. ej. `GOAL_HEIGHT = GOAL_WIDTH * 0.45` o valor fijado en `config.js` y documentado).
- El overlay CSS `#field-overlay` y las colisiones de gol en canvas deben usar **las mismas medidas lógicas** convertidas a % del overlay para que lo visual coincida con la detección de gol.

### Balón: rebote según tipo de golpe

| Origen del golpe | Comportamiento |
|------------------|----------------|
| Cabeza (salto/colisión) | Impulso medio; rebote en suelo y paredes con coeficiente `BOUNCE_HEAD` (menor que tenis). |
| Tenis (chute activo o contacto en patada) | Impulso **mayor**; dirección = orientación del chute; `BOUNCE_KICK` en paredes/suelo. |
| Poder / efectos (Paso 3) | Multiplicadores sobre la velocidad saliente (documentar por poder). |

- Parámetros en `config.js`: gravedad, fricción suelo, `restitution` (rebote) distinto por tipo de contacto.
- Tras cada colisión, recalcular velocidad reflejada; el rebote debe **sentirse distinto** si el balón fue golpeado con cabeza vs con tenis.

---

## 2. Catálogo de activos (nombres reales)

### 2.1 `Fondos de Juego en espera/`

| Archivo    | Dimensiones | Relación aspecto | Canal alpha | Uso de transparencia | Tamaño archivo |
|-----------|-------------|------------------|-------------|----------------------|----------------|
| fondo1.png | 1600×921    | ~1,737           | Sí (RGBA)   | Opaco (sin zonas transparentes útiles) | ~1,4 MB |
| fondo2.png | 1600×926    | ~1,728           | Sí          | Opaco                | ~1,4 MB |
| fondo3.png | 1600×923    | ~1,733           | Sí          | Opaco                | ~1,3 MB |

**Contenido visual:** estadio nocturno, iluminación dramática, porterías laterales y central, marcador azul. Adecuado para **menú principal, lobby y pantallas de espera**.

**Nota:** las alturas varían 1–5 px entre archivos; al escalar con `drawImage` cubriendo el canvas lógico, usar **misma lógica de “cover”** para los tres.

---

### 2.2 `Fondos de Juego en partida/`

| Archivo     | Dimensiones | Relación aspecto | Canal alpha | Uso de transparencia | Tamaño archivo |
|------------|-------------|------------------|-------------|----------------------|----------------|
| fonfo1.png | 1600×926    | ~1,728           | Sí          | Opaco                | ~2,3 MB |
| fondo2.png | 1600×923    | ~1,733           | Sí          | Opaco                | ~2,5 MB |
| fondo3.png | 1600×923    | ~1,733           | Sí          | Opaco                | ~2,3 MB |

**Contenido visual:** estadio diurno estilo arcade, multitud de cabezones, máquinas recreativas en primer plano, tres porterías. Adecuado para **partida activa**.

**Corrección recomendada antes de codificar:** renombrar `fonfo1.png` → `fondo1.png` para consistencia con la carpeta de espera y evitar errores en precarga por patrón `fondo*.png`.

**No existe** `fondo1.png` en partida (solo el typo `fonfo1.png`).

---

### 2.3 `pelota/`  *(el plan anterior decía `pelote/` — nombre incorrecto)*

| Archivo     | Dimensiones | Relación aspecto | Canal alpha | Uso de transparencia | Tamaño archivo |
|------------|-------------|------------------|-------------|----------------------|----------------|
| pelota.png | 904×864     | ~1,05 (casi cuadrado) | Sí     | **Sí** — fondo transparente alrededor del balón | ~369 KB |

**Contenido visual:** balón amarillo/negro estilo cartoon, contorno definido.

**Ruta en código:** `pelota/pelota.png`

---

### 2.4 `personajes/`

| Archivo            | Dimensiones | Relación aspecto | Canal alpha | Uso de transparencia | Rol en juego |
|-------------------|-------------|------------------|-------------|----------------------|--------------|
| izquierda.png     | 1365×767    | ~1,78            | Sí          | **Sí** (cabezón recortado) | Jugador **izquierda** — cabeza |
| derecha.png       | 1365×767    | ~1,78            | Sí          | **Sí**                   | Jugador **derecha** — cabeza |
| tenisizquierda.png | 1600×1600  | 1,0              | Sí          | **Sí**                   | Zapato / patada jugador izquierda |
| tenisderecha.png  | 1600×1600   | 1,0              | Sí          | **Sí**                   | Zapato / patada jugador derecha |

**No existen** en el proyecto (nombres del plan antiguo):

- `cabeza_izquierda.png` / `cabeza_derecha.png` → usar **`izquierda.png`** / **`derecha.png`**
- `tenis_izquierda.png` / `tenis_derecha.png` → usar **`tenisizquierda.png`** / **`tenisderecha.png`**
- **Sin cuerpo en ningún formulario** (ver §0.1). Composición en runtime:

  1. **Cabeza** (`izquierda.png` / `derecha.png`) escalada a `PLAYER_HEAD_SIZE`.
  2. **Tenis** (`tenisizquierda.png` / `tenisderecha.png`) pegado al anclaje del pie de la cabeza, escalado con la misma fórmula para ambos jugadores.

**Escala en código:** los PNG tienen resoluciones distintas (cabezas ~1365×767, tenis 1600×1600); en canvas **solo importan las constantes lógicas** (`PLAYER_HEAD_SIZE`, `SHOE_HEIGHT`), no los píxeles del archivo fuente.

---

## 3. Decisiones técnicas derivadas de los activos

| Tema | Decisión |
|------|----------|
| Entrada del proyecto | **`index.html`** principal + **`css/`** (UI y animaciones DOM) + **`js/`** (juego y animaciones canvas). |
| Tamaño de personajes | **`PLAYER_HEAD_SIZE`** única; izquierda y derecha **idénticas** en escala (§0.1). |
| Arco | Ancho = **`PLAYER_HEAD_SIZE * 3.3`**; misma medida en CSS overlay y detección de gol. |
| Resolución lógica del canvas | **960×540** recomendado (16:9); fondos en *cover*; sprites con constantes de §0.1. |
| Relación de aspecto contenedor | **16:9** (`aspect-ratio: 16/9` en CSS + escalado JS). |
| Selector de fondos | Por carpeta: índice `0..2` o aleatorio/config. |
| Precarga | `assets.js` + rutas §6; PNG con alpha. |
| Porterías | `#field-overlay` alineado al canvas; ancho visual = 3,3 cabezas; animación `.vibrar` en **CSS**. |
| Física del balón | Rebote e impulso según cabeza vs tenis (§0.1); constantes en `config.js`. |

---

## 4. Mapa: plan original → estructura real

| Plan original | Realidad en repo |
|---------------|------------------|
| `pelote/` | **`pelota/`** |
| `fondo_espera.png` | **`Fondos de Juego en espera/fondo{1,2,3}.png`** |
| `fondo_partida.png` | **`Fondos de Juego en partida/fonfo1.png`**, `fondo2.png`, `fondo3.png` |
| `cabeza_izquierda.png` | **`personajes/izquierda.png`** |
| `cabeza_derecha.png` | **`personajes/derecha.png`** |
| `tenis_izquierda.png` | **`personajes/tenisizquierda.png`** |
| `tenis_derecha.png` | **`personajes/tenisderecha.png`** |
| Cuerpo | **Prohibido** — jugador = cabeza + tenis únicamente (§0.1) |
| Poderes (fuego, imán, etc.) | **No hay sprites** — placeholders vectoriales/canvas en Paso 3 |

---

## 5. Estructura de código propuesta (a crear)

```
Definamos esto/
├── index.html              # ★ ARCHIVO PRINCIPAL — abrir este en el navegador
├── css/
│   ├── main.css            # UI: menús, HUD, touch-controls, layout responsivo
│   ├── porterias.css       # porterías overlay + @keyframes .vibrar
│   └── ui-animations.css   # transiciones pantallas, indicadores HUD (opcional separar de main)
├── js/
│   ├── config.js           # PLAYER_HEAD_SIZE, GOAL_WIDTH (= HEAD*3.3), rebotes, gravedad
│   ├── main.js             # arranque desde index.html, resize, isMobile
│   ├── assets.js           # precarga rutas reales
│   ├── input.js            # teclado + táctil unificado
│   ├── player.js           # dibujo cabeza+tenis, anclaje pie, orientación chute
│   ├── ball.js             # física balón, rebotes por tipo de golpe
│   ├── game.js             # bucle, estados, goles (arco 3.3 cabezas)
│   ├── powers.js           # poderes (Paso 3)
│   └── net/peer.js         # Paso 4 — PeerJS
├── Fondos de Juego en espera/
├── Fondos de Juego en partida/
├── pelota/
├── personajes/
└── plan.md
```

### Enlace desde `index.html` (ejemplo)

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no" />
  <title>Cabezones de Fútbol</title>
  <link rel="stylesheet" href="css/main.css" />
  <link rel="stylesheet" href="css/porterias.css" />
</head>
<body>
  <div id="game-container">…</div>
  <script src="js/config.js"></script>
  <script src="js/assets.js"></script>
  <script src="js/input.js"></script>
  <script src="js/player.js"></script>
  <script src="js/ball.js"></script>
  <script src="js/game.js"></script>
  <script src="js/main.js"></script>
</body>
</html>
```

---

## Paso 1: Configuración responsiva, carga de activos y base multiplataforma

**Objetivo:** Entorno PC/móvil, precarga con rutas reales, canvas escalable, detección de dispositivo.

### 1.1 HTML principal y CSS base

- Crear **`index.html`** como único documento de arranque (ver §5).
- Estilos solo en **`css/`** (no estilos de interfaz duplicados en JS salvo posiciones dinámicas del canvas).
- `viewport`: `width=device-width, initial-scale=1.0, user-scalable=no`
- `#game-container`: `100vw` × `100vh`, flex centrado
- `#gameCanvas`: resolución lógica fija (recomendado **960×540**)
- `#field-overlay`: porterías con ancho = **3,3 × `PLAYER_HEAD_SIZE`** convertido a % del overlay
- `touch-action: manipulation` en canvas y botones
- En `config.js`: exportar `PLAYER_HEAD_SIZE`, `GOAL_WIDTH = PLAYER_HEAD_SIZE * 3.3`

### 1.2 Detección `isMobile`

- `'ontouchstart' in window` y/o UA; variable global `isMobile`
- PC: solo teclado; móvil: panel `#touch-controls` (Paso 2)

### 1.3 Precarga — rutas exactas

```javascript
const ASSET_PATHS = {
  espera: [
    'Fondos de Juego en espera/fondo1.png',
    'Fondos de Juego en espera/fondo2.png',
    'Fondos de Juego en espera/fondo3.png',
  ],
  partida: [
    'Fondos de Juego en partida/fonfo1.png', // tras renombrar: fondo1.png
    'Fondos de Juego en partida/fondo2.png',
    'Fondos de Juego en partida/fondo3.png',
  ],
  pelota: 'pelota/pelota.png',
  personajes: {
    cabezaIzq: 'personajes/izquierda.png',
    cabezaDer: 'personajes/derecha.png',
    tenisIzq: 'personajes/tenisizquierda.png',
    tenisDer: 'personajes/tenisderecha.png',
  },
};
```

- Configuración: `fondoEsperaIndex`, `fondoPartidaIndex` (0–2) o aleatorio.
- Al dibujar fondos opacos: `ctx.drawImage(img, 0, 0, logicalWidth, logicalHeight)` (estirar o cover según diseño).

### 1.4 Canvas y bucle

- `requestAnimationFrame`; en resize recalcular escala y `setTransform`
- Estados: `MENU` | `LOBBY` | `PLAYING` — en MENU/LOBBY dibujar fondo de **espera**; en PLAYING fondo de **partida**

### 1.5 Teclado (PC)

| Jugador   | Saltar | Mover      | Poder |
|----------|--------|------------|-------|
| Izquierda | W      | A / D      | E     |
| Derecha   | ↑      | ← / →      | O     |

- Objeto `keys` / capa `input.js` unificada

**Criterios de aceptación Paso 1**

- [ ] El juego arranca abriendo solo **`index.html`** (con servidor estático)
- [ ] CSS carga desde `css/`; JS desde `js/` (sin lógica masiva inline en HTML)
- [ ] Todas las rutas de §6 cargan sin 404
- [ ] Canvas 16:9 centrado en desktop y móvil
- [ ] `config.js` define `PLAYER_HEAD_SIZE` y `GOAL_WIDTH = PLAYER_HEAD_SIZE * 3.3`
- [ ] Cambio visible entre fondo espera y partida
- [ ] `isMobile` correcto en DevTools y dispositivo real

---

## Paso 2: Mecánica local, táctil y reglas

**Objetivo:** 1 vs 1 local con teclado y botones táctiles.

### 2.1 Composición del personaje (cabeza + tenis, sin cuerpo)

Implementar en **`js/player.js`**:

1. Dibujar cabeza con `drawImage` a tamaño **`PLAYER_HEAD_SIZE`** (misma altura para izquierda y derecha, sin excepción).
2. Calcular posición del **pie** (`footAnchor`) en la base de la cabeza (offset fijo en `config.js`).
3. Dibujar tenis con origen en ese punto; escala `SHOE_HEIGHT` derivada de `PLAYER_HEAD_SIZE`.
4. **Movimiento:** `scaleX` de cabeza (y tenis acoplado) según va a izquierda/derecha.
5. **Chute:** animación corta; tenis izquierdo apunta a la **derecha**, tenis derecho a la **izquierda**; aplicar impulso al balón en `ball.js` en esa dirección.

**Prohibido:** sprites de cuerpo, rectángulos de torso visibles, o escalas distintas entre jugadores.

### 2.2 Física del balón y arco

Implementar en **`js/ball.js`** + colisiones en `game.js`:

- Sprite: `pelota/pelota.png`; diámetro lógico proporcional al campo (p. ej. `BALL_RADIUS = PLAYER_HEAD_SIZE * 0.22`).
- **Colisión cabeza:** impulso y rebote con `BOUNCE_HEAD` / `KICK_FORCE_HEAD`.
- **Colisión tenis (chute):** impulso mayor, dirección = orientación del chute; rebote con `BOUNCE_KICK`.
- Rebotes en suelo y bordes del campo con restitución según velocidad y tipo de último contacto.
- **Gol:** balón cruza línea de meta dentro de rectángulo **`GOAL_WIDTH × GOAL_HEIGHT`** donde `GOAL_WIDTH = PLAYER_HEAD_SIZE * 3.3`.
- Goles → clase **`.vibrar`** en portería (definida en **`css/porterias.css`**).

### 2.3 Controles táctiles (`#touch-controls`)

- Izquierda pantalla: movimiento (‹ › o joystick), Saltar, Poder
- Derecha pantalla: idem
- `touchstart` / `touchend` + `mousedown` / `mouseup` para depuración
- Misma API que teclado en `input.getPlayerAction(player, action)`

### 2.4 HUD y reglas

- Marcador, temporizador, indicador **gol doble últimos 30 s**
- Fondos: carpeta **espera** fuera de partida; carpeta **partida** durante juego

**Criterios de aceptación Paso 2**

- [ ] Ambos jugadores se ven **exactamente del mismo tamaño** (medición en px lógicos = 0 diferencia)
- [ ] Solo se ven cabeza + tenis; **ningún cuerpo**
- [ ] Tenis pegado al pie de la cabeza en salto, caída y movimiento
- [ ] Al chutar, tenis apunta al lado correcto e impulsa el balón coherentemente
- [ ] Rebote del balón distinto tras golpe de cabeza vs chute de tenis
- [ ] Arco con ancho = **3,3 cabezas**; goles solo dentro de ese ancho
- [ ] Partida local 1 vs 1 con teclado y táctil
- [ ] Vibración portería (CSS) en gol
- [ ] Regla 2× goles en últimos 30 s visible

---

## Paso 3: Poderes y efectos

**Objetivo:** Mínimo 4 poderes activables con E / O o botón Poder táctil.

- Bola de fuego, Cabeza gigante, Congelación, Imán (efectos en canvas; iconos procedurales hasta tener arte)
- Recogida por colisión; slot sobre cabeza; consumo al activar
- Si no hay poder, botón sin efecto o deshabilitado visualmente

**Criterios de aceptación Paso 3**

- [ ] Los 4 poderes recogibles y activables en local
- [ ] Efectos escalan con el canvas lógico

---

## Paso 4: Multijugador (PeerJS) y torneo «Primera vuelta»

**Objetivo:** Online host autoritativo; inputs táctiles = teclado en el canal de datos.

- Host simula; estado cada ~50 ms
- Lobby responsivo sobre fondos de **espera**
- Torneo: emparejamientos en host; tabla con scroll en móvil

**Criterios de aceptación Paso 4**

- [ ] Dos clientes (PC+ móvil) en la misma partida sin desincronización grave
- [ ] Flujo crear/unirse por ID

---

## Paso 5: UI completa, configuración y pulido

**Objetivo:** Menús, configuración, HUD, orientación, pruebas.

### 5.1 Menú principal

- Botones ≥ 48×48 px táctiles; en móvil apilar vertical
- Iconos: librería externa (Font Awesome, etc.) — no incluida aún

### 5.2 Panel configuración

- Duración partida, índice o aleatoriedad de fondos, reglas opcionales
- Aplica a local y online

### 5.3 Orientación móvil

- Recomendar **landscape**; overlay «Gira el dispositivo» en portrait
- Opcional futuro: modo vertical con canvas reducido

### 5.4 Pruebas

| Prueba | Detalle |
|--------|---------|
| Rutas imágenes | Las 11 PNG actuales |
| Transparencia | Cabezas, tenis y pelota sobre fondo de partida |
| Tamaño jugadores | Comparar altura dibujada P1 vs P2 en canvas (debe ser idéntica) |
| Chute / rebote | Cabeza vs tenis producen trayectorias claramente distintas |
| Arco 3,3 cabezas | Ancho portería = 3,3 × `PLAYER_HEAD_SIZE` alineado overlay + hitbox |
| index.html | Abrir archivo principal; CSS/JS externos cargan correctamente |
| Typo fonfo1 | Renombrar y actualizar `ASSET_PATHS` |
| Touch | Sin scroll accidental; botones no solapados |
| Rendimiento | Tamaño de fondos 1,3–2,5 MB — considerar compresión futura |

**Criterios de aceptación Paso 5**

- [ ] Flujo menú → config → partida local → vuelta a menú
- [ ] Mensaje orientación en móvil vertical
- [ ] Porterías alineadas visualmente con el fondo de partida elegido

---

## 6. Tabla única de rutas para implementación

| Clave interna   | Ruta relativa |
|----------------|---------------|
| espera[0]      | `Fondos de Juego en espera/fondo1.png` |
| espera[1]      | `Fondos de Juego en espera/fondo2.png` |
| espera[2]      | `Fondos de Juego en espera/fondo3.png` |
| partida[0]     | `Fondos de Juego en partida/fonfo1.png` → `fondo1.png` |
| partida[1]     | `Fondos de Juego en partida/fondo2.png` |
| partida[2]     | `Fondos de Juego en partida/fondo3.png` |
| pelota         | `pelota/pelota.png` |
| cabezaIzq      | `personajes/izquierda.png` |
| cabezaDer      | `personajes/derecha.png` |
| tenisIzq       | `personajes/tenisizquierda.png` |
| tenisDer       | `personajes/tenisderecha.png` |

**Total: 11 archivos PNG** (~15 MB combinados).

---

## 7. Constantes sugeridas en `config.js`

```javascript
// Tamaño único de cabeza (ambos jugadores OBLIGATORIO igual)
const PLAYER_HEAD_SIZE = 120; // px lógicos — ajustar una sola vez

// Arco: exactamente 3,3 cabezas de ancho
const GOAL_WIDTH = PLAYER_HEAD_SIZE * 3.3;
const GOAL_HEIGHT = GOAL_WIDTH * 0.45;

// Calzado pegado al pie (misma fórmula ambos lados)
const SHOE_HEIGHT = PLAYER_HEAD_SIZE * 0.35;
const FOOT_ANCHOR_Y = 0.92; // fracción desde arriba de la cabeza hasta el pie

// Balón
const BALL_RADIUS = PLAYER_HEAD_SIZE * 0.22;
const KICK_FORCE_SHOE = 14;
const KICK_FORCE_HEAD = 7;
const BOUNCE_KICK = 0.75;
const BOUNCE_HEAD = 0.55;
```

## 8. Tareas previas al Paso 1 (recomendadas)

1. Renombrar `Fondos de Juego en partida/fonfo1.png` → `fondo1.png`
2. Crear **`index.html`** + carpetas **`css/`** y **`js/`** según §5
3. Servir con servidor estático local (rutas con espacios)
4. Fijar `PLAYER_HEAD_SIZE` en `config.js` y **no duplicar** escalas en otros archivos

---

## 9. Orden de implementación resumido

```
Preparación (renombrar fonfo1, crear index.html + css/ + js/ + config.js)
    → Paso 1: HTML principal, CSS layout, canvas, precarga, PLAYER_HEAD_SIZE
    → Paso 2: player.js (cabeza+tenis sin cuerpo, chute orientado)
              + ball.js (rebotes) + arco 3.3 cabezas + táctil + HUD
    → Paso 3: poderes
    → Paso 4: PeerJS + torneo
    → Paso 5: menús en CSS, animaciones UI, orientación, QA tamaños idénticos
```

Este plan es la **única fuente de verdad** para rutas de activos, arquitectura (`index.html` + `css/` + `js/`), composición del jugador (cabeza + tenis), tamaño igual de personajes, arco 3,3 cabezas y física del balón.
