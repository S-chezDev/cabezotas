const GameState = {
  LOADING: 'loading',
  MENU: 'menu',
  PLAYING: 'playing',
  PAUSED: 'paused',
  FINISHED: 'finished',
};

class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.state = GameState.LOADING;

    this.playerLeft = createPlayer('left');
    this.playerRight = createPlayer('right');
    this.ball = createBall();
    this.scoreLeft = 0;
    this.scoreRight = 0;
    this.timeLeft = GAME_CONFIG.MATCH_DURATION;
    this.freezeSide = null;
    this.freezeTimer = 0;

    Game.instance = this;
  }

  static instance = null;

  startMatch() {
    this.state = GameState.PLAYING;
    this.scoreLeft = 0;
    this.scoreRight = 0;
    this.timeLeft = GAME_CONFIG.MATCH_DURATION;
    this.playerLeft = createPlayer('left');
    this.playerRight = createPlayer('right');
    resetBall(this.ball);
    Powers.reset();
    this.updateHUD();
    this.hideWinnerDialog();
    document.getElementById('match-result')?.classList.add('hidden');
    document.getElementById('screen-menu')?.classList.add('hidden');
    document.getElementById('screen-game')?.classList.remove('hidden');
    document.getElementById('field-overlay')?.classList.remove('hidden');
  }

  returnToMenu() {
    this.state = GameState.MENU;
    this.hideWinnerDialog();
    document.getElementById('screen-menu')?.classList.remove('hidden');
    document.getElementById('screen-game')?.classList.add('hidden');
    document.getElementById('field-overlay')?.classList.add('hidden');
  }

  hideWinnerDialog() {
    document.getElementById('winner-dialog')?.classList.add('hidden');
  }

  freezeOpponent(side, frames) {
    this.freezeSide = side === 'left' ? 'right' : 'left';
    this.freezeTimer = frames;
  }

  getGoalMultiplier() {
    return this.timeLeft <= GAME_CONFIG.DOUBLE_GOAL_LAST_SECONDS ? 2 : 1;
  }

  onGoal(scoringSide) {
    const mult = this.getGoalMultiplier();
    if (scoringSide === 'left') this.scoreLeft += mult;
    else this.scoreRight += mult;

    const goalEl =
      scoringSide === 'left'
        ? document.getElementById('goal-right')
        : document.getElementById('goal-left');
    goalEl?.classList.add('vibrar');
    setTimeout(() => goalEl?.classList.remove('vibrar'), 600);

    resetBall(this.ball);
    this.updateHUD();
  }

  updateHUD() {
    const sl = document.getElementById('score-left');
    const sr = document.getElementById('score-right');
    const timer = document.getElementById('match-timer');
    const double = document.getElementById('double-goal-badge');
    if (sl) sl.textContent = String(this.scoreLeft);
    if (sr) sr.textContent = String(this.scoreRight);
    if (timer) {
      const m = Math.floor(this.timeLeft / 60);
      const s = Math.floor(this.timeLeft % 60);
      timer.textContent = `${m}:${s.toString().padStart(2, '0')}`;
    }
    if (double) {
      double.hidden = this.timeLeft > GAME_CONFIG.DOUBLE_GOAL_LAST_SECONDS;
    }
  }

  update(dt) {
    if (this.state !== GameState.PLAYING) return;

    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.state = GameState.FINISHED;
      this.showWinnerDialog();
      return;
    }

    if (this.freezeTimer > 0) {
      this.freezeTimer--;
      if (this.freezeTimer <= 0) this.freezeSide = null;
    }

    if (this.freezeSide !== 'left') updatePlayer(this.playerLeft, 'left');
    if (this.freezeSide !== 'right') updatePlayer(this.playerRight, 'right');

    updateBall(this.ball, [this.playerLeft, this.playerRight]);
    Powers.update([this.playerLeft, this.playerRight]);

    const goal = checkGoal(this.ball);
    if (goal) this.onGoal(goal);

    this.updateHUD();
  }

  showWinnerDialog() {
    const dialog = document.getElementById('winner-dialog');
    const title = document.getElementById('winner-title');
    const message = document.getElementById('winner-message');
    const emoji = document.getElementById('winner-emoji');
    if (!dialog || !title || !message) return;

    let titleText = '¡Empate!';
    let msg = 'Ambos jugadores empataron. ¡Revancha!';
    let em = '🤝';

    if (this.scoreLeft > this.scoreRight) {
      titleText = '¡Victoria!';
      msg = '¡Gana el jugador de la IZQUIERDA! 🎉';
      em = '🏆';
    } else if (this.scoreRight > this.scoreLeft) {
      titleText = '¡Victoria!';
      msg = '¡Gana el jugador de la DERECHA! 🎉';
      em = '🏆';
    }

    title.textContent = titleText;
    message.textContent = `${msg}\nMarcador: ${this.scoreLeft} - ${this.scoreRight}`;
    if (emoji) emoji.textContent = em;
    dialog.classList.remove('hidden');
  }

  drawBackground(img) {
    const cfg = GAME_CONFIG;
    const ctx = this.ctx;
    const iw = img.width;
    const ih = img.height;
    const scale = Math.max(cfg.LOGICAL_WIDTH / iw, cfg.LOGICAL_HEIGHT / ih);
    const sw = iw * scale;
    const sh = ih * scale;
    const sx = (cfg.LOGICAL_WIDTH - sw) / 2;
    const sy = (cfg.LOGICAL_HEIGHT - sh) / 2;
    ctx.drawImage(img, sx, sy, sw, sh);
  }

  draw() {
    const ctx = this.ctx;
    const cfg = GAME_CONFIG;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    if (this.state === GameState.MENU || this.state === GameState.LOADING) {
      if (GameAssets.loaded) this.drawBackground(getEsperaBackground());
      return;
    }

    if (this.state === GameState.PLAYING || this.state === GameState.FINISHED) {
      this.drawBackground(getPartidaBackground());

      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cfg.LOGICAL_WIDTH / 2, 0);
      ctx.lineTo(cfg.LOGICAL_WIDTH / 2, cfg.LOGICAL_HEIGHT);
      ctx.stroke();

      drawPlayer(ctx, this.playerLeft);
      drawPlayer(ctx, this.playerRight);
      Powers.draw(ctx);
      Powers.drawPowerIcon(ctx, this.playerLeft);
      Powers.drawPowerIcon(ctx, this.playerRight);
      drawBall(ctx, this.ball);
    }
  }

  resize() {
    const canvas = this.canvas;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    
    this.ctx.scale(dpr, dpr);
  }

  loop(timestamp) {
    if (!this.lastTime) this.lastTime = timestamp;
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
    this.lastTime = timestamp;
    this.update(dt);
    this.draw();
    requestAnimationFrame((t) => this.loop(t));
  }
}
