import React, { useState, useEffect } from 'react';
import { soundManager } from '../game/sounds';

interface SettingsProps {
  onBack: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ onBack }) => {
  const [musicVolume, setMusicVolume] = useState(() => {
    return Number(localStorage.getItem('musicVolume') ?? 50);
  });
  const [soundVolume, setSoundVolume] = useState(() => {
    return Number(localStorage.getItem('soundVolume') ?? 50);
  });
  const [hapticEnabled, setHapticEnabled] = useState(() => {
    return localStorage.getItem('hapticEnabled') !== 'false';
  });

  useEffect(() => {
    localStorage.setItem('musicVolume', String(musicVolume));
    soundManager.setMusicVolume(musicVolume / 100);
  }, [musicVolume]);

  useEffect(() => {
    localStorage.setItem('soundVolume', String(soundVolume));
    soundManager.setSoundVolume(soundVolume / 100);
  }, [soundVolume]);

  useEffect(() => {
    localStorage.setItem('hapticEnabled', String(hapticEnabled));
  }, [hapticEnabled]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-blue-900 to-gray-900 flex flex-col items-center p-4">
      {/* Header */}
      <div className="w-full max-w-md flex items-center mb-8 mt-4">
        <button
          onClick={() => {
            soundManager.playSelect();
            onBack();
          }}
          className="p-2 bg-gray-700 rounded-lg"
        >
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-2xl font-bold text-white ml-4">Settings</h1>
      </div>

      {/* Settings Content */}
      <div className="w-full max-w-md space-y-6">
        {/* Music Volume */}
        <div className="bg-gray-800 rounded-lg p-4">
          <label className="text-white font-semibold mb-2 block">
            Music Volume: {musicVolume}%
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={musicVolume}
            onChange={(e) => setMusicVolume(Number(e.target.value))}
            className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>

        {/* Sound Effects Volume */}
        <div className="bg-gray-800 rounded-lg p-4">
          <label className="text-white font-semibold mb-2 block">
            Sound Effects: {soundVolume}%
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={soundVolume}
            onChange={(e) => setSoundVolume(Number(e.target.value))}
            className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
          <button
            onClick={() => soundManager.playBreak()}
            className="mt-2 text-sm text-blue-400 hover:text-blue-300"
          >
            Test Sound
          </button>
        </div>

        {/* Haptic Feedback */}
        <div className="bg-gray-800 rounded-lg p-4 flex items-center justify-between">
          <span className="text-white font-semibold">Haptic Feedback</span>
          <button
            onClick={() => {
              setHapticEnabled(!hapticEnabled);
              if (!hapticEnabled && 'vibrate' in navigator) {
                navigator.vibrate(50);
              }
            }}
            className={`w-14 h-8 rounded-full p-1 transition-colors ${
              hapticEnabled ? 'bg-blue-500' : 'bg-gray-600'
            }`}
          >
            <div
              className={`w-6 h-6 bg-white rounded-full transition-transform ${
                hapticEnabled ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Controls Info */}
        <div className="bg-gray-800 rounded-lg p-4">
          <h3 className="text-white font-semibold mb-3">Controls</h3>
          <div className="space-y-2 text-gray-300 text-sm">
            <p>Drag finger/mouse to move paddle</p>
            <p>Tap screen to launch ball</p>
            <p>Tap to shoot when guns active</p>
          </div>
        </div>

        {/* Power-ups Info */}
        <div className="bg-gray-800 rounded-lg p-4">
          <h3 className="text-white font-semibold mb-3">Power-ups</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center text-white text-xs font-bold">F</span>
              <span className="text-gray-300">Fireball</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center text-white text-xs font-bold">B</span>
              <span className="text-gray-300">Bullets</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white text-xs font-bold">G</span>
              <span className="text-gray-300">Grow</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold">S</span>
              <span className="text-gray-300">Shrink</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 bg-pink-500 rounded-full flex items-center justify-center text-white text-xs font-bold">E</span>
              <span className="text-gray-300">Extra Life</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 bg-orange-400 rounded-full flex items-center justify-center text-white text-xs font-bold">S</span>
              <span className="text-gray-300">Sticky</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
