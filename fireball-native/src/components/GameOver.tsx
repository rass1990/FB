import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Difficulty, HighScore } from '../game/types';
import { soundManager } from '../game/sounds';

interface GameOverProps {
  score: number;
  level: number;
  difficulty: Difficulty;
  onRestart: () => void;
  onMainMenu: () => void;
}

export const GameOver: React.FC<GameOverProps> = ({
  score,
  level,
  difficulty,
  onRestart,
  onMainMenu,
}) => {
  const [playerName, setPlayerName] = useState('');
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    if (!playerName.trim()) return;

    const newScore: HighScore = {
      name: playerName.trim().toUpperCase().slice(0, 10),
      score,
      level,
      difficulty,
      date: new Date().toLocaleDateString(),
    };

    try {
      const stored = await AsyncStorage.getItem('highScores');
      const scores: HighScore[] = stored ? JSON.parse(stored) : [];
      scores.push(newScore);
      scores.sort((a, b) => b.score - a.score);
      const trimmed = scores.slice(0, 50);
      await AsyncStorage.setItem('highScores', JSON.stringify(trimmed));
      setSaved(true);
      soundManager.playSelect();
    } catch (e) {}
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Game Over</Text>
      
      <View style={styles.scoreCard}>
        <Text style={styles.scoreLabel}>Final Score</Text>
        <Text style={styles.scoreValue}>{score.toLocaleString()}</Text>
        <View style={styles.scoreDetails}>
          <Text style={styles.detailText}>Level Reached: {level}</Text>
          <Text style={styles.detailText}>Difficulty: {difficulty}</Text>
        </View>
      </View>

      {!saved ? (
        <View style={styles.saveSection}>
          <TextInput
            style={styles.input}
            placeholder="Enter your name"
            placeholderTextColor="#666"
            value={playerName}
            onChangeText={(text) => setPlayerName(text.toUpperCase())}
            maxLength={10}
            autoCapitalize="characters"
          />
          <TouchableOpacity
            style={[styles.saveButton, !playerName.trim() && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={!playerName.trim()}
          >
            <Text style={styles.buttonText}>Save Score</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <Text style={styles.savedText}>Score saved!</Text>
      )}

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => { soundManager.playSelect(); onRestart(); }}
        >
          <Text style={styles.buttonText}>Play Again</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => { soundManager.playSelect(); onMainMenu(); }}
        >
          <Text style={styles.buttonText}>Main Menu</Text>
        </TouchableOpacity>
      </View>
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
  title: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#e74c3c',
    marginBottom: 30,
  },
  scoreCard: {
    backgroundColor: '#252535',
    borderRadius: 16,
    padding: 25,
    width: '100%',
    maxWidth: 300,
    alignItems: 'center',
    marginBottom: 30,
  },
  scoreLabel: {
    color: '#888',
    fontSize: 14,
  },
  scoreValue: {
    color: '#FFD700',
    fontSize: 48,
    fontWeight: 'bold',
    marginVertical: 10,
  },
  scoreDetails: {
    marginTop: 10,
  },
  detailText: {
    color: '#888',
    fontSize: 14,
    textAlign: 'center',
  },
  saveSection: {
    width: '100%',
    maxWidth: 300,
    marginBottom: 30,
  },
  input: {
    backgroundColor: '#333',
    borderRadius: 8,
    padding: 15,
    color: '#fff',
    fontSize: 18,
    textAlign: 'center',
    fontWeight: 'bold',
    marginBottom: 15,
  },
  saveButton: {
    backgroundColor: '#27ae60',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  savedText: {
    color: '#27ae60',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 30,
  },
  buttonContainer: {
    width: '100%',
    maxWidth: 300,
    gap: 12,
  },
  primaryButton: {
    backgroundColor: '#4a90d9',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
  },
  secondaryButton: {
    backgroundColor: '#333',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
