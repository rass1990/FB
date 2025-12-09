import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  View, Text, StyleSheet, Dimensions, TouchableOpacity, 
  PanResponder, Animated 
} from 'react-native';
import { GLView } from 'expo-gl';
import { GameEngine } from '../game/engine';
import { GameState, Difficulty, BRICK_TYPES, POWERUP_COLORS } from '../game/types';
import { soundManager } from '../game/sounds';

interface GameScreenProps {
  difficulty: Difficulty;
  onExit: () => void;
  onGameOver: (score: number, level: number) => void;
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const GAME_WIDTH = Math.min(SCREEN_WIDTH, 400);
const GAME_HEIGHT = SCREEN_HEIGHT * 0.75;

export const GameScreen: React.FC<GameScreenProps> = ({ difficulty, onExit, onGameOver }) => {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [showPauseMenu, setShowPauseMenu] = useState(false);
  const engineRef = useRef<GameEngine | null>(null);
  const glRef = useRef<WebGLRenderingContext | null>(null);
  const animationRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  useEffect(() => {
    const engine = new GameEngine(difficulty, GAME_WIDTH, GAME_HEIGHT, setGameState);
    engineRef.current = engine;
    soundManager.preloadSounds();
    engine.start();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [difficulty]);

  useEffect(() => {
    if (gameState?.isGameOver) {
      onGameOver(gameState.score, gameState.level);
    }
  }, [gameState?.isGameOver]);

  const gameLoop = useCallback(() => {
    const now = performance.now();
    const dt = Math.min((now - lastTimeRef.current) / 16.67, 2);
    lastTimeRef.current = now;

    if (engineRef.current) {
      engineRef.current.update(dt);
    }

    animationRef.current = requestAnimationFrame(gameLoop);
  }, []);

  useEffect(() => {
    lastTimeRef.current = performance.now();
    gameLoop();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [gameLoop]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const x = evt.nativeEvent.locationX;
        engineRef.current?.movePaddle(x);
      },
      onPanResponderMove: (evt) => {
        const x = evt.nativeEvent.locationX;
        engineRef.current?.movePaddle(x);
      },
      onPanResponderRelease: () => {
        // On release, do nothing special
      },
    })
  ).current;

  const handleLaunch = () => {
    engineRef.current?.launchBall();
    engineRef.current?.shoot();
    soundManager.playSelect();
  };

  const handlePause = () => {
    engineRef.current?.togglePause();
    setShowPauseMenu(prev => !prev);
    soundManager.playSelect();
  };

  const handleResume = () => {
    engineRef.current?.togglePause();
    setShowPauseMenu(false);
    soundManager.playSelect();
  };

  const handleNextLevel = () => {
    engineRef.current?.nextLevel();
    soundManager.playSelect();
  };

  if (!gameState) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.scoreText}>Score: {gameState.score}</Text>
        <Text style={styles.levelText}>Level {gameState.level}</Text>
        <View style={styles.livesContainer}>
          {Array.from({ length: gameState.lives }).map((_, i) => (
            <View key={i} style={styles.life} />
          ))}
        </View>
      </View>

      {/* Game Canvas */}
      <View 
        style={[styles.gameCanvas, { width: GAME_WIDTH, height: GAME_HEIGHT }]}
        {...panResponder.panHandlers}
      >
        {/* Render Bricks */}
        {gameState.bricks.map((brick, i) => (
          <View
            key={i}
            style={[
              styles.brick,
              {
                left: brick.x,
                top: brick.y,
                width: brick.width,
                height: brick.height,
                backgroundColor: BRICK_TYPES[brick.type]?.color || '#fff',
                opacity: brick.hits / brick.maxHits,
              }
            ]}
          />
        ))}

        {/* Render PowerUps */}
        {gameState.powerUps.map((pu, i) => (
          <View
            key={`pu-${i}`}
            style={[
              styles.powerUp,
              {
                left: pu.x,
                top: pu.y,
                backgroundColor: POWERUP_COLORS[pu.type],
              }
            ]}
          >
            <Text style={styles.powerUpText}>{pu.type[0].toUpperCase()}</Text>
          </View>
        ))}

        {/* Render Bullets */}
        {gameState.bullets.map((bullet, i) => (
          <View
            key={`bullet-${i}`}
            style={[
              styles.bullet,
              {
                left: bullet.x,
                top: bullet.y,
                width: bullet.width,
                height: bullet.height,
              }
            ]}
          />
        ))}

        {/* Render Balls */}
        {gameState.balls.map((ball, i) => (
          <View
            key={`ball-${i}`}
            style={[
              styles.ball,
              {
                left: ball.x - ball.radius,
                top: ball.y - ball.radius,
                width: ball.radius * 2,
                height: ball.radius * 2,
                borderRadius: ball.radius,
                backgroundColor: ball.isFireball ? '#FF4500' : '#fff',
                opacity: ball.isInvisible ? 0.3 : 1,
              }
            ]}
          />
        ))}

        {/* Render Paddle */}
        <View
          style={[
            styles.paddle,
            {
              left: gameState.paddle.x,
              top: gameState.paddle.y,
              width: gameState.paddle.width,
              height: gameState.paddle.height,
            }
          ]}
        >
          {gameState.hasGuns && (
            <>
              <View style={[styles.gun, { left: 2 }]} />
              <View style={[styles.gun, { right: 2 }]} />
            </>
          )}
        </View>

        {/* Render Particles */}
        {gameState.particles.map((p, i) => (
          <View
            key={`particle-${i}`}
            style={[
              styles.particle,
              {
                left: p.x - p.size / 2,
                top: p.y - p.size / 2,
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
                opacity: p.life / p.maxLife,
              }
            ]}
          />
        ))}

        {/* Combo Indicator */}
        {gameState.comboMultiplier > 1 && (
          <Text style={styles.comboText}>x{gameState.comboMultiplier} COMBO!</Text>
        )}
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity style={styles.pauseButton} onPress={handlePause}>
          <Text style={styles.buttonText}>PAUSE</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.launchButton} onPress={handleLaunch}>
          <Text style={styles.buttonText}>LAUNCH</Text>
        </TouchableOpacity>
      </View>

      {/* Level Complete Overlay */}
      {gameState.isLevelComplete && (
        <View style={styles.overlay}>
          <Text style={styles.overlayTitle}>Level Complete!</Text>
          <Text style={styles.overlayScore}>Score: {gameState.score}</Text>
          <TouchableOpacity style={styles.overlayButton} onPress={handleNextLevel}>
            <Text style={styles.buttonText}>Next Level</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Pause Menu Overlay */}
      {showPauseMenu && (
        <View style={styles.overlay}>
          <Text style={styles.overlayTitle}>Paused</Text>
          <TouchableOpacity style={styles.overlayButton} onPress={handleResume}>
            <Text style={styles.buttonText}>Resume</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.overlayButton, { backgroundColor: '#e74c3c' }]} 
            onPress={() => { soundManager.playSelect(); onExit(); }}
          >
            <Text style={styles.buttonText}>Exit to Menu</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    fontSize: 20,
    marginTop: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: GAME_WIDTH,
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  scoreText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  levelText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  livesContainer: {
    flexDirection: 'row',
    gap: 5,
  },
  life: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#ff6b6b',
  },
  gameCanvas: {
    backgroundColor: '#0f0f1a',
    borderWidth: 2,
    borderColor: '#4a90d9',
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  brick: {
    position: 'absolute',
    borderRadius: 2,
  },
  powerUp: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  powerUpText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  bullet: {
    position: 'absolute',
    backgroundColor: '#FFD700',
  },
  ball: {
    position: 'absolute',
  },
  paddle: {
    position: 'absolute',
    backgroundColor: '#4a90d9',
    borderRadius: 6,
  },
  gun: {
    position: 'absolute',
    top: -8,
    width: 4,
    height: 8,
    backgroundColor: '#FFD700',
  },
  particle: {
    position: 'absolute',
  },
  comboText: {
    position: 'absolute',
    top: 5,
    left: 0,
    right: 0,
    textAlign: 'center',
    color: '#FFD700',
    fontSize: 14,
    fontWeight: 'bold',
  },
  controls: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 20,
  },
  pauseButton: {
    paddingHorizontal: 30,
    paddingVertical: 15,
    backgroundColor: '#555',
    borderRadius: 8,
  },
  launchButton: {
    paddingHorizontal: 40,
    paddingVertical: 15,
    backgroundColor: '#FF4500',
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlayTitle: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  overlayScore: {
    color: '#FFD700',
    fontSize: 24,
    marginBottom: 30,
  },
  overlayButton: {
    paddingHorizontal: 40,
    paddingVertical: 15,
    backgroundColor: '#4a90d9',
    borderRadius: 8,
    marginVertical: 10,
  },
});
