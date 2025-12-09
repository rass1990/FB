import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Difficulty } from '../game/types';
import { soundManager } from '../game/sounds';

interface MainMenuProps {
  onStartGame: (difficulty: Difficulty) => void;
  onShowSettings: () => void;
  onShowHighScores: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const MainMenu: React.FC<MainMenuProps> = ({ 
  onStartGame, 
  onShowSettings,
  onShowHighScores 
}) => {
  const handleDifficultySelect = (difficulty: Difficulty) => {
    soundManager.playSelect();
    onStartGame(difficulty);
  };

  return (
    <View style={styles.container}>
      <View style={styles.titleContainer}>
        <Text style={styles.title}>FIREBALL</Text>
        <Text style={styles.subtitle}>Brick Breaker Game</Text>
      </View>

      <View style={styles.buttonContainer}>
        <Text style={styles.sectionTitle}>Select Difficulty</Text>
        
        <TouchableOpacity
          style={[styles.difficultyButton, { backgroundColor: '#27ae60' }]}
          onPress={() => handleDifficultySelect('easy')}
        >
          <Text style={styles.buttonText}>Easy</Text>
          <Text style={styles.buttonSubtext}>5 Levels - Slower Ball</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.difficultyButton, { backgroundColor: '#f39c12' }]}
          onPress={() => handleDifficultySelect('medium')}
        >
          <Text style={styles.buttonText}>Medium</Text>
          <Text style={styles.buttonSubtext}>10 Levels - Balanced</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.difficultyButton, { backgroundColor: '#e74c3c' }]}
          onPress={() => handleDifficultySelect('hard')}
        >
          <Text style={styles.buttonText}>Hard</Text>
          <Text style={styles.buttonSubtext}>15 Levels - Fast Ball</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.optionsContainer}>
        <TouchableOpacity
          style={styles.optionButton}
          onPress={() => { soundManager.playSelect(); onShowHighScores(); }}
        >
          <Text style={styles.optionText}>High Scores</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionButton}
          onPress={() => { soundManager.playSelect(); onShowSettings(); }}
        >
          <Text style={styles.optionText}>Settings</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.footer}>Touch controls optimized for mobile</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 50,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FF4500',
    textShadowColor: '#FF6B00',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#888',
    marginTop: 5,
  },
  buttonContainer: {
    width: Math.min(SCREEN_WIDTH - 40, 300),
    gap: 15,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 10,
  },
  difficultyButton: {
    paddingVertical: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  buttonSubtext: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    marginTop: 4,
  },
  optionsContainer: {
    width: Math.min(SCREEN_WIDTH - 40, 300),
    marginTop: 30,
    gap: 10,
  },
  optionButton: {
    paddingVertical: 15,
    backgroundColor: '#333',
    borderRadius: 8,
    alignItems: 'center',
  },
  optionText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    color: '#555',
    fontSize: 12,
  },
});
