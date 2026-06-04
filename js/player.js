function createPlayer(side) {
  const cfg = GAME_CONFIG;
  const isLeft = side === 'left';
  return {
    side,
    x: isLeft ? cfg.LOGICAL_WIDTH * 0.22 : cfg.LOGICAL_WIDTH * 0.78,
    y: cfg.GROUND_Y,
    vx: 0,
    vy: 0,
    facing: isLeft ? 1 : -1,
    onGround: true,
    kickTimer: 0,
    kickCooldown: 0,
    shootHeld: false,
    storedPower: null,
  };
}

function getKickDirection(player) {
  return player.side === 'left' ? 1 : -1;
}

/** Progreso 0→1→0 del disparo; extensión solo hacia el adversario */
function getKickPhase(player) {
  if (!isPlayerKicking(player)) return 0;
  const cfg = GAME_CONFIG;
  const t = 1 - player.kickTimer / cfg.KICK_DURATION;
  return Math.sin(t * Math.PI);
}

function getKickExtension(player) {
  const kickDir = getKickDirection(player);
  return kickDir * GAME_CONFIG.KICK_EXTENSION * getKickPhase(player);
}

function getHeadDrawSize() {
  const h = GAME_CONFIG.PLAYER_HEAD_SIZE;
  const w = GAME_CONFIG.PLAYER_HEAD_WIDTH;
  return { w, h };
}

function getFootPosition(player) {
  const { w, h } = getHeadDrawSize();
  const headTop = player.y - h;
  const footY = headTop + h * GAME_CONFIG.FOOT_ANCHOR_Y;
  const ext = getKickExtension(player);
  return { x: player.x + ext, y: footY, headTop, w, h, ext };
}

function getHeadHitbox(player) {
  const { w, h } = getHeadDrawSize();
  const headTop = player.y - h;
  return {
    cx: player.x,
    cy: headTop + h * 0.45,
    r: h * 0.55,
  };
}

function getShoeHitbox(player) {
  const { w, h } = getHeadDrawSize();
  const baseY = player.y + 35;
  const baseX = player.x;
  const shoeH = GAME_CONFIG.SHOE_HEIGHT;
  const shoeW = shoeH * 1.35;
  const kickDir = getKickDirection(player);
  const kicking = isPlayerKicking(player);
  const phase = getKickPhase(player);

  let posX = baseX;
  let posY = baseY;

  if (kicking) {
    const coletazoUpAmount = h * 0.35 * phase;
    posY -= coletazoUpAmount;
    const coletazoForwardAmount = kickDir * h * 0.12 * phase;
    posX += coletazoForwardAmount;
  }

  return {
    cx: posX + kickDir * shoeW * 0.15,
    cy: posY - shoeH * 0.3,
    r: shoeH * 0.55,
    kickDir,
  };
}

function updatePlayer(player, inputSide) {
  const cfg = GAME_CONFIG;
  const left = InputManager.isDown(inputSide, 'left');
  const right = InputManager.isDown(inputSide, 'right');
  const jump = InputManager.isDown(inputSide, 'jump');
  const shoot = InputManager.isDown(inputSide, 'shoot');

  if (left && !right) {
    player.facing = -1;
    player.vx = -cfg.MOVE_SPEED;
  } else if (right && !left) {
    player.facing = 1;
    player.vx = cfg.MOVE_SPEED;
  } else {
    player.vx *= cfg.FRICTION_GROUND;
    if (Math.abs(player.vx) < 0.15) player.vx = 0;
  }

  if (jump && player.onGround) {
    player.vy = cfg.JUMP_FORCE;
    player.onGround = false;
  }

  player.vy += cfg.GRAVITY;
  player.x += player.vx;
  player.y += player.vy;

  const margin = cfg.GOAL_WIDTH + cfg.PLAYER_HEAD_WIDTH * 0.2;
  player.x = Math.max(margin, Math.min(cfg.LOGICAL_WIDTH - margin, player.x));

  // Altura de la parte superior de la portería (54% de altura desde el suelo)
  const goalTopHeight = cfg.LOGICAL_HEIGHT * 0.54;
  const goalTopY = cfg.GROUND_Y - goalTopHeight;

  // Detectar si está sobre una portería o en el suelo
  let onGround = false;
  const headSize = cfg.PLAYER_HEAD_SIZE;
  
  if (player.y >= cfg.GROUND_Y) {
    player.y = cfg.GROUND_Y;
    player.vy = 0;
    onGround = true;
  } else if (player.vy >= 0 && player.y >= goalTopY - headSize * 0.15 && player.y <= goalTopY + headSize) {
    // Permitir estar sobre las porterías
    const isLeftGoal = player.x < cfg.GOAL_WIDTH * 2.5;
    const isRightGoal = player.x > cfg.LOGICAL_WIDTH - cfg.GOAL_WIDTH * 2.5;
    
    if (isLeftGoal || isRightGoal) {
      player.y = goalTopY - headSize * 0.15;
      player.vy = 0;
      onGround = true;
    }
  }
  
  player.onGround = onGround;

  if (player.kickCooldown > 0) player.kickCooldown--;
  if (player.kickTimer > 0) player.kickTimer--;

  const shootPressed = shoot && !player.shootHeld;
  player.shootHeld = shoot;

  if (shootPressed && player.kickCooldown <= 0) {
    if (player.storedPower) {
      Powers.activate(player, player.storedPower);
      player.storedPower = null;
    } else {
      player.kickTimer = cfg.KICK_DURATION;
      player.kickCooldown = cfg.KICK_COOLDOWN;
    }
  }
}

function isPlayerKicking(player) {
  return player.kickTimer > 0;
}

function drawPlayer(ctx, player) {
  const isLeft = player.side === 'left';
  const headImg = isLeft ? GameAssets.cabezaIzq : GameAssets.cabezaDer;
  const shoeImg = isLeft ? GameAssets.tenisIzq : GameAssets.tenisDer;
  const { w, h } = getHeadDrawSize();
  const headTop = player.y - h;
  const headX = player.x - w / 2;

  ctx.save();
  ctx.drawImage(headImg, headX, headTop, w, h);

  const shoeH = GAME_CONFIG.SHOE_HEIGHT;
  const shoeW = shoeH * 1.35;
  const kickDir = getKickDirection(player);
  const kicking = isPlayerKicking(player);
  const phase = getKickPhase(player);

  // Posición base del tenis (55px debajo de la cabeza, vinculado a ella)
  const baseY = player.y + 55;
  const baseX = player.x;

  let shoeX = baseX - shoeW * 0.5;
  let shoeY = baseY - shoeH * 0.85;

  if (kicking) {
    // Movimiento de coletazo: oscila hacia arriba como un coletazo
    const coletazoUpAmount = h * 0.35 * phase;
    shoeY -= coletazoUpAmount;
    
    // También se mueve ligeramente hacia el adversario durante el coletazo
    const coletazoForwardAmount = kickDir * h * 0.12 * phase;
    shoeX += coletazoForwardAmount;
  }

  ctx.translate(shoeX + shoeW / 2, shoeY + shoeH / 2);
  ctx.scale(kickDir, 1);
  ctx.drawImage(shoeImg, -shoeW / 2, -shoeH / 2, shoeW, shoeH);
  ctx.restore();
}

function tryKickBall(player, ball) {
  if (!isPlayerKicking(player)) return false;
  const shoe = getShoeHitbox(player);
  const dx = ball.x - shoe.cx;
  const dy = ball.y - shoe.cy;
  const dist = Math.hypot(dx, dy);
  if (dist > GAME_CONFIG.KICK_RANGE) return false;

  const kickDir = getKickDirection(player);
  const force = GAME_CONFIG.KICK_FORCE_SHOE;
  ball.vx = kickDir * force;
  ball.vy = (dy / Math.max(dist, 1)) * 3 - 4;
  ball.lastHitType = 'kick';
  ball.lastHitBy = player.side;
  return true;
}

function tryHeadHitBall(player, ball) {
  const head = getHeadHitbox(player);
  const dx = ball.x - head.cx;
  const dy = ball.y - head.cy;
  const dist = Math.hypot(dx, dy);
  const minDist = head.r + GAME_CONFIG.BALL_RADIUS;
  if (dist >= minDist || dist < 0.001) return false;

  const nx = dx / dist;
  const ny = dy / dist;
  const overlap = minDist - dist;
  ball.x += nx * overlap;
  ball.y += ny * overlap;
  const force = GAME_CONFIG.KICK_FORCE_HEAD * 1.3;
  ball.vx = nx * force + player.vx * 0.5;
  ball.vy = ny * force + player.vy * 0.4 - 2;
  ball.lastHitType = 'head';
  ball.lastHitBy = player.side;
  return true;
}
