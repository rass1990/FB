import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HighScore, Difficulty } from '../game/types';
import { soundManager } from '../game/sounds';

interface HighScoresProps {
  onBack: () => void;
}

type FilterType = 'all' | Difficulty;

export const HighScores: React.FC<HighScoresProps> = ({ onBack }) => {
  const [scores, setScores] = useState<HighScore[]>([]);
  const [filter, setFilter] = useState<FilterType>('all');

  useEffect(() => {
    loadScores();
  }, []);

  const loadScores = async () => {
    try {
      const stored = await AsyncStorage.getItem('highScores');
      if (stored) {
        setScores(JSON.parse(stored));
      }
    } catch (e) {}
  };

  const filteredScores = scores
    .filter(s => filter === 'all' || s.difficulty === filter)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  const getDifficultyColor = (diff: Difficulty) => {
    switch (diff) {
      case 'easy': return '#27ae60';
      case 'medium': return '#f39c12';
      case 'hard': return '#e74c3c';
    }
  };

  const handleClearScores = () => {
    Alert.alert(
      'Clear Scores',
      'Are you sure you want to clear all high scores?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Clear', 
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem('highScores');
            setScores([]);
            soundManager.playSelect();
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => { soundManager.playSelect(); onBack(); }}
        >
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>High Scores</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.filterContainer}>
        {(['all', 'easy', 'medium', 'hard'] as FilterType[]).map((f) => (
          <TouchableOpacity
            key={f}
            style={[
              styles.filterButton,
              filter === f && styles.filterButtonActive
            ]}
            onPress={() => { soundManager.playSelect(); setFilter(f); }}
          >
            <Text style={[
              styles.filterText,
              filter === f && styles.filterTextActive
            ]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {filteredScores.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No scores yet. Play a game!</Text>
        </View>
      ) : (
        <FlatList
          data={filteredScores}
          keyExtractor={(_, i) => String(i)}
          contentContainerStyle={styles.listContent}
          renderItem={({ item, index }) => (
            <View style={styles.scoreRow}>
              <Text style={styles.rank}>{index + 1}</Text>
              <View style={styles.scoreInfo}>
                <Text style={styles.playerName}>{item.name}</Text>
                <Text style={styles.scoreDetails}>
                  Level {item.level} - 
                  <Text style={{ color: getDifficultyColor(item.difficulty) }}> {item.difficulty}</Text>
                </Text>
              </View>
              <View style={styles.scoreRight}>
                <Text style={styles.scoreValue}>{item.score.toLocaleString()}</Text>
                <Text style={styles.scoreDate}>{item.date}</Text>
              </View>
            </View>
          )}
        />
      )}

      {scores.length > 0 && (
        <TouchableOpacity style={styles.clearButton} onPress={handleClearScores}>
          <Text style={styles.clearText}>Clear All Scores</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingTop: 50,
    paddingBottom: 20,
  },
  backButton: {
    padding: 10,
    backgroundColor: '#333',
    borderRadius: 8,
  },
  backText: {
    color: '#fff',
    fontSize: 14,
  },
  title: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 15,
    marginBottom: 15,
    gap: 8,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    backgroundColor: '#333',
    borderRadius: 8,
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#4a90d9',
  },
  filterText: {
    color: '#888',
    fontSize: 12,
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#fff',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: '#666',
    fontSize: 16,
  },
  listContent: {
    paddingHorizontal: 15,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#252535',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
  },
  rank: {
    color: '#666',
    fontSize: 18,
    fontWeight: 'bold',
    width: 30,
  },
  scoreInfo: {
    flex: 1,
    marginLeft: 10,
  },
  playerName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  scoreDetails: {
    color: '#888',
    fontSize: 12,
    marginTop: 2,
  },
  scoreRight: {
    alignItems: 'flex-end',
  },
  scoreValue: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: 'bold',
  },
  scoreDate: {
    color: '#666',
    fontSize: 10,
    marginTop: 2,
  },
  clearButton: {
    alignItems: 'center',
    padding: 15,
    marginBottom: 30,
  },
  clearText: {
    color: '#e74c3c',
    fontSize: 14,
  },
});
