import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameEngine } from '../game/engine';
import { GameState, Difficulty } from '../game/types';
import { soundManager } from '../game/sounds';

interface GameProps {
  difficulty: Difficulty;
  onExit: () => void;
  onGameOver: (score: number, level: number) => void;
}

export const Game: React.FC<GameProps> = ({ difficulty, onExit, onGameOver }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [showPauseMenu, setShowPauseMenu] = useState(false);
  const touchStartRef = useRef<{ x: number; time: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const engine = new GameEngine(difficulty, setGameState);
    engine.setContext(ctx);
    engineRef.current = engine;
    engine.start();

    return () => {
      engine.destroy();
    };
  }, [difficulty]);

  // Handle game over
  useEffect(() => {
    if (gameState?.isGameOver) {
      onGameOver(gameState.score, gameState.level);
    }
  }, [gameState?.isGameOver, gameState?.score, gameState?.level, onGameOver]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    const touch = e.touches[0];
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const x = (touch.clientX - rect.left) * scaleX;

    touchStartRef.current = { x, time: Date.now() };
    engineRef.current?.movePaddle(x);
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    const touch = e.touches[0];
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const x = (touch.clientX - rect.left) * scaleX;

    engineRef.current?.movePaddle(x);
  }, []);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    if (touchStartRef.current) {
      const dt = Date.now() - touchStartRef.current.time;
      if (dt < 200) {
        // Tap - launch ball or shoot
        engineRef.current?.launchBall();
        engineRef.current?.shoot();
      }
    }
    touchStartRef.current = null;
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const x = (e.clientX - rect.left) * scaleX;

    engineRef.current?.movePaddle(x);
  }, []);

  const handleClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (engineRef.current) {
      engineRef.current.launchBall();
      engineRef.current.shoot();
    }
  }, []);

  const handleLaunch = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.launchBall();
      engineRef.current.shoot();
    }
  }, []);

  const handlePause = useCallback(() => {
    engineRef.current?.togglePause();
    setShowPauseMenu(prev => !prev);
    soundManager.playSelect();
  }, []);

  const handleResume = useCallback(() => {
    engineRef.current?.togglePause();
    setShowPauseMenu(false);
    soundManager.playSelect();
  }, []);

  const handleNextLevel = useCallback(() => {
    engineRef.current?.nextLevel();
    soundManager.playSelect();
  }, []);

  const size = engineRef.current?.getCanvasSize() ?? { width: 360, height: 640 };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center bg-gray-900">
      {/* Game Canvas */}
      <div className="relative" style={{ maxWidth: '100%', maxHeight: '100%' }}>
        <canvas
          ref={canvasRef}
          width={size.width}
          height={size.height}
          className="border-2 border-blue-500 rounded-lg touch-none"
          style={{ 
            maxWidth: '100vw', 
            maxHeight: 'calc(100vh - 60px)',
            width: 'auto',
            height: 'auto'
          }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onMouseMove={handleMouseMove}
          onClick={handleClick}
        />

        {/* Pause Button */}
        <button
          onClick={handlePause}
          className="absolute top-14 left-2 w-10 h-10 bg-gray-800 bg-opacity-70 rounded-full flex items-center justify-center"
        >
          <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
            <rect x="6" y="4" width="4" height="16" />
            <rect x="14" y="4" width="4" height="16" />
          </svg>
        </button>

        {/* Level Complete Overlay */}
        {gameState?.isLevelComplete && (
          <div className="absolute inset-0 bg-black bg-opacity-80 flex flex-col items-center justify-center">
            <h2 className="text-3xl font-bold text-green-400 mb-4">Level Complete!</h2>
            <p className="text-xl text-white mb-2">Score: {gameState.score}</p>
            <p className="text-lg text-gray-300 mb-6">Level {gameState.level} cleared</p>
            <button
              onClick={handleNextLevel}
              className="px-8 py-3 bg-green-500 text-white font-bold rounded-lg text-lg hover:bg-green-600 active:bg-green-700"
            >
              Next Level
            </button>
          </div>
        )}

        {/* Pause Menu Overlay */}
        {showPauseMenu && (
          <div className="absolute inset-0 bg-black bg-opacity-80 flex flex-col items-center justify-center">
            <h2 className="text-3xl font-bold text-white mb-8">Paused</h2>
            <button
              onClick={handleResume}
              className="w-48 py-3 bg-blue-500 text-white font-bold rounded-lg text-lg mb-4 hover:bg-blue-600"
            >
              Resume
            </button>
            <button
              onClick={() => {
                soundManager.playSelect();
                onExit();
              }}
              className="w-48 py-3 bg-red-500 text-white font-bold rounded-lg text-lg hover:bg-red-600"
            >
              Exit to Menu
            </button>
          </div>
        )}
      </div>

      {/* Launch Button */}
      <button
        onClick={handleLaunch}
        onTouchStart={(e) => {
          e.preventDefault();
          handleLaunch();
        }}
        className="mt-4 px-10 py-4 bg-orange-500 text-white font-bold rounded-lg text-xl hover:bg-orange-600 active:bg-orange-700 active:scale-95 transition-transform shadow-lg shadow-orange-500/50"
      >
        🚀 LAUNCH BALL
      </button>

      {/* Touch instruction */}
      <div className="mt-2 text-gray-400 text-sm text-center">
        Drag to move paddle | Tap canvas or button to launch
      </div>
    </div>
  );
};
