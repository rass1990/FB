import React, { useState, useEffect } from 'react';
import { HighScore, Difficulty } from '../game/types';
import { soundManager } from '../game/sounds';

interface HighScoresProps {
  onBack: () => void;
}

export const HighScores: React.FC<HighScoresProps> = ({ onBack }) => {
  const [scores, setScores] = useState<HighScore[]>([]);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | 'all'>('all');

  useEffect(() => {
    const stored = localStorage.getItem('highScores');
    if (stored) {
      setScores(JSON.parse(stored));
    }
  }, []);

  const filteredScores = scores
    .filter(s => selectedDifficulty === 'all' || s.difficulty === selectedDifficulty)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  const getDifficultyColor = (diff: Difficulty) => {
    switch (diff) {
      case 'easy': return 'text-green-400';
      case 'medium': return 'text-yellow-400';
      case 'hard': return 'text-red-400';
      default: return 'text-white';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-blue-900 to-gray-900 flex flex-col items-center p-4">
      {/* Header */}
      <div className="w-full max-w-md flex items-center mb-6 mt-4">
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
        <h1 className="text-2xl font-bold text-white ml-4">High Scores</h1>
      </div>

      {/* Filter */}
      <div className="w-full max-w-md flex gap-2 mb-4">
        {(['all', 'easy', 'medium', 'hard'] as const).map((diff) => (
          <button
            key={diff}
            onClick={() => {
              soundManager.playSelect();
              setSelectedDifficulty(diff);
            }}
            className={`flex-1 py-2 rounded-lg font-semibold capitalize transition-colors ${
              selectedDifficulty === diff
                ? 'bg-blue-500 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {diff}
          </button>
        ))}
      </div>

      {/* Scores List */}
      <div className="w-full max-w-md bg-gray-800 rounded-lg overflow-hidden">
        {filteredScores.length === 0 ? (
          <div className="p-8 text-center text-gray-400">
            No scores yet. Play a game!
          </div>
        ) : (
          <div className="divide-y divide-gray-700">
            {filteredScores.map((score, index) => (
              <div
                key={index}
                className="flex items-center p-4 hover:bg-gray-750"
              >
                <div className="w-8 text-center font-bold text-gray-400">
                  {index + 1}
                </div>
                <div className="flex-1 ml-4">
                  <div className="font-semibold text-white">{score.name}</div>
                  <div className="text-sm text-gray-400">
                    Level {score.level} - <span className={getDifficultyColor(score.difficulty)}>{score.difficulty}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-yellow-400">{score.score.toLocaleString()}</div>
                  <div className="text-xs text-gray-500">{score.date}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Clear Scores */}
      {scores.length > 0 && (
        <button
          onClick={() => {
            if (confirm('Clear all high scores?')) {
              localStorage.removeItem('highScores');
              setScores([]);
              soundManager.playSelect();
            }
          }}
          className="mt-6 text-red-400 hover:text-red-300 text-sm"
        >
          Clear All Scores
        </button>
      )}
    </div>
  );
};
