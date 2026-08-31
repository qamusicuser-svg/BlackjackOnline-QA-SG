import React from 'react';

interface Props {
  onHit: () => void;
  onStand: () => void;
  onDoubleDown: () => void;
  onSplit: () => void;
  canDoubleDown: boolean;
  canSplit: boolean;
}

export const Controls: React.FC<Props> = ({
  onHit,
  onStand,
  onDoubleDown,
  onSplit,
  canDoubleDown,
  canSplit,
}) => {
  return (
    <div className="controls">
      <button className="btn-action hit" onClick={onHit}>
        Hit
      </button>
      <button className="btn-action stand" onClick={onStand}>
        Stand
      </button>
      {canDoubleDown && (
        <button className="btn-action double" onClick={onDoubleDown}>
          Double Down
        </button>
      )}
      {canSplit && (
        <button className="btn-action split" onClick={onSplit}>
          Split
        </button>
      )}
    </div>
  );
};