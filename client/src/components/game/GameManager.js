import React, { useState, useEffect } from 'react';
import GameBoard from './GameBoard.js';
import PlayerPanel from './PlayerPanel.js';
import GameControls from './GameControls.js';
import GameLog from './GameLog.js';
import { useGameEngine } from '../../hooks/useGameEngine.js';
import { GAME_PHASES, GAME_MODES, PLAYER_IDS } from '../../lib/types.js';

function GameManager() {
  const { gameState, dispatch } = useGameEngine();
  const [showWinnerDialog, setShowWinnerDialog] = useState(false);

  useEffect(() => {
    if (gameState.winner) {
      setShowWinnerDialog(true);
    }
  }, [gameState.winner]);

  const handleTileClick = (x, y) => {
    // Handle board tile clicks
    dispatch({ type: 'TILE_CLICK', payload: { x, y } });
  };

  const handleUnitClick = (unitId) => {
    // Handle unit selection
    dispatch({ type: 'SELECT_UNIT', payload: { unitId } });
  };

  const handleCardSelect = (cardId) => {
    // Handle card selection from hand
    dispatch({ type: 'SELECT_CARD', payload: { cardId } });
  };

  const handleEndPhase = () => {
    dispatch({ type: 'END_PHASE' });
  };

  const handleNewGame = () => {
    dispatch({ type: 'NEW_GAME' });
    setShowWinnerDialog(false);
  };

  if (gameState.currentPhase === GAME_PHASES.PREGAME) {
    return (
      <div className="game-container">
        <div className="pregame-setup">
          <h1>Tactics Grid</h1>
          <p>Welcome to Tactics Grid! This is the React version.</p>
          <div className="game-mode-selection">
            <button 
              className="btn btn-primary"
              onClick={() => dispatch({ type: 'START_GAME', payload: { gameMode: GAME_MODES.LOCAL } })}
            >
              Start Local Game
            </button>
            <button 
              className="btn btn-secondary"
              onClick={() => dispatch({ type: 'START_GAME', payload: { gameMode: GAME_MODES.AI } })}
            >
              Play vs AI
            </button>
            <button 
              className="btn btn-secondary"
              disabled
              title="Coming Soon"
            >
              Online Multiplayer
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="game-container">
      <div className="game-board">
        <GameBoard 
          units={gameState.units}
          highlightedTiles={gameState.highlightedTiles}
          selectedUnitId={gameState.selectedUnitId}
          onTileClick={handleTileClick}
          onUnitClick={handleUnitClick}
        />
      </div>
      
      <div className="game-sidebar">
        <PlayerPanel 
          player={gameState.players.player1}
          isActive={gameState.currentPlayerId === PLAYER_IDS.PLAYER1}
          onCardSelect={handleCardSelect}
          selectedCard={gameState.selectedCard}
        />
        
        <PlayerPanel 
          player={gameState.players.player2}
          isActive={gameState.currentPlayerId === PLAYER_IDS.PLAYER2}
          onCardSelect={handleCardSelect}
          selectedCard={gameState.selectedCard}
        />
        
        <div className="phase-indicator">
          Phase: {gameState.currentPhase} | Turn: {gameState.turn}
          <br />
          Current Player: {gameState.currentPlayerId}
        </div>
        
        <GameControls 
          gameState={gameState}
          onEndPhase={handleEndPhase}
          onNewGame={handleNewGame}
        />
        
        <GameLog log={gameState.gameLog} />
      </div>
      
      {showWinnerDialog && (
        <div className="winner-announcement">
          <div>
            <h2>Game Over!</h2>
            <p>
              {gameState.winner === 'draw' 
                ? "It's a draw!" 
                : `Player ${gameState.winner.slice(-1)} wins!`
              }
            </p>
            <button 
              className="btn btn-primary"
              onClick={handleNewGame}
            >
              New Game
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default GameManager;