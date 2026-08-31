import React from 'react';

interface Props {
  balance: number;
  currentBet: number;
}

export const BalanceDisplay: React.FC<Props> = ({ balance, currentBet }) => {
  return (
    <div className="balance-display">
      <div className="balance-item">
        <span className="balance-label">Balance</span>
        <span className="balance-value">${balance.toLocaleString()}</span>
      </div>
      <div className="balance-item">
        <span className="balance-label">Bet</span>
        <span className="balance-value bet">${currentBet.toLocaleString()}</span>
      </div>
    </div>
  );
};