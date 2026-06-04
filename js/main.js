let game = null;

async function initApp() {
  const canvas = document.getElementById('gameCanvas');
  const loadingEl = document.getElementById('loading-text');

  canvas.width = GAME_CONFIG.LOGICAL_WIDTH;
  canvas.height = GAME_CONFIG.LOGICAL_HEIGHT;

  InputManager.init();
  game = new Game(canvas);

  const btnPlay = document.getElementById('btn-play');
  if (btnPlay) btnPlay.disabled = true;

  try {
    await loadAllAssets();
    if (loadingEl) {
      loadingEl.textContent = '';
      loadingEl.hidden = true;
    }
    game.state = GameState.MENU;
    if (btnPlay) btnPlay.disabled = false;
  } catch (err) {
    console.error(err);
    if (loadingEl) {
      loadingEl.hidden = false;
      loadingEl.textContent = err.message || 'Error al cargar imágenes.';
      loadingEl.classList.add('loading-error');
    }
  }

  window.addEventListener('resize', () => game.resize());
  game.resize();

  document.getElementById('btn-play')?.addEventListener('click', () => {
    game.startMatch();
  });

  document.getElementById('btn-menu')?.addEventListener('click', () => {
    game.returnToMenu();
  });

  document.getElementById('btn-winner-replay')?.addEventListener('click', () => {
    game.hideWinnerDialog();
    game.startMatch();
  });

  document.getElementById('btn-winner-menu')?.addEventListener('click', () => {
    game.returnToMenu();
  });

  const portrait = document.getElementById('orientation-warning');
  function checkOrientation() {
    if (!portrait) return;
    const mobile = InputManager.isMobile;
    const vertical = window.innerHeight > window.innerWidth;
    portrait.hidden = !(mobile && vertical);
  }
  window.addEventListener('resize', checkOrientation);
  checkOrientation();

  requestAnimationFrame((t) => game.loop(t));
}

document.addEventListener('DOMContentLoaded', initApp);
