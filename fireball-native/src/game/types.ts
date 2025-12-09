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

export interface GameState {
  balls: Ball[];
  paddle: Paddle;
  bricks: Brick[];
  powerUps: PowerUp[];
  bullets: Bullet[];
  particles: Particle[];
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

// Brick types
export const BRICK_TYPES: Record<number, { color: string; hits: number; unbreakable: boolean }> = {
  0: { color: 'transparent', hits: 0, unbreakable: true },
  1: { color: '#FF6B6B', hits: 1, unbreakable: false }, // Red
  2: { color: '#4ECDC4', hits: 1, unbreakable: false }, // Teal
  3: { color: '#FFE66D', hits: 1, unbreakable: false }, // Yellow
  4: { color: '#95E1D3', hits: 1, unbreakable: false }, // Mint
  5: { color: '#F38181', hits: 2, unbreakable: false }, // Coral - 2 hits
  6: { color: '#AA96DA', hits: 2, unbreakable: false }, // Purple - 2 hits
  7: { color: '#FF8B5A', hits: 3, unbreakable: false }, // Orange - 3 hits
  8: { color: '#5B8FF9', hits: 3, unbreakable: false }, // Blue - 3 hits
  9: { color: '#FF69B4', hits: 1, unbreakable: false }, // Pink - powerup
  10: { color: '#708090', hits: 0, unbreakable: true }, // Gray - unbreakable
  11: { color: '#C0C0C0', hits: 4, unbreakable: false }, // Silver - 4 hits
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
