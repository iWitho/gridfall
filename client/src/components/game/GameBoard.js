import React from 'react';
import { BOARD_WIDTH, BOARD_HEIGHT } from '../../lib/constants.js';
import { getUnitAt } from '../../lib/game-logic.js';

function GameBoard({ units, highlightedTiles, selectedUnitId, onTileClick, onUnitClick }) {
  const renderTile = (x, y) => {
    const unit = getUnitAt(x, y, units);
    const isSelected = unit && unit.id === selectedUnitId;
    
    let tileClass = 'board-tile';
    
    // Add highlight classes
    if (highlightedTiles.move?.some(t => t.x === x && t.y === y)) {
      tileClass += ' highlighted-move';
    }
    if (highlightedTiles.attack?.some(t => t.x === x && t.y === y)) {
      tileClass += ' highlighted-attack';
    }
    if (highlightedTiles.deploy?.some(t => t.x === x && t.y === y)) {
      tileClass += ' highlighted-deploy';
    }
    if (highlightedTiles.spell?.some(t => t.x === x && t.y === y)) {
      tileClass += ' highlighted-spell';
    }
    
    if (isSelected) {
      tileClass += ' selected';
    }
    
    return (
      <div
        key={`${x}-${y}`}
        className={tileClass}
        onClick={() => {
          if (unit) {
            onUnitClick(unit.id);
          } else {
            onTileClick(x, y);
          }
        }}
      >
        {unit && (
          <div className={`unit ${unit.owner} ${unit.isFacedown ? 'facedown' : ''}`}>
            <div className="unit-name">{unit.name.slice(0, 3)}</div>
            <div className="unit-hp">{unit.currentHp}/{unit.maxHp}</div>
            {unit.attack > 0 && (
              <div className="unit-attack">⚔{unit.attack}</div>
            )}
          </div>
        )}
      </div>
    );
  };
  
  const tiles = [];
  for (let y = 0; y < BOARD_HEIGHT; y++) {
    for (let x = 0; x < BOARD_WIDTH; x++) {
      tiles.push(renderTile(x, y));
    }
  }
  
  return (
    <div className="board-grid">
      {tiles}
    </div>
  );
}

export default GameBoard;