import React, { useRef, useEffect, useState, useCallback } from 'react';
import { BlackjackGame, GameCallbacks } from '../game/BlackjackGame';
import { GameState } from '../game/GameState';
import { Rules } from '../game/Rules';
import { Renderer } from '../rendering/Renderer';
import { SoundManager } from '../audio/SoundManager';
import { BettingPanel } from './BettingPanel';
import { Controls } from './Controls';
import { Statistics } from './Statistics';
import { BalanceDisplay } from './BalanceDisplay';
import './GameUI.css';

export const GameUI: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<BlackjackGame | null>(null);
  const rendererRef = useRef<Renderer | null>(null);
  const soundManagerRef = useRef<SoundManager | null>(null);

  const [gameState, setGameState] = useState<GameState>(GameState.Idle);
  const [balance, setBalance] = useState(1000);
  const [currentBet, setCurrentBet] = useState(0);
  const [resultMessage, setResultMessage] = useState('');
  const [resultType, setResultType] = useState<'win' | 'lose' | 'push'>('win');
  const [showResult, setShowResult] = useState(false);
  const [stats, setStats] = useState({
    gamesPlayed: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    blackjacks: 0,
    currentStreak: 0,
    highestStreak: 0,
  });

  useEffect(() => {
    if (!canvasRef.current) return;

    const soundManager = new SoundManager();
    soundManagerRef.current = soundManager;

    const renderer = new Renderer(canvasRef.current);
    rendererRef.current = renderer;
    renderer.startRenderLoop();

    const callbacks: GameCallbacks = {
      onStateChange: (state) => setGameState(state),
      onCardDealt: (target, card, index, handIndex) => {
        if (target === 'player') {
          renderer.addPlayerCard(card, index, handIndex ?? 0);
        } else {
          renderer.addDealerCard(card, index);
        }
      },
      onDealerReveal: () => renderer.revealDealerCard(),
      onRoundEnd: (result, message) => {
        setResultMessage(message);
        setResultType(result);
        setShowResult(true);
        if (result === 'win') {
          renderer.triggerWinEffect();
        }
        setStats(gameRef.current!.statistics);
      },
      onBalanceChange: (bal) => setBalance(bal),
      onBetChange: (bet) => setCurrentBet(bet),
      onSound: (sound) => soundManager.play(sound),
      onSplit: (h0, h1) => renderer.handleSplit(h0, h1),
      onHandChange: () => {},
    };

    const game = new BlackjackGame(callbacks);
    gameRef.current = game;
    renderer.setGame(game);

    return () => {
      renderer.destroy();
    };
  }, []);

  const handlePlaceBet = useCallback((amount: number) => {
    gameRef.current?.placeBet(amount);
  }, []);

  const handleStartRound = useCallback(() => {
    if (gameRef.current) {
      rendererRef.current?.clearTable();
      setShowResult(false);
      gameRef.current.startRound();
    }
  }, []);

  const handleHit = useCallback(() => {
    gameRef.current?.hit();
  }, []);

  const handleStand = useCallback(() => {
    gameRef.current?.stand();
  }, []);

  const handleDoubleDown = useCallback(() => {
    gameRef.current?.doubleDown();
  }, []);

  const handleSplit = useCallback(() => {
    gameRef.current?.split();
  }, []);

  const handleRestart = useCallback(() => {
    gameRef.current?.restart();
    rendererRef.current?.clearTable();
    setShowResult(false);
  }, []);

  const handleResetStats = useCallback(() => {
    gameRef.current?.resetGame();
    rendererRef.current?.clearTable();
    setShowResult(false);
    setStats({
      gamesPlayed: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      blackjacks: 0,
      currentStreak: 0,
      highestStreak: 0,
    });
  }, []);

  const game = gameRef.current;
  const canDoubleDown =
    gameState === GameState.PlayerTurn &&
    game?.playerHand.length === 2 &&
    (game?.balance || 0) >= (game?.currentBet || 0);

  const canSplit =
    gameState === GameState.PlayerTurn &&
    game?.playerNumberOfHands === 1 &&
    game?.playerHand.length === 2 &&
    Rules.canSplit(game.playerHand) &&
    (game?.balance || 0) >= (game?.currentBet || 0);

  return (
    <div className="game-ui">
      <div className="game-header">
        <h1>♠ Blackjack ♥</h1>
        <BalanceDisplay balance={balance} currentBet={currentBet} />
      </div>

      <div className="canvas-container">
        <canvas ref={canvasRef} />
        {showResult && (
          <div className={`result-overlay ${resultType}`}>
            <div className="result-message">{resultMessage}</div>
          </div>
        )}
      </div>

      <div className="game-controls">
        {(gameState === GameState.Idle || gameState === GameState.Betting) && (
          <BettingPanel
            balance={balance}
            currentBet={currentBet}
            onPlaceBet={handlePlaceBet}
            onStartRound={handleStartRound}
            disabled={false}
          />
        )}

        {gameState === GameState.PlayerTurn && (
          <Controls
            onHit={handleHit}
            onStand={handleStand}
            onDoubleDown={handleDoubleDown}
            onSplit={handleSplit}
            canDoubleDown={!!canDoubleDown}
            canSplit={!!canSplit}
          />
        )}

        {gameState === GameState.RoundEnd && (
          <div className="round-end-controls">
            <button className="btn-primary" onClick={handleRestart}>
              Play Again
            </button>
            <button className="btn-secondary" onClick={handleResetStats}>
              Reset Game
            </button>
          </div>
        )}
      </div>

      <Statistics stats={stats} />
    </div>
  );
};