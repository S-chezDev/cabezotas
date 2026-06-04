const Powers = {
  types: ['fireball', 'bighead', 'freeze', 'magnet'],
  pickups: [],

  reset() {
    this.pickups = [];
  },

  spawnRandom() {
    if (this.pickups.length >= 2) return;
    if (Math.random() > 0.008) return;
    const type = this.types[Math.floor(Math.random() * this.types.length)];
    this.pickups.push({
      type,
      x: GAME_CONFIG.LOGICAL_WIDTH * (0.3 + Math.random() * 0.4),
      y: GAME_CONFIG.GROUND_Y - 60 - Math.random() * 40,
      r: 22,
    });
  },

  update(players) {
    this.spawnRandom();
    for (const p of players) {
      const head = getHeadHitbox(p);
      for (let i = this.pickups.length - 1; i >= 0; i--) {
        const pk = this.pickups[i];
        const d = Math.hypot(head.cx - pk.x, head.cy - pk.y);
        if (d < head.r + pk.r) {
          p.storedPower = pk.type;
          this.pickups.splice(i, 1);
        }
      }
    }
  },

  activate(player, type) {
    const ball = Game.instance?.ball;
    if (!ball) return;
    const kickDir = player.side === 'left' ? 1 : -1;
    switch (type) {
      case 'fireball':
        ball.vx = kickDir * 22;
        ball.vy = -6;
        ball.lastHitType = 'kick';
        break;
      case 'bighead':
        player.bigHeadTimer = 180;
        break;
      case 'freeze':
        Game.instance?.freezeOpponent(player.side, 90);
        break;
      case 'magnet':
        if (ball) {
          ball.vx += kickDir * 8;
          ball.vy -= 3;
        }
        break;
      default:
        break;
    }
  },

  draw(ctx) {
    const colors = {
      fireball: '#ff5722',
      bighead: '#ffc107',
      freeze: '#03a9f4',
      magnet: '#9c27b0',
    };
    for (const pk of this.pickups) {
      ctx.beginPath();
      ctx.arc(pk.x, pk.y, pk.r, 0, Math.PI * 2);
      ctx.fillStyle = colors[pk.type] || '#fff';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(pk.type.slice(0, 3).toUpperCase(), pk.x, pk.y + 4);
    }
  },

  drawPowerIcon(ctx, player) {
    if (!player.storedPower) return;
    const { w, h } = getHeadDrawSize();
    const headTop = player.y - h;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(player.x - 14, headTop - 28, 28, 22);
    ctx.fillStyle = '#fff';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(player.storedPower.slice(0, 3), player.x, headTop - 13);
  },
};
