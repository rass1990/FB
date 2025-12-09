import React, { useState } from 'react';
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

  const handleSave = () => {
    if (!playerName.trim()) return;

    const newScore: HighScore = {
      name: playerName.trim().toUpperCase().slice(0, 10),
      score,
      level,
      difficulty,
      date: new Date().toLocaleDateString(),
    };

    const stored = localStorage.getItem('highScores');
    const scores: HighScore[] = stored ? JSON.parse(stored) : [];
    scores.push(newScore);
    scores.sort((a, b) => b.score - a.score);
    
    // Keep top 50 scores
    const trimmed = scores.slice(0, 50);
    localStorage.setItem('highScores', JSON.stringify(trimmed));
    
    setSaved(true);
    soundManager.playSelect();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-red-900 to-gray-900 flex flex-col items-center justify-center p-4">
      <h1 className="text-4xl font-bold text-red-500 mb-4">Game Over</h1>
      
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-xs mb-6">
        <div className="text-center mb-4">
          <p className="text-gray-400">Final Score</p>
          <p className="text-4xl font-bold text-yellow-400">{score.toLocaleString()}</p>
        </div>
        <div className="flex justify-between text-gray-300">
          <span>Level Reached:</span>
          <span className="font-semibold">{level}</span>
        </div>
        <div className="flex justify-between text-gray-300">
          <span>Difficulty:</span>
          <span className="font-semibold capitalize">{difficulty}</span>
        </div>
      </div>

      {/* Save Score */}
      {!saved ? (
        <div className="w-full max-w-xs mb-6">
          <input
            type="text"
            placeholder="Enter your name"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value.toUpperCase())}
            maxLength={10}
            className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg mb-3 text-center font-semibold uppercase"
          />
          <button
            onClick={handleSave}
            disabled={!playerName.trim()}
            className="w-full py-3 bg-green-500 text-white font-bold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-green-600"
          >
            Save Score
          </button>
        </div>
      ) : (
        <div className="mb-6 text-green-400 font-semibold">
          Score saved!
        </div>
      )}

      {/* Actions */}
      <div className="w-full max-w-xs space-y-3">
        <button
          onClick={() => {
            soundManager.playSelect();
            onRestart();
          }}
          className="w-full py-3 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600"
        >
          Play Again
        </button>
        <button
          onClick={() => {
            soundManager.playSelect();
            onMainMenu();
          }}
          className="w-full py-3 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600"
        >
          Main Menu
        </button>
      </div>
    </div>
  );
};
