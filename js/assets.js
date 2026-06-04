const GameAssets = {
  espera: [],
  partida: [],
  pelota: null,
  cabezaIzq: null,
  cabezaDer: null,
  tenisIzq: null,
  tenisDer: null,
  loaded: false,
};

/** Codifica cada segmento de la ruta (carpetas con espacios, tildes, etc.) */
function assetUrl(relativePath) {
  return relativePath
    .split('/')
    .map((part) => encodeURIComponent(part))
    .join('/');
}

function loadImage(relativePath) {
  const url = assetUrl(relativePath);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(
        new Error(
          `No se pudo cargar: ${relativePath}\nURL: ${url}\n¿Abriste el juego con servidor local (python -m http.server)?`
        )
      );
    img.src = url;
  });
}

function collectAllAssetPaths() {
  const paths = [
    ...ASSET_PATHS.espera,
    ...ASSET_PATHS.partida,
    ASSET_PATHS.pelota,
    ASSET_PATHS.personajes.cabezaIzq,
    ASSET_PATHS.personajes.cabezaDer,
    ASSET_PATHS.personajes.tenisIzq,
    ASSET_PATHS.personajes.tenisDer,
  ];
  return paths;
}

async function loadAllAssets() {
  if (window.location.protocol === 'file:') {
    throw new Error(
      'No abras index.html directamente. Usa un servidor local en la carpeta del proyecto:\npython -m http.server 8765\nLuego: http://localhost:8765/index.html'
    );
  }

  const esperaPaths = ASSET_PATHS.espera;
  const partidaPaths = ASSET_PATHS.partida;

  try {
    const [espera, partida, pelota, cabezaIzq, cabezaDer, tenisIzq, tenisDer] =
      await Promise.all([
        Promise.all(esperaPaths.map(loadImage)),
        Promise.all(partidaPaths.map(loadImage)),
        loadImage(ASSET_PATHS.pelota),
        loadImage(ASSET_PATHS.personajes.cabezaIzq),
        loadImage(ASSET_PATHS.personajes.cabezaDer),
        loadImage(ASSET_PATHS.personajes.tenisIzq),
        loadImage(ASSET_PATHS.personajes.tenisDer),
      ]);

    GameAssets.espera = espera;
    GameAssets.partida = partida;
    GameAssets.pelota = pelota;
    GameAssets.cabezaIzq = cabezaIzq;
    GameAssets.cabezaDer = cabezaDer;
    GameAssets.tenisIzq = tenisIzq;
    GameAssets.tenisDer = tenisDer;
    GameAssets.loaded = true;
    return GameAssets;
  } catch (err) {
    const hint = collectAllAssetPaths().join('\n• ');
    throw new Error(`${err.message}\n\nRutas esperadas:\n• ${hint}`);
  }
}

function getEsperaBackground() {
  return GameAssets.espera[GAME_CONFIG.FONDO_ESPERA_INDEX] || GameAssets.espera[0];
}

function getPartidaBackground() {
  return GameAssets.partida[GAME_CONFIG.FONDO_PARTIDA_INDEX] || GameAssets.partida[0];
}
