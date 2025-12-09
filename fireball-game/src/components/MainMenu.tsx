import React from 'react';
import { Difficulty } from '../game/types';
import { soundManager } from '../game/sounds';

interface MainMenuProps {
  onStartGame: (difficulty: Difficulty) => void;
  onShowSettings: () => void;
  onShowHighScores: () => void;
}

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
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-blue-900 to-gray-900 flex flex-col items-center justify-center p-4">
      {/* Title */}
      <div className="mb-12">
        <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-red-500 to-yellow-500 mb-2">
          FIREBALL
        </h1>
        <p className="text-gray-400 text-center">Brick Breaker Game</p>
      </div>

      {/* Difficulty Selection */}
      <div className="w-full max-w-xs space-y-4 mb-8">
        <h2 className="text-white text-lg font-semibold text-center mb-4">Select Difficulty</h2>
        
        <button
          onClick={() => handleDifficultySelect('easy')}
          className="w-full py-4 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold rounded-lg text-lg shadow-lg hover:from-green-600 hover:to-green-700 active:scale-95 transition-transform"
        >
          Easy
          <span className="block text-sm font-normal opacity-80">5 Levels - Slower Ball</span>
        </button>

        <button
          onClick={() => handleDifficultySelect('medium')}
          className="w-full py-4 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-bold rounded-lg text-lg shadow-lg hover:from-yellow-600 hover:to-orange-600 active:scale-95 transition-transform"
        >
          Medium
          <span className="block text-sm font-normal opacity-80">10 Levels - Balanced</span>
        </button>

        <button
          onClick={() => handleDifficultySelect('hard')}
          className="w-full py-4 bg-gradient-to-r from-red-500 to-red-600 text-white font-bold rounded-lg text-lg shadow-lg hover:from-red-600 hover:to-red-700 active:scale-95 transition-transform"
        >
          Hard
          <span className="block text-sm font-normal opacity-80">15 Levels - Fast Ball</span>
        </button>
      </div>

      {/* Other Options */}
      <div className="w-full max-w-xs space-y-3">
        <button
          onClick={() => {
            soundManager.playSelect();
            onShowHighScores();
          }}
          className="w-full py-3 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600 active:scale-95 transition-transform"
        >
          High Scores
        </button>

        <button
          onClick={() => {
            soundManager.playSelect();
            onShowSettings();
          }}
          className="w-full py-3 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600 active:scale-95 transition-transform"
        >
          Settings
        </button>
      </div>

      {/* Footer */}
      <div className="absolute bottom-4 text-gray-500 text-sm">
        Touch controls optimized for mobile
      </div>
    </div>
  );
};
