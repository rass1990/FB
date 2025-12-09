import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Switch, Dimensions } from 'react-native';
import Slider from '@react-native-community/slider';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { soundManager } from '../game/sounds';

interface SettingsProps {
  onBack: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const Settings: React.FC<SettingsProps> = ({ onBack }) => {
  const [soundVolume, setSoundVolume] = useState(50);
  const [hapticEnabled, setHapticEnabled] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const vol = await AsyncStorage.getItem('soundVolume');
      const haptic = await AsyncStorage.getItem('hapticEnabled');
      if (vol) setSoundVolume(Number(vol));
      if (haptic !== null) setHapticEnabled(haptic !== 'false');
    } catch (e) {}
  };

  const handleVolumeChange = async (value: number) => {
    setSoundVolume(value);
    soundManager.setSoundVolume(value / 100);
    try {
      await AsyncStorage.setItem('soundVolume', String(value));
    } catch (e) {}
  };

  const handleHapticToggle = async (value: boolean) => {
    setHapticEnabled(value);
    try {
      await AsyncStorage.setItem('hapticEnabled', String(value));
    } catch (e) {}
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
        <Text style={styles.title}>Settings</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>Sound Effects: {Math.round(soundVolume)}%</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={100}
            value={soundVolume}
            onValueChange={handleVolumeChange}
            minimumTrackTintColor="#4a90d9"
            maximumTrackTintColor="#333"
            thumbTintColor="#4a90d9"
          />
          <TouchableOpacity
            style={styles.testButton}
            onPress={() => soundManager.playBreak()}
          >
            <Text style={styles.testButtonText}>Test Sound</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>Haptic Feedback</Text>
          <Switch
            value={hapticEnabled}
            onValueChange={handleHapticToggle}
            trackColor={{ false: '#333', true: '#4a90d9' }}
            thumbColor={hapticEnabled ? '#fff' : '#888'}
          />
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>Controls</Text>
          <Text style={styles.infoText}>Drag finger to move paddle</Text>
          <Text style={styles.infoText}>Tap LAUNCH button to release ball</Text>
          <Text style={styles.infoText}>Tap LAUNCH when guns active to shoot</Text>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>Power-ups</Text>
          <View style={styles.powerUpGrid}>
            <View style={styles.powerUpItem}>
              <View style={[styles.powerUpIcon, { backgroundColor: '#FF4500' }]}>
                <Text style={styles.powerUpLetter}>F</Text>
              </View>
              <Text style={styles.powerUpName}>Fireball</Text>
            </View>
            <View style={styles.powerUpItem}>
              <View style={[styles.powerUpIcon, { backgroundColor: '#FFD700' }]}>
                <Text style={styles.powerUpLetter}>B</Text>
              </View>
              <Text style={styles.powerUpName}>Bullets</Text>
            </View>
            <View style={styles.powerUpItem}>
              <View style={[styles.powerUpIcon, { backgroundColor: '#00FF00' }]}>
                <Text style={styles.powerUpLetter}>G</Text>
              </View>
              <Text style={styles.powerUpName}>Grow</Text>
            </View>
            <View style={styles.powerUpItem}>
              <View style={[styles.powerUpIcon, { backgroundColor: '#FF69B4' }]}>
                <Text style={styles.powerUpLetter}>E</Text>
              </View>
              <Text style={styles.powerUpName}>Extra Life</Text>
            </View>
          </View>
        </View>
      </View>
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
  content: {
    flex: 1,
    paddingHorizontal: 20,
    gap: 25,
  },
  settingRow: {
    backgroundColor: '#252535',
    borderRadius: 12,
    padding: 20,
  },
  settingLabel: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 15,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  testButton: {
    marginTop: 10,
    alignSelf: 'flex-start',
  },
  testButtonText: {
    color: '#4a90d9',
    fontSize: 14,
  },
  infoSection: {
    backgroundColor: '#252535',
    borderRadius: 12,
    padding: 20,
  },
  infoTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  infoText: {
    color: '#888',
    fontSize: 14,
    marginVertical: 3,
  },
  powerUpGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
    marginTop: 10,
  },
  powerUpItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    width: '45%',
  },
  powerUpIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  powerUpLetter: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  powerUpName: {
    color: '#888',
    fontSize: 12,
  },
});
