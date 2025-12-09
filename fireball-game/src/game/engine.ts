// Game Engine
import { 
  GameState, Ball, Paddle, Brick, PowerUp, Bullet, Particle,
  PowerUpType, Difficulty, BRICK_TYPES, POWERUP_COLORS, POWERUP_NAMES,
  TrailParticle, PowerUpAnnouncement
} from './types';
import { getLevels } from './levels';
import { soundManager } from './sounds';

const CANVAS_WIDTH = 360;
const CANVAS_HEIGHT = 640;
const BRICK_ROWS = 12;
const BRICK_COLS = 16;
const BRICK_WIDTH = CANVAS_WIDTH / BRICK_COLS;
const BRICK_HEIGHT = 20;
const PADDLE_HEIGHT = 12;
const BALL_RADIUS = 6;
const POWERUP_SIZE = 20;
const BULLET_WIDTH = 4;
const BULLET_HEIGHT = 12;

const POWERUP_TYPES: PowerUpType[] = [
  'fireball', 'bullets', 'gravity', 'levitate', 'speed', 'slow',
  'grow', 'shrink', 'sticky', 'extraLife', 'invisible', 'combo'
];

// Sprite animation type
interface SpriteAnim {
  x: number;
  y: number;
  frame: number;
  maxFrames: number;
  type: 'fire' | 'smoke' | 'explode' | 'sparks';
}

export class GameEngine {
  private state: GameState;
  private difficulty: Difficulty;
  private baseSpeed: number;
  private ctx: CanvasRenderingContext2D | null = null;
  private animationId: number = 0;
  private lastTime: number = 0;
  private onStateChange: (state: GameState) => void;
  
  // Sprite sheets
  private sprites: Map<string, HTMLImageElement> = new Map();
  private spriteAnims: SpriteAnim[] = [];
  private spritesLoaded: boolean = false;

  constructor(difficulty: Difficulty, onStateChange: (state: GameState) => void) {
    this.difficulty = difficulty;
    this.onStateChange = onStateChange;
    
    // Set base speed based on difficulty
    switch (difficulty) {
      case 'easy': this.baseSpeed = 4; break;
      case 'medium': this.baseSpeed = 5; break;
      case 'hard': this.baseSpeed = 6; break;
      default: this.baseSpeed = 4;
    }

    this.state = this.createInitialState();
  }

  private createInitialState(): GameState {
    // Generate stars for background
    const stars = [];
    for (let i = 0; i < 100; i++) {
      stars.push({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * CANVAS_HEIGHT,
        size: Math.random() * 2 + 0.5,
        brightness: Math.random() * 0.5 + 0.5,
      });
    }

    return {
      balls: [],
      paddle: {
        x: CANVAS_WIDTH / 2 - 50,
        y: CANVAS_HEIGHT - 45,
        width: 100,
        height: PADDLE_HEIGHT + 4,
        baseWidth: 100,
      },
      bricks: [],
      powerUps: [],
      bullets: [],
      particles: [],
      trailParticles: [],
      stars,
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
      announcement: null,
    };
  }

  setContext(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
    this.loadSprites();
  }
  
  private loadSprites() {
    const spriteFiles = ['fire', 'smoke', 'explode', 'sparks'];
    let loaded = 0;
    spriteFiles.forEach(name => {
      const img = new Image();
      img.onload = () => {
        loaded++;
        if (loaded === spriteFiles.length) this.spritesLoaded = true;
      };
      img.src = `/animations/${name}.png`;
      this.sprites.set(name, img);
    });
  }
  
  private addSpriteAnim(x: number, y: number, type: 'fire' | 'smoke' | 'explode' | 'sparks') {
    const maxFrames: Record<string, number> = { fire: 5, smoke: 8, explode: 6, sparks: 7 };
    this.spriteAnims.push({ x, y, frame: 0, maxFrames: maxFrames[type], type });
  }

  start() {
    this.loadLevel(this.state.level);
    this.spawnBall();
    soundManager.playGameStart();
    this.lastTime = performance.now();
    this.gameLoop();
  }

  private loadLevel(levelNum: number) {
    const levels = getLevels(this.difficulty);
    const levelIndex = (levelNum - 1) % levels.length;
    const levelData = levels[levelIndex];
    
    this.state.bricks = [];
    
    for (let row = 0; row < BRICK_ROWS; row++) {
      for (let col = 0; col < BRICK_COLS; col++) {
        const type = levelData.bricks[row]?.[col] ?? 0;
        if (type === 0) continue;
        
        const brickInfo = BRICK_TYPES[type] || BRICK_TYPES[1];
        
        // Assign powerups to brick type 9
        let powerUp: PowerUpType | null = null;
        if (type === 9) {
          powerUp = POWERUP_TYPES[Math.floor(Math.random() * POWERUP_TYPES.length)];
        }
        
        this.state.bricks.push({
          x: col * BRICK_WIDTH,
          y: row * BRICK_HEIGHT + 60,
          width: BRICK_WIDTH - 2,
          height: BRICK_HEIGHT - 2,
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
      y: this.state.paddle.y - BALL_RADIUS - 2,
      vx: this.baseSpeed * (Math.random() > 0.5 ? 1 : -1) * 0.7,
      vy: -this.baseSpeed,
      radius: BALL_RADIUS,
      speed: this.baseSpeed,
      isFireball: false,
      isInvisible: false,
      isStuck: true,
      stuckOffset: this.state.paddle.width / 2,
    };
    this.state.balls.push(ball);
  }

  private gameLoop = () => {
    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 16.67, 2); // Cap delta time
    this.lastTime = now;

    if (!this.state.isPaused && !this.state.isGameOver && !this.state.isLevelComplete) {
      this.update(dt);
    }
    
    this.render();
    this.onStateChange({ ...this.state });
    
    this.animationId = requestAnimationFrame(this.gameLoop);
  };

  private update(dt: number) {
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
      if (ball.x + ball.radius > CANVAS_WIDTH) {
        ball.x = CANVAS_WIDTH - ball.radius;
        ball.vx = -Math.abs(ball.vx);
      }
      if (ball.y - ball.radius < 0) {
        ball.y = ball.radius;
        ball.vy = Math.abs(ball.vy);
      }

      // Bottom - lose ball
      if (ball.y > CANVAS_HEIGHT + ball.radius) {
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

      if (pu.y > CANVAS_HEIGHT) {
        this.state.powerUps.splice(i, 1);
        continue;
      }

      // Check paddle catch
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

      // Check brick collision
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
      p.vy += 0.2 * dt; // Gravity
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

    // Add ball trail particles and fire/smoke sprites for fireball
    for (const ball of this.state.balls) {
      if (!ball.isStuck && Math.random() > 0.5) {
        this.state.trailParticles.push({
          x: ball.x + (Math.random() - 0.5) * 4,
          y: ball.y + (Math.random() - 0.5) * 4,
          life: ball.isFireball ? 15 : 10,
          size: ball.isFireball ? 4 : 2,
        });
        // Add fire/smoke sprites for fireball
        if (ball.isFireball && Math.random() > 0.7) {
          this.addSpriteAnim(ball.x, ball.y + 5, 'fire');
          if (Math.random() > 0.5) this.addSpriteAnim(ball.x, ball.y + 10, 'smoke');
        }
      }
    }

    // Update trail particles
    for (let i = this.state.trailParticles.length - 1; i >= 0; i--) {
      this.state.trailParticles[i].life -= dt;
      if (this.state.trailParticles[i].life <= 0) {
        this.state.trailParticles.splice(i, 1);
      }
    }

    // Update announcement
    if (this.state.announcement) {
      this.state.announcement.life -= dt;
      if (this.state.announcement.life <= 0) {
        this.state.announcement = null;
      }
    }

    // Twinkle stars
    for (const star of this.state.stars) {
      star.brightness = 0.3 + Math.sin(Date.now() * 0.003 + star.x) * 0.3;
    }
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
      // Calculate bounce angle based on hit position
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
          // Fireball destroys bricks immediately (except unbreakable)
          if (!brick.isUnbreakable) {
            this.destroyBrick(brick, i);
          } else {
            soundManager.playUnbreak();
          }
        } else {
          // Normal bounce
          if (!brick.isUnbreakable) {
            this.hitBrick(brick, i);
          } else {
            soundManager.playUnbreak();
          }
          
          // Calculate bounce direction
          const ballCenterX = ball.x;
          const ballCenterY = ball.y;
          const brickCenterX = brick.x + brick.width / 2;
          const brickCenterY = brick.y + brick.height / 2;
          
          const dx = ballCenterX - brickCenterX;
          const dy = ballCenterY - brickCenterY;
          
          if (Math.abs(dx / brick.width) > Math.abs(dy / brick.height)) {
            ball.vx = -ball.vx;
          } else {
            ball.vy = -ball.vy;
          }
        }
        
        // Only process one brick collision per frame (unless fireball)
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
    // Add score with combo
    this.state.combo++;
    if (this.state.combo > 3) {
      this.state.comboMultiplier = Math.min(this.state.combo - 2, 5);
      if (this.state.combo === 4) soundManager.playCombo();
    }
    
    const baseScore = brick.maxHits * 10;
    this.state.score += baseScore * this.state.comboMultiplier;
    
    // Create particles and explosion animation
    this.createBrickParticles(brick);
    this.addSpriteAnim(brick.x + brick.width / 2, brick.y + brick.height / 2, 'explode');
    this.addSpriteAnim(brick.x + brick.width / 2, brick.y + brick.height / 2, 'sparks');
    
    // Spawn power-up
    if (brick.powerUp) {
      this.spawnPowerUp(brick.x + brick.width / 2, brick.y + brick.height / 2, brick.powerUp);
    }
    
    soundManager.playBreak();
    this.state.bricks.splice(index, 1);
    
    // Haptic feedback
    if ('vibrate' in navigator) {
      navigator.vibrate(10);
    }
  }

  private createBrickParticles(brick: Brick) {
    const color = BRICK_TYPES[brick.type]?.color || '#ffffff';
    for (let i = 0; i < 8; i++) {
      this.state.particles.push({
        x: brick.x + brick.width / 2,
        y: brick.y + brick.height / 2,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8,
        life: 30,
        maxLife: 30,
        color,
        size: 3 + Math.random() * 3,
      });
    }
  }

  private spawnPowerUp(x: number, y: number, type: PowerUpType) {
    this.state.powerUps.push({
      x: x - POWERUP_SIZE / 2,
      y,
      type,
      vy: 2,
      width: POWERUP_SIZE,
      height: POWERUP_SIZE,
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
    const duration = 10; // seconds
    
    // Play collection sound and voice announcement
    soundManager.playCollect();
    soundManager.announce(POWERUP_NAMES[type]);
    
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
        this.state.paddle.width = Math.min(this.state.paddle.baseWidth * 1.5, 150);
        soundManager.playGrow();
        break;
      case 'shrink':
        this.state.paddle.width = Math.max(this.state.paddle.baseWidth * 0.6, 40);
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
    
    // Show power-up announcement
    this.state.announcement = {
      text: POWERUP_NAMES[type],
      color: POWERUP_COLORS[type],
      life: 60,
      maxLife: 60,
    };
    
    if ('vibrate' in navigator) {
      navigator.vibrate([20, 10, 20]);
    }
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
          const factor = this.baseSpeed / mag;
          b.vx *= factor;
          b.vy *= factor;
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

  private render() {
    if (!this.ctx) return;
    const ctx = this.ctx;

    // Draw space background with gradient
    const bgGradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    bgGradient.addColorStop(0, '#0a0a1a');
    bgGradient.addColorStop(0.5, '#0d1033');
    bgGradient.addColorStop(1, '#1a0a2e');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw stars
    for (const star of this.state.stars) {
      ctx.fillStyle = `rgba(255, 255, 255, ${star.brightness})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw ball trail particles
    for (const trail of this.state.trailParticles) {
      const alpha = trail.life / 15;
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.6})`;
      ctx.beginPath();
      ctx.arc(trail.x, trail.y, trail.size * alpha, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw bricks with glass effect
    for (const brick of this.state.bricks) {
      const brickInfo = BRICK_TYPES[brick.type];
      if (!brickInfo) continue;
      
      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath();
      ctx.roundRect(brick.x + 2, brick.y + 2, brick.width, brick.height, 3);
      ctx.fill();
      
      // Brick gradient fill
      const brickGradient = ctx.createLinearGradient(brick.x, brick.y, brick.x, brick.y + brick.height);
      brickGradient.addColorStop(0, brickInfo.gradient[0]);
      brickGradient.addColorStop(1, brickInfo.gradient[1]);
      ctx.fillStyle = brickGradient;
      ctx.beginPath();
      ctx.roundRect(brick.x, brick.y, brick.width, brick.height, 3);
      ctx.fill();
      
      // Glass highlight
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.roundRect(brick.x + 2, brick.y + 1, brick.width - 4, brick.height / 3, 2);
      ctx.fill();
      
      // Hit indicator for multi-hit bricks
      if (brick.hits < brick.maxHits && brick.maxHits > 1) {
        ctx.strokeStyle = 'rgba(0,0,0,0.5)';
        ctx.lineWidth = 1;
        const crackWidth = (1 - brick.hits / brick.maxHits) * brick.width * 0.6;
        ctx.beginPath();
        ctx.moveTo(brick.x + brick.width / 2 - crackWidth / 2, brick.y + brick.height / 2);
        ctx.lineTo(brick.x + brick.width / 2 + crackWidth / 2, brick.y + brick.height / 2);
        ctx.stroke();
      }
      
      // Unbreakable indicator
      if (brick.isUnbreakable) {
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.lineWidth = 2;
        ctx.strokeRect(brick.x + 3, brick.y + 3, brick.width - 6, brick.height - 6);
      }
    }

    // Draw explosion particles
    for (const p of this.state.particles) {
      const alpha = p.life / p.maxLife;
      ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Draw sprite animations
    if (this.spritesLoaded) {
      for (let i = this.spriteAnims.length - 1; i >= 0; i--) {
        const anim = this.spriteAnims[i];
        const sprite = this.sprites.get(anim.type);
        if (sprite && sprite.complete) {
          const frameH = sprite.height / anim.maxFrames;
          const frameW = sprite.width;
          const srcY = Math.floor(anim.frame) * frameH;
          ctx.drawImage(sprite, 0, srcY, frameW, frameH, anim.x - frameW / 2, anim.y - frameH / 2, frameW, frameH);
        }
        anim.frame += 0.5;
        if (anim.frame >= anim.maxFrames) {
          this.spriteAnims.splice(i, 1);
        }
      }
    }

    // Draw power-ups with glow
    for (const pu of this.state.powerUps) {
      const color = POWERUP_COLORS[pu.type];
      
      // Glow effect
      ctx.shadowColor = color;
      ctx.shadowBlur = 15;
      
      // Outer ring
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pu.x + pu.width / 2, pu.y + pu.height / 2, pu.width / 2 + 2, 0, Math.PI * 2);
      ctx.stroke();
      
      // Inner fill
      const puGradient = ctx.createRadialGradient(
        pu.x + pu.width / 2, pu.y + pu.height / 2, 0,
        pu.x + pu.width / 2, pu.y + pu.height / 2, pu.width / 2
      );
      puGradient.addColorStop(0, '#fff');
      puGradient.addColorStop(0.5, color);
      puGradient.addColorStop(1, color);
      ctx.fillStyle = puGradient;
      ctx.beginPath();
      ctx.arc(pu.x + pu.width / 2, pu.y + pu.height / 2, pu.width / 2, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.shadowBlur = 0;
      
      // Icon letter
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pu.type[0].toUpperCase(), pu.x + pu.width / 2, pu.y + pu.height / 2);
    }

    // Draw metallic paddle
    const paddle = this.state.paddle;
    
    // Paddle shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.roundRect(paddle.x + 2, paddle.y + 2, paddle.width, paddle.height, paddle.height / 2);
    ctx.fill();
    
    // Red end caps
    ctx.fillStyle = '#CC0000';
    ctx.beginPath();
    ctx.arc(paddle.x + paddle.height / 2, paddle.y + paddle.height / 2, paddle.height / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(paddle.x + paddle.width - paddle.height / 2, paddle.y + paddle.height / 2, paddle.height / 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Metallic body gradient
    const paddleGradient = ctx.createLinearGradient(paddle.x, paddle.y, paddle.x, paddle.y + paddle.height);
    paddleGradient.addColorStop(0, '#E8E8E8');
    paddleGradient.addColorStop(0.3, '#FFFFFF');
    paddleGradient.addColorStop(0.5, '#C8C8C8');
    paddleGradient.addColorStop(0.7, '#A0A0A0');
    paddleGradient.addColorStop(1, '#888888');
    ctx.fillStyle = paddleGradient;
    ctx.fillRect(paddle.x + paddle.height / 2, paddle.y, paddle.width - paddle.height, paddle.height);
    
    // Highlight line
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(paddle.x + paddle.height / 2, paddle.y + 2);
    ctx.lineTo(paddle.x + paddle.width - paddle.height / 2, paddle.y + 2);
    ctx.stroke();
    
    // Guns indicator
    if (this.state.hasGuns) {
      ctx.fillStyle = '#FFD700';
      ctx.shadowColor = '#FFD700';
      ctx.shadowBlur = 8;
      ctx.fillRect(paddle.x + 4, paddle.y - 10, 6, 10);
      ctx.fillRect(paddle.x + paddle.width - 10, paddle.y - 10, 6, 10);
      ctx.shadowBlur = 0;
    }

    // Draw bullets with glow
    ctx.fillStyle = '#FFD700';
    ctx.shadowColor = '#FFD700';
    ctx.shadowBlur = 5;
    for (const bullet of this.state.bullets) {
      ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    }
    ctx.shadowBlur = 0;

    // Draw chrome balls with trail
    for (const ball of this.state.balls) {
      if (ball.isInvisible && Math.random() > 0.3) continue;
      
      if (ball.isFireball) {
        // Fire effect
        ctx.shadowColor = '#FF4500';
        ctx.shadowBlur = 20;
        
        const fireGradient = ctx.createRadialGradient(ball.x, ball.y, 0, ball.x, ball.y, ball.radius * 1.5);
        fireGradient.addColorStop(0, '#FFFFFF');
        fireGradient.addColorStop(0.2, '#FFFF00');
        fireGradient.addColorStop(0.5, '#FF8800');
        fireGradient.addColorStop(0.8, '#FF4400');
        fireGradient.addColorStop(1, 'transparent');
        ctx.fillStyle = fireGradient;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      
      // Chrome ball
      const ballGradient = ctx.createRadialGradient(
        ball.x - ball.radius * 0.3, ball.y - ball.radius * 0.3, 0,
        ball.x, ball.y, ball.radius
      );
      ballGradient.addColorStop(0, '#FFFFFF');
      ballGradient.addColorStop(0.3, '#E0E0E0');
      ballGradient.addColorStop(0.7, '#A0A0A0');
      ballGradient.addColorStop(1, '#606060');
      ctx.fillStyle = ballGradient;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      ctx.fill();
      
      // Specular highlight
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.beginPath();
      ctx.arc(ball.x - ball.radius * 0.3, ball.y - ball.radius * 0.3, ball.radius * 0.3, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.shadowBlur = 0;
    }

    // Draw UI
    this.renderUI(ctx);
  }

  private renderUI(ctx: CanvasRenderingContext2D) {
    // Top bar background
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, 50);

    // Score
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(`Score: ${this.state.score}`, 10, 25);

    // Level
    ctx.textAlign = 'center';
    ctx.fillText(`Level ${this.state.level}`, CANVAS_WIDTH / 2, 25);

    // Lives
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ff6b6b';
    for (let i = 0; i < this.state.lives; i++) {
      ctx.beginPath();
      ctx.arc(CANVAS_WIDTH - 20 - i * 20, 25, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Combo indicator
    if (this.state.comboMultiplier > 1) {
      ctx.fillStyle = '#FFD700';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(`x${this.state.comboMultiplier} COMBO!`, CANVAS_WIDTH / 2, 45);
    }

    // Active power-ups indicator
    let puY = 70;
    for (const [type, time] of this.state.activePowerUps.entries()) {
      ctx.fillStyle = POWERUP_COLORS[type];
      ctx.globalAlpha = 0.8;
      ctx.fillRect(CANVAS_WIDTH - 30, puY, 25, 15);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#fff';
      ctx.font = '10px Arial';
      ctx.textAlign = 'right';
      ctx.fillText(`${Math.ceil(time)}s`, CANVAS_WIDTH - 35, puY + 11);
      puY += 20;
    }
  }

  // Public methods for input
  movePaddle(x: number) {
    const halfWidth = this.state.paddle.width / 2;
    this.state.paddle.x = Math.max(0, Math.min(CANVAS_WIDTH - this.state.paddle.width, x - halfWidth));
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
      x: paddle.x + 2,
      y: paddle.y - BULLET_HEIGHT,
      vy: -8,
      width: BULLET_WIDTH,
      height: BULLET_HEIGHT,
    });
    this.state.bullets.push({
      x: paddle.x + paddle.width - 6,
      y: paddle.y - BULLET_HEIGHT,
      vy: -8,
      width: BULLET_WIDTH,
      height: BULLET_HEIGHT,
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

  destroy() {
    cancelAnimationFrame(this.animationId);
  }

  getCanvasSize() {
    return { width: CANVAS_WIDTH, height: CANVAS_HEIGHT };
  }
}
