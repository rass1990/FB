// Game Engine for React Native
import { 
  GameState, Ball, Paddle, Brick, PowerUp, Bullet, Particle,
  PowerUpType, Difficulty, BRICK_TYPES, POWERUP_COLORS 
} from './types';
import { getLevels } from './levels';
import { soundManager } from './sounds';
import * as Haptics from 'expo-haptics';

const POWERUP_TYPES: PowerUpType[] = [
  'fireball', 'bullets', 'gravity', 'levitate', 'speed', 'slow',
  'grow', 'shrink', 'sticky', 'extraLife', 'invisible', 'combo'
];

export class GameEngine {
  private state: GameState;
  private difficulty: Difficulty;
  private baseSpeed: number;
  private canvasWidth: number;
  private canvasHeight: number;
  private brickWidth: number;
  private brickHeight: number = 20;
  private paddleHeight: number = 14;
  private ballRadius: number = 8;
  private onStateChange: (state: GameState) => void;

  constructor(
    difficulty: Difficulty, 
    canvasWidth: number, 
    canvasHeight: number,
    onStateChange: (state: GameState) => void
  ) {
    this.difficulty = difficulty;
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
    this.brickWidth = canvasWidth / 16;
    this.onStateChange = onStateChange;
    
    switch (difficulty) {
      case 'easy': this.baseSpeed = 4; break;
      case 'medium': this.baseSpeed = 5; break;
      case 'hard': this.baseSpeed = 6; break;
      default: this.baseSpeed = 4;
    }

    this.state = this.createInitialState();
  }

  private createInitialState(): GameState {
    return {
      balls: [],
      paddle: {
        x: this.canvasWidth / 2 - 50,
        y: this.canvasHeight - 60,
        width: 100,
        height: this.paddleHeight,
        baseWidth: 100,
      },
      bricks: [],
      powerUps: [],
      bullets: [],
      particles: [],
      score: 0,
      lives: 3,
      level: 1,
      combo: 0,
      comboMultiplier: 1,
      isPaused: false,
      isGameOver: false,
      isLevelComplete: false,
      hasGuns: false,
      gunCooldown: 0,
      activePowerUps: new Map(),
    };
  }

  start() {
    this.loadLevel(this.state.level);
    this.spawnBall();
    soundManager.playGameStart();
  }

  private loadLevel(levelNum: number) {
    const levels = getLevels(this.difficulty);
    const levelIndex = (levelNum - 1) % levels.length;
    const levelData = levels[levelIndex];
    
    this.state.bricks = [];
    
    for (let row = 0; row < 12; row++) {
      for (let col = 0; col < 16; col++) {
        const type = levelData.bricks[row]?.[col] ?? 0;
        if (type === 0) continue;
        
        const brickInfo = BRICK_TYPES[type] || BRICK_TYPES[1];
        
        let powerUp: PowerUpType | null = null;
        if (type === 9) {
          powerUp = POWERUP_TYPES[Math.floor(Math.random() * POWERUP_TYPES.length)];
        }
        
        this.state.bricks.push({
          x: col * this.brickWidth,
          y: row * this.brickHeight + 80,
          width: this.brickWidth - 2,
          height: this.brickHeight - 2,
          type,
          hits: brickInfo.hits,
          maxHits: brickInfo.hits,
          isUnbreakable: brickInfo.unbreakable,
          powerUp,
        });
      }
    }
  }

  private spawnBall() {
    const ball: Ball = {
      x: this.state.paddle.x + this.state.paddle.width / 2,
      y: this.state.paddle.y - this.ballRadius - 2,
      vx: this.baseSpeed * (Math.random() > 0.5 ? 1 : -1) * 0.7,
      vy: -this.baseSpeed,
      radius: this.ballRadius,
      speed: this.baseSpeed,
      isFireball: false,
      isInvisible: false,
      isStuck: true,
      stuckOffset: this.state.paddle.width / 2,
    };
    this.state.balls.push(ball);
  }

  update(dt: number) {
    if (this.state.isPaused || this.state.isGameOver || this.state.isLevelComplete) {
      return;
    }

    // Update balls
    for (const ball of this.state.balls) {
      if (ball.isStuck) {
        ball.x = this.state.paddle.x + ball.stuckOffset;
        ball.y = this.state.paddle.y - ball.radius - 2;
        continue;
      }

      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;

      // Wall collisions
      if (ball.x - ball.radius < 0) {
        ball.x = ball.radius;
        ball.vx = Math.abs(ball.vx);
      }
      if (ball.x + ball.radius > this.canvasWidth) {
        ball.x = this.canvasWidth - ball.radius;
        ball.vx = -Math.abs(ball.vx);
      }
      if (ball.y - ball.radius < 0) {
        ball.y = ball.radius;
        ball.vy = Math.abs(ball.vy);
      }

      // Bottom - lose ball
      if (ball.y > this.canvasHeight + ball.radius) {
        const index = this.state.balls.indexOf(ball);
        if (index > -1) this.state.balls.splice(index, 1);
      }

      // Paddle collision
      if (this.checkPaddleCollision(ball)) {
        soundManager.playPaddle();
        this.state.combo = 0;
        this.state.comboMultiplier = 1;
        
        if (this.state.activePowerUps.has('sticky')) {
          ball.isStuck = true;
          ball.stuckOffset = ball.x - this.state.paddle.x;
          soundManager.playSticky();
        }
      }

      // Brick collisions
      this.checkBrickCollisions(ball);
    }

    // Check if all balls lost
    if (this.state.balls.length === 0) {
      this.state.lives--;
      if (this.state.lives <= 0) {
        this.state.isGameOver = true;
      } else {
        this.resetPowerUps();
        this.spawnBall();
      }
    }

    // Update power-ups
    for (let i = this.state.powerUps.length - 1; i >= 0; i--) {
      const pu = this.state.powerUps[i];
      pu.y += pu.vy * dt;

      if (pu.y > this.canvasHeight) {
        this.state.powerUps.splice(i, 1);
        continue;
      }

      if (this.checkPowerUpCollision(pu)) {
        this.activatePowerUp(pu.type);
        this.state.powerUps.splice(i, 1);
      }
    }

    // Update bullets
    for (let i = this.state.bullets.length - 1; i >= 0; i--) {
      const bullet = this.state.bullets[i];
      bullet.y += bullet.vy * dt;

      if (bullet.y < 0) {
        this.state.bullets.splice(i, 1);
        continue;
      }

      for (let j = this.state.bricks.length - 1; j >= 0; j--) {
        const brick = this.state.bricks[j];
        if (this.checkBulletBrickCollision(bullet, brick)) {
          this.state.bullets.splice(i, 1);
          this.hitBrick(brick, j);
          break;
        }
      }
    }

    // Update particles
    for (let i = this.state.particles.length - 1; i >= 0; i--) {
      const p = this.state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 0.2 * dt;
      p.life -= dt;

      if (p.life <= 0) {
        this.state.particles.splice(i, 1);
      }
    }

    // Gun cooldown
    if (this.state.gunCooldown > 0) {
      this.state.gunCooldown -= dt;
    }

    // Update active power-up timers
    for (const [type, time] of this.state.activePowerUps.entries()) {
      const newTime = time - dt / 60;
      if (newTime <= 0) {
        this.deactivatePowerUp(type);
        this.state.activePowerUps.delete(type);
      } else {
        this.state.activePowerUps.set(type, newTime);
      }
    }

    // Check level complete
    const breakableBricks = this.state.bricks.filter(b => !b.isUnbreakable);
    if (breakableBricks.length === 0) {
      this.state.isLevelComplete = true;
      soundManager.playClear();
    }

    this.onStateChange({ ...this.state });
  }

  private checkPaddleCollision(ball: Ball): boolean {
    const paddle = this.state.paddle;
    if (
      ball.y + ball.radius >= paddle.y &&
      ball.y - ball.radius <= paddle.y + paddle.height &&
      ball.x >= paddle.x &&
      ball.x <= paddle.x + paddle.width &&
      ball.vy > 0
    ) {
      const hitPos = (ball.x - paddle.x) / paddle.width;
      const angle = (hitPos - 0.5) * Math.PI * 0.7;
      const speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
      
      ball.vx = Math.sin(angle) * speed;
      ball.vy = -Math.abs(Math.cos(angle) * speed);
      ball.y = paddle.y - ball.radius - 1;
      
      return true;
    }
    return false;
  }

  private checkBrickCollisions(ball: Ball) {
    for (let i = this.state.bricks.length - 1; i >= 0; i--) {
      const brick = this.state.bricks[i];
      
      if (this.checkBallBrickCollision(ball, brick)) {
        if (ball.isFireball) {
          if (!brick.isUnbreakable) {
            this.destroyBrick(brick, i);
          } else {
            soundManager.playUnbreak();
          }
        } else {
          if (!brick.isUnbreakable) {
            this.hitBrick(brick, i);
          } else {
            soundManager.playUnbreak();
          }
          
          const dx = ball.x - (brick.x + brick.width / 2);
          const dy = ball.y - (brick.y + brick.height / 2);
          
          if (Math.abs(dx / brick.width) > Math.abs(dy / brick.height)) {
            ball.vx = -ball.vx;
          } else {
            ball.vy = -ball.vy;
          }
        }
        
        if (!ball.isFireball) break;
      }
    }
  }

  private checkBallBrickCollision(ball: Ball, brick: Brick): boolean {
    const closestX = Math.max(brick.x, Math.min(ball.x, brick.x + brick.width));
    const closestY = Math.max(brick.y, Math.min(ball.y, brick.y + brick.height));
    
    const dx = ball.x - closestX;
    const dy = ball.y - closestY;
    
    return (dx * dx + dy * dy) < (ball.radius * ball.radius);
  }

  private checkBulletBrickCollision(bullet: Bullet, brick: Brick): boolean {
    return (
      bullet.x < brick.x + brick.width &&
      bullet.x + bullet.width > brick.x &&
      bullet.y < brick.y + brick.height &&
      bullet.y + bullet.height > brick.y
    );
  }

  private hitBrick(brick: Brick, index: number) {
    brick.hits--;
    
    if (brick.hits <= 0) {
      this.destroyBrick(brick, index);
    } else {
      soundManager.playHard();
    }
  }

  private destroyBrick(brick: Brick, index: number) {
    this.state.combo++;
    if (this.state.combo > 3) {
      this.state.comboMultiplier = Math.min(this.state.combo - 2, 5);
      if (this.state.combo === 4) soundManager.playCombo();
    }
    
    const baseScore = brick.maxHits * 10;
    this.state.score += baseScore * this.state.comboMultiplier;
    
    this.createBrickParticles(brick);
    
    if (brick.powerUp) {
      this.spawnPowerUp(brick.x + brick.width / 2, brick.y + brick.height / 2, brick.powerUp);
    }
    
    soundManager.playBreak();
    this.state.bricks.splice(index, 1);
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }

  private createBrickParticles(brick: Brick) {
    const color = BRICK_TYPES[brick.type]?.color || '#ffffff';
    for (let i = 0; i < 6; i++) {
      this.state.particles.push({
        x: brick.x + brick.width / 2,
        y: brick.y + brick.height / 2,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6,
        life: 20,
        maxLife: 20,
        color,
        size: 3 + Math.random() * 3,
      });
    }
  }

  private spawnPowerUp(x: number, y: number, type: PowerUpType) {
    this.state.powerUps.push({
      x: x - 12,
      y,
      type,
      vy: 2,
      width: 24,
      height: 24,
    });
  }

  private checkPowerUpCollision(pu: PowerUp): boolean {
    const paddle = this.state.paddle;
    return (
      pu.x < paddle.x + paddle.width &&
      pu.x + pu.width > paddle.x &&
      pu.y < paddle.y + paddle.height &&
      pu.y + pu.height > paddle.y
    );
  }

  private activatePowerUp(type: PowerUpType) {
    const duration = 10;
    
    switch (type) {
      case 'fireball':
        this.state.balls.forEach(b => b.isFireball = true);
        soundManager.playFireball();
        break;
      case 'bullets':
        this.state.hasGuns = true;
        soundManager.play('fb_guns');
        break;
      case 'gravity':
        this.state.balls.forEach(b => b.vy = Math.abs(b.vy));
        soundManager.playGravity();
        break;
      case 'levitate':
        this.state.balls.forEach(b => b.vy = -Math.abs(b.vy));
        soundManager.playLevitate();
        break;
      case 'speed':
        this.state.balls.forEach(b => {
          b.speed *= 1.5;
          b.vx *= 1.5;
          b.vy *= 1.5;
        });
        soundManager.playSpeed();
        break;
      case 'slow':
        this.state.balls.forEach(b => {
          b.speed *= 0.7;
          b.vx *= 0.7;
          b.vy *= 0.7;
        });
        soundManager.playSlow();
        break;
      case 'grow':
        this.state.paddle.width = Math.min(this.state.paddle.baseWidth * 1.5, 180);
        soundManager.playGrow();
        break;
      case 'shrink':
        this.state.paddle.width = Math.max(this.state.paddle.baseWidth * 0.6, 50);
        soundManager.playShrink();
        break;
      case 'sticky':
        soundManager.playSticky();
        break;
      case 'extraLife':
        this.state.lives++;
        soundManager.playExtraBall();
        break;
      case 'invisible':
        this.state.balls.forEach(b => b.isInvisible = true);
        soundManager.playInvisible();
        break;
      case 'combo':
        this.state.comboMultiplier = 5;
        soundManager.playCombo();
        break;
    }
    
    if (type !== 'extraLife') {
      this.state.activePowerUps.set(type, duration);
    }
    
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  private deactivatePowerUp(type: PowerUpType) {
    switch (type) {
      case 'fireball':
        this.state.balls.forEach(b => b.isFireball = false);
        break;
      case 'bullets':
        this.state.hasGuns = false;
        break;
      case 'speed':
      case 'slow':
        this.state.balls.forEach(b => {
          const mag = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
          if (mag > 0) {
            const factor = this.baseSpeed / mag;
            b.vx *= factor;
            b.vy *= factor;
          }
          b.speed = this.baseSpeed;
        });
        break;
      case 'grow':
      case 'shrink':
        this.state.paddle.width = this.state.paddle.baseWidth;
        break;
      case 'invisible':
        this.state.balls.forEach(b => b.isInvisible = false);
        break;
      case 'combo':
        this.state.comboMultiplier = 1;
        break;
    }
  }

  private resetPowerUps() {
    for (const type of this.state.activePowerUps.keys()) {
      this.deactivatePowerUp(type);
    }
    this.state.activePowerUps.clear();
    this.state.hasGuns = false;
    this.state.paddle.width = this.state.paddle.baseWidth;
  }

  // Public methods
  movePaddle(x: number) {
    const halfWidth = this.state.paddle.width / 2;
    this.state.paddle.x = Math.max(0, Math.min(this.canvasWidth - this.state.paddle.width, x - halfWidth));
  }

  launchBall() {
    for (const ball of this.state.balls) {
      if (ball.isStuck) {
        ball.isStuck = false;
        ball.vx = this.baseSpeed * (Math.random() > 0.5 ? 1 : -1) * 0.7;
        ball.vy = -this.baseSpeed;
      }
    }
  }

  shoot() {
    if (!this.state.hasGuns || this.state.gunCooldown > 0) return;
    
    const paddle = this.state.paddle;
    this.state.bullets.push({
      x: paddle.x + 4,
      y: paddle.y - 15,
      vy: -10,
      width: 5,
      height: 15,
    });
    this.state.bullets.push({
      x: paddle.x + paddle.width - 9,
      y: paddle.y - 15,
      vy: -10,
      width: 5,
      height: 15,
    });
    
    this.state.gunCooldown = 15;
    soundManager.playGun();
  }

  togglePause() {
    this.state.isPaused = !this.state.isPaused;
  }

  nextLevel() {
    this.state.level++;
    this.state.isLevelComplete = false;
    this.resetPowerUps();
    this.loadLevel(this.state.level);
    this.state.balls = [];
    this.spawnBall();
  }

  restart() {
    this.state = this.createInitialState();
    this.loadLevel(1);
    this.spawnBall();
  }

  getState(): GameState {
    return this.state;
  }
}
