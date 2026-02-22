import React from 'react';
import { isUnitName, isSpellName } from '../../lib/types.js';

function PlayerPanel({ player, isActive, onCardSelect, selectedCard }) {
  const handleCardClick = (card) => {
    onCardSelect(card.id);
  };
  
  return (
    <div className="player-panel">
      <div className={`player-info ${isActive ? 'active' : ''}`}>
        <h3>{player.name || player.id}</h3>
        <div>Captain: {player.selectedCaptain || 'Standard Captain'}</div>
        <div>Cards in hand: {player.hand.length}</div>
        <div>Cards in deck: {player.deck.length}</div>
      </div>
      
      {isActive && (
        <div className="hand">
          <h4>Hand:</h4>
          <div className="cards">
            {player.hand.map((card) => (
              <div
                key={card.id}
                className={`card ${selectedCard?.id === card.id ? 'selected' : ''} ${
                  isUnitName(card.name) ? 'unit-card' : 'spell-card'
                }`}
                onClick={() => handleCardClick(card)}
              >
                {card.name}
                {isUnitName(card.name) && <div className="card-type">Unit</div>}
                {isSpellName(card.name) && <div className="card-type">Spell</div>}
              </div>
            ))}
          </div>
        </div>
      )}
      
      <div className="graveyard">
        <h4>Graveyard ({player.graveyard.length})</h4>
        <div className="graveyard-preview">
          {player.graveyard.slice(-3).map((card, index) => (
            <div key={`${card.id}-${index}`} className="graveyard-card">
              {card.name}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default PlayerPanel;