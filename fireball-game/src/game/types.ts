// Game Types

export type PowerUpType = 
  | 'fireball' 
  | 'bullets' 
  | 'gravity' 
  | 'levitate' 
  | 'speed' 
  | 'slow' 
  | 'grow' 
  | 'shrink' 
  | 'sticky' 
  | 'extraLife' 
  | 'invisible' 
  | 'combo';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Vector2 {
  x: number;
  y: number;
}

export interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  speed: number;
  isFireball: boolean;
  isInvisible: boolean;
  isStuck: boolean;
  stuckOffset: number;
}

export interface Paddle {
  x: number;
  y: number;
  width: number;
  height: number;
  baseWidth: number;
}

export interface Brick {
  x: number;
  y: number;
  width: number;
  height: number;
  type: number;
  hits: number;
  maxHits: number;
  isUnbreakable: boolean;
  powerUp: PowerUpType | null;
}

export interface PowerUp {
  x: number;
  y: number;
  type: PowerUpType;
  vy: number;
  width: number;
  height: number;
}

export interface Bullet {
  x: number;
  y: number;
  vy: number;
  width: number;
  height: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface PowerUpAnnouncement {
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface TrailParticle {
  x: number;
  y: number;
  life: number;
  size: number;
}

export interface GameState {
  balls: Ball[];
  paddle: Paddle;
  bricks: Brick[];
  powerUps: PowerUp[];
  bullets: Bullet[];
  particles: Particle[];
  trailParticles: TrailParticle[];
  stars: { x: number; y: number; size: number; brightness: number }[];
  score: number;
  lives: number;
  level: number;
  combo: number;
  comboMultiplier: number;
  isPaused: boolean;
  isGameOver: boolean;
  isLevelComplete: boolean;
  hasGuns: boolean;
  gunCooldown: number;
  activePowerUps: Map<PowerUpType, number>;
  announcement: PowerUpAnnouncement | null;
}

export interface LevelData {
  bricks: number[][];
}

export interface HighScore {
  name: string;
  score: number;
  level: number;
  difficulty: Difficulty;
  date: string;
}

export interface GameSettings {
  musicVolume: number;
  soundVolume: number;
  hapticFeedback: boolean;
}

// Brick types - Original FireBall style colors
export const BRICK_TYPES: Record<number, { color: string; gradient: string[]; hits: number; unbreakable: boolean }> = {
  0: { color: 'transparent', gradient: ['transparent', 'transparent'], hits: 0, unbreakable: true },
  1: { color: '#FF0000', gradient: ['#FF4444', '#CC0000'], hits: 1, unbreakable: false }, // Crimson Red
  2: { color: '#00BFFF', gradient: ['#66D9FF', '#0099CC'], hits: 1, unbreakable: false }, // Sky Blue
  3: { color: '#FFFF00', gradient: ['#FFFF66', '#CCCC00'], hits: 1, unbreakable: false }, // Lemon Yellow
  4: { color: '#00FF00', gradient: ['#66FF66', '#00CC00'], hits: 1, unbreakable: false }, // Lime Green
  5: { color: '#FF6600', gradient: ['#FF9944', '#CC5500'], hits: 2, unbreakable: false }, // Orange - 2 hits
  6: { color: '#9966FF', gradient: ['#BB99FF', '#7744CC'], hits: 2, unbreakable: false }, // Purple - 2 hits
  7: { color: '#FF3366', gradient: ['#FF6699', '#CC2255'], hits: 3, unbreakable: false }, // Magenta - 3 hits
  8: { color: '#0066FF', gradient: ['#4499FF', '#0044CC'], hits: 3, unbreakable: false }, // Royal Blue - 3 hits
  9: { color: '#FF69B4', gradient: ['#FF99CC', '#CC5599'], hits: 1, unbreakable: false }, // Pink - powerup
  10: { color: '#556677', gradient: ['#778899', '#445566'], hits: 0, unbreakable: true }, // Steel - unbreakable
  11: { color: '#C0C0C0', gradient: ['#E0E0E0', '#999999'], hits: 4, unbreakable: false }, // Silver - 4 hits
};

// Powerup colors
export const POWERUP_COLORS: Record<PowerUpType, string> = {
  fireball: '#FF4500',
  bullets: '#FFD700',
  gravity: '#8A2BE2',
  levitate: '#00CED1',
  speed: '#FF1493',
  slow: '#32CD32',
  grow: '#00FF00',
  shrink: '#FF0000',
  sticky: '#FFA500',
  extraLife: '#FF69B4',
  invisible: '#FFFFFF',
  combo: '#FFD700',
};

// Power-up display names for announcements
export const POWERUP_NAMES: Record<PowerUpType, string> = {
  fireball: 'FIREBALL!',
  bullets: 'BULLETS!',
  gravity: 'GRAVITY!',
  levitate: 'LEVITATE!',
  speed: 'SPEED UP!',
  slow: 'SLOW DOWN!',
  grow: 'GROW!',
  shrink: 'SHRINK!',
  sticky: 'STICKY!',
  extraLife: 'EXTRA LIFE!',
  invisible: 'INVISIBLE!',
  combo: 'COMBO BOOST!',
};
