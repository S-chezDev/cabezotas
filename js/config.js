/** Constantes globales — Cabezones de Fútbol */
const GAME_CONFIG = {
  LOGICAL_WIDTH: 960,
  LOGICAL_HEIGHT: 540,

  PLAYER_HEAD_SIZE: 120,
  get PLAYER_HEAD_WIDTH() {
    return (this.PLAYER_HEAD_SIZE * 1365) / 767;
  },

  /** Tenis 250% más grande que el tamaño base (×2.5) */
  SHOE_SIZE_MULTIPLIER: 2.5,
  get SHOE_HEIGHT() {
    return this.PLAYER_HEAD_SIZE * 0.35 * this.SHOE_SIZE_MULTIPLIER;
  },
  FOOT_ANCHOR_Y: 1.05,

  /** Cada portería ocupa 5% del ancho del campo */
  GOAL_ZONE_WIDTH_PCT: 0.05,
  get GOAL_WIDTH() {
    return this.LOGICAL_WIDTH * this.GOAL_ZONE_WIDTH_PCT;
  },
  get GOAL_HEIGHT() {
    return this.GROUND_Y - this.LOGICAL_HEIGHT * 0.12;
  },

  BALL_RADIUS: 120 * 0.22,
  BALL_SPIN_FACTOR: 0.12,

  GROUND_Y: 468,
  GRAVITY: 0.55,
  FRICTION_GROUND: 0.92,
  AIR_DRAG: 0.995,

  MOVE_SPEED: 5.2,
  JUMP_FORCE: -17.5,

  KICK_FORCE_SHOE: 18,
  KICK_FORCE_HEAD: 8,
  KICK_RANGE: 140,
  KICK_DURATION: 34,
  KICK_COOLDOWN: 26,
  /** Recorrido del tenis hacia el adversario durante el disparo (px lógicos) */
  KICK_EXTENSION: 180,

  BOUNCE_KICK: 0.45,
  BOUNCE_HEAD: 0.35,
  BOUNCE_WALL: 0.40,
  BOUNCE_GROUND_KICK: 0.38,
  BOUNCE_GROUND_HEAD: 0.28,

  MATCH_DURATION: 90,
  DOUBLE_GOAL_LAST_SECONDS: 30,

  FONDO_ESPERA_INDEX: 0,
  FONDO_PARTIDA_INDEX: 0,
};

const ASSET_PATHS = {
  espera: [
    'Fondos de Juego en espera/fondo1.png',
    'Fondos de Juego en espera/fondo2.png',
    'Fondos de Juego en espera/fondo3.png',
  ],
  partida: [
    'Fondos de Juego en partida/fondo1.png',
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
