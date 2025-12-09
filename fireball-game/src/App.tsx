import React, { useState, useCallback } from 'react';
import { MainMenu } from './components/MainMenu';
import { Game } from './components/Game';
import { Settings } from './components/Settings';
import { HighScores } from './components/HighScores';
import { GameOver } from './components/GameOver';
import { Difficulty } from './game/types';

type Screen = 'menu' | 'game' | 'settings' | 'highscores' | 'gameover';

interface GameResult {
  score: number;
  level: number;
}

function App() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [gameResult, setGameResult] = useState<GameResult>({ score: 0, level: 1 });
  const [gameKey, setGameKey] = useState(0);

  const handleStartGame = useCallback((diff: Difficulty) => {
    setDifficulty(diff);
    setGameKey(prev => prev + 1);
    setScreen('game');
  }, []);

  const handleGameOver = useCallback((score: number, level: number) => {
    setGameResult({ score, level });
    setScreen('gameover');
  }, []);

  const handleRestart = useCallback(() => {
    setGameKey(prev => prev + 1);
    setScreen('game');
  }, []);

  return (
    <div className="w-screen h-screen overflow-hidden bg-gray-900">
      {screen === 'menu' && (
        <MainMenu
          onStartGame={handleStartGame}
          onShowSettings={() => setScreen('settings')}
          onShowHighScores={() => setScreen('highscores')}
        />
      )}
      
      {screen === 'game' && (
        <Game
          key={gameKey}
          difficulty={difficulty}
          onExit={() => setScreen('menu')}
          onGameOver={handleGameOver}
        />
      )}
      
      {screen === 'settings' && (
        <Settings onBack={() => setScreen('menu')} />
      )}
      
      {screen === 'highscores' && (
        <HighScores onBack={() => setScreen('menu')} />
      )}
      
      {screen === 'gameover' && (
        <GameOver
          score={gameResult.score}
          level={gameResult.level}
          difficulty={difficulty}
          onRestart={handleRestart}
          onMainMenu={() => setScreen('menu')}
        />
      )}
    </div>
  );
}

export default App;
