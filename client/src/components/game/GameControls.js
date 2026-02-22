import React from 'react';
import { GAME_PHASES } from '../../lib/types.js';

function GameControls({ gameState, onEndPhase, onNewGame }) {
  const canEndPhase = () => {
    // Add logic to determine if player can end current phase
    return !gameState.isTransitioning && !gameState.winner;
  };
  
  const getPhaseButtonText = () => {
    switch (gameState.currentPhase) {
      case GAME_PHASES.DEPLOYMENT:
        return 'End Deployment';
      case GAME_PHASES.ATTACK:
        return 'End Attack Phase';
      default:
        return 'Next Phase';
    }
  };
  
  return (
    <div className="game-controls">
      {!gameState.winner ? (
        <>
          <button 
            className="btn btn-primary"
            onClick={onEndPhase}
            disabled={!canEndPhase()}
          >
            {getPhaseButtonText()}
          </button>
          
          <button 
            className="btn btn-secondary"
            onClick={onNewGame}
          >
            New Game
          </button>
        </>
      ) : (
        <button 
          className="btn btn-primary"
          onClick={onNewGame}
        >
          Play Again
        </button>
      )}
      
      {gameState.isTransitioning && (
        <div className="transition-indicator">
          Processing...
        </div>
      )}
    </div>
  );
}

export default GameControls;