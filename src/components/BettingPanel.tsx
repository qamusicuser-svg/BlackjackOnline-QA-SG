import React, { useState } from 'react';

interface Props {
  balance: number;
  currentBet: number;
  onPlaceBet: (amount: number) => void;
  onStartRound: () => void;
  disabled: boolean;
}

const CHIP_VALUES = [5, 25, 50, 100, 500, 1000, 2000];

export const BettingPanel: React.FC<Props> = ({
  balance,
  currentBet,
  onPlaceBet,
  onStartRound,
  disabled,
}) => {
  const [selectedChip, setSelectedChip] = useState(25);

  const handlePlaceBet = () => {
    if (selectedChip <= balance) {
      onPlaceBet(selectedChip);
    }
  };

  return (
    <div className="betting-panel">
      <div className="chip-selector">
        {CHIP_VALUES.map((value) => (
          <button
            key={value}
            className={`chip ${selectedChip === value ? 'selected' : ''} chip-${value}`}
            onClick={() => setSelectedChip(value)}
            disabled={disabled}
          >
            {value}
          </button>
        ))}
      </div>
      <div className="bet-actions">
        <button
          className="btn-chip"
          onClick={handlePlaceBet}
          disabled={disabled || selectedChip > balance || currentBet > 0}
        >
          Place Bet
        </button>
        <button
          className="btn-primary"
          onClick={onStartRound}
          disabled={disabled || currentBet <= 0}
        >
          Deal
        </button>
      </div>
    </div>
  );
};