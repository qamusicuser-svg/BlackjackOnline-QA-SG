import React from 'react';
import { PlayerStats } from '../game/Player';

interface Props {
  stats: PlayerStats;
}

export const Statistics: React.FC<Props> = ({ stats }) => {
  const winRate = stats.gamesPlayed > 0 ? ((stats.wins / stats.gamesPlayed) * 100).toFixed(1) : '0.0';

  return (
    <div className="statistics">
      <h3>Statistics</h3>
      <div className="stats-grid">
        <div className="stat-item">
          <span className="stat-label">Games</span>
          <span className="stat-value">{stats.gamesPlayed}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Wins</span>
          <span className="stat-value win">{stats.wins}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Losses</span>
          <span className="stat-value lose">{stats.losses}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Draws</span>
          <span className="stat-value">{stats.draws}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Blackjacks</span>
          <span className="stat-value">{stats.blackjacks}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Win Rate</span>
          <span className="stat-value">{winRate}%</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Streak</span>
          <span className="stat-value">{stats.currentStreak}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Best Streak</span>
          <span className="stat-value">{stats.highestStreak}</span>
        </div>
      </div>
    </div>
  );
};