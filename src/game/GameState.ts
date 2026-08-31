export enum GameState {
  Idle = 'Idle',
  Betting = 'Betting',
  Dealing = 'Dealing',
  PlayerTurn = 'PlayerTurn',
  DealerTurn = 'DealerTurn',
  RoundEnd = 'RoundEnd',
}

export enum RoundResult {
  None = 'None',
  PlayerBlackjack = 'PlayerBlackjack',
  DealerBlackjack = 'DealerBlackjack',
  PlayerWin = 'PlayerWin',
  DealerWin = 'DealerWin',
  Push = 'Push',
  PlayerBust = 'PlayerBust',
  DealerBust = 'DealerBust',
}