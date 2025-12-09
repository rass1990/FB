import React, { useState, useCallback, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { MainMenu } from './src/components/MainMenu';
import { GameScreen } from './src/components/GameScreen';
import { Settings } from './src/components/Settings';
import { HighScores } from './src/components/HighScores';
import { GameOver } from './src/components/GameOver';
import { Difficulty } from './src/game/types';
import { soundManager } from './src/game/sounds';

type Screen = 'menu' | 'game' | 'settings' | 'highscores' | 'gameover';

interface GameResult {
  score: number;
  level: number;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [gameResult, setGameResult] = useState<GameResult>({ score: 0, level: 1 });
  const [gameKey, setGameKey] = useState(0);

  useEffect(() => {
    soundManager.preloadSounds();
    return () => {
      soundManager.cleanup();
    };
  }, []);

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
    <View style={styles.container}>
      <StatusBar style="light" hidden />
      
      {screen === 'menu' && (
        <MainMenu
          onStartGame={handleStartGame}
          onShowSettings={() => setScreen('settings')}
          onShowHighScores={() => setScreen('highscores')}
        />
      )}
      
      {screen === 'game' && (
        <GameScreen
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
});
