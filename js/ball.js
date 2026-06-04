function createBall() {
  const cfg = GAME_CONFIG;
  return {
    x: cfg.LOGICAL_WIDTH / 2,
    y: cfg.GROUND_Y - cfg.BALL_RADIUS - 80,
    vx: 0,
    vy: 0,
    rotation: 0,
    lastHitType: 'none',
    lastHitBy: null,
  };
}

function resetBall(ball) {
  const cfg = GAME_CONFIG;
  ball.x = cfg.LOGICAL_WIDTH / 2;
  ball.y = cfg.GROUND_Y - cfg.BALL_RADIUS - 80;
  ball.vx = 0;
  ball.vy = 0;
  ball.rotation = 0;
  ball.lastHitType = 'none';
  ball.lastHitBy = null;
}

function isInGoalVertical(ball) {
  const cfg = GAME_CONFIG;
  const goalTop = cfg.GROUND_Y - cfg.GOAL_HEIGHT;
  return ball.y >= goalTop && ball.y <= cfg.GROUND_Y;
}

function updateBall(ball, players) {
  const cfg = GAME_CONFIG;
  ball.vy += cfg.GRAVITY;
  ball.vx *= cfg.AIR_DRAG;
  ball.vy *= cfg.AIR_DRAG;
  ball.x += ball.vx;
  ball.y += ball.vy;

  const speed = Math.hypot(ball.vx, ball.vy);
  ball.rotation += speed * cfg.BALL_SPIN_FACTOR * (ball.vx >= 0 ? 1 : -1);

  const r = cfg.BALL_RADIUS;
  const floorY = cfg.GROUND_Y - r;
  const inGoalY = isInGoalVertical(ball);

  if (ball.y > floorY) {
    ball.y = floorY;
    const bounce =
      ball.lastHitType === 'kick' ? cfg.BOUNCE_GROUND_KICK : cfg.BOUNCE_GROUND_HEAD;
    ball.vy = -Math.abs(ball.vy) * bounce;
    ball.vx *= cfg.FRICTION_GROUND;
    if (Math.abs(ball.vy) < 0.8) ball.vy = 0;
  }

  if (ball.x < r) {
    const inLeftGoal = inGoalY && ball.x < cfg.GOAL_WIDTH;
    if (!inLeftGoal) {
      ball.x = r;
      ball.vx = Math.abs(ball.vx) * getWallBounce(ball);
    }
  }
  if (ball.x > cfg.LOGICAL_WIDTH - r) {
    const inRightGoal = inGoalY && ball.x > cfg.LOGICAL_WIDTH - cfg.GOAL_WIDTH;
    if (!inRightGoal) {
      ball.x = cfg.LOGICAL_WIDTH - r;
      ball.vx = -Math.abs(ball.vx) * getWallBounce(ball);
    }
  }

  if (ball.y < r) {
    ball.y = r;
    ball.vy = Math.abs(ball.vy) * getWallBounce(ball);
  }

  for (const p of players) {
    tryHeadHitBall(p, ball);
    if (isPlayerKicking(p)) tryKickBall(p, ball);
    else {
      const shoe = getShoeHitbox(p);
      const dx = ball.x - shoe.cx;
      const dy = ball.y - shoe.cy;
      const dist = Math.hypot(dx, dy);
      const minDist = shoe.r + r;
      // Only interact if ball is close enough AND last hit was NOT by this player (to prevent continuous pushing)
      if (dist < minDist && dist > 0.001 && ball.lastHitBy !== p.side) {
        const nx = dx / dist;
        const ny = dy / dist;
        ball.x = shoe.cx + nx * minDist;
        ball.y = shoe.cy + ny * minDist;
        ball.vx = shoe.kickDir * cfg.KICK_FORCE_SHOE * 0.9;
        ball.vy = ny * cfg.KICK_FORCE_HEAD - 2;
        ball.lastHitType = 'kick';
        ball.lastHitBy = p.side;
      }
    }
  }
}

function getWallBounce(ball) {
  return ball.lastHitType === 'kick'
    ? GAME_CONFIG.BOUNCE_KICK
    : GAME_CONFIG.BOUNCE_HEAD;
}

function drawBall(ctx, ball) {
  const img = GameAssets.pelota;
  const r = GAME_CONFIG.BALL_RADIUS;
  ctx.save();
  ctx.translate(ball.x, ball.y);
  ctx.rotate(ball.rotation);
  ctx.drawImage(img, -r, -r, r * 2, r * 2);
  ctx.restore();
}

function checkGoal(ball) {
  const cfg = GAME_CONFIG;
  if (!isInGoalVertical(ball)) return null;

  if (ball.x <= cfg.GOAL_WIDTH - cfg.BALL_RADIUS * 0.5) {
    return 'right';
  }
  if (ball.x >= cfg.LOGICAL_WIDTH - cfg.GOAL_WIDTH + cfg.BALL_RADIUS * 0.5) {
    return 'left';
  }
  return null;
}
