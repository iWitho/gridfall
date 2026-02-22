import { useReducer } from 'react';
import { createInitialGameState, GAME_PHASES, GAME_MODES, PLAYER_IDS } from '../lib/types.js';
import { getInitialUnits, createDefaultDeck, UNIT_STATS, createUnitFromStats } from '../lib/constants.js';
import { 
  getUnitAt, 
  getValidMoves, 
  getValidAttacks, 
  getValidDeployments, 
  getValidSpellTargets,
  getRepositionDestinations
} from '../lib/game-logic.js';
import { v4 as uuidv4 } from 'uuid';

// Game state reducer
function gameReducer(state, action) {
  switch (action.type) {
    case 'START_GAME': {
      const { gameMode } = action.payload;
      const player1Deck = createDefaultDeck();
      const player2Deck = createDefaultDeck();
      
      // Shuffle decks
      const shuffleDeck = (deck) => {
        const shuffled = [...deck];
        for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
      };
      
      const shuffledP1 = shuffleDeck(player1Deck);
      const shuffledP2 = shuffleDeck(player2Deck);
      
      // Deal initial hands
      const p1Hand = shuffledP1.slice(0, 5);
      const p1Remaining = shuffledP1.slice(5);
      const p2Hand = shuffledP2.slice(0, 5);
      const p2Remaining = shuffledP2.slice(5);
      
      return {
        ...state,
        gameMode,
        currentPhase: GAME_PHASES.DEPLOYMENT,
        units: getInitialUnits(),
        players: {
          player1: {
            ...state.players.player1,
            name: 'Player 1',
            hand: p1Hand,
            deck: p1Remaining,
            deckBuilt: true
          },
          player2: {
            ...state.players.player2,
            name: gameMode === GAME_MODES.AI ? 'AI' : 'Player 2',
            hand: p2Hand,
            deck: p2Remaining,
            deckBuilt: true
          }
        },
        gameLog: [`Game started in ${gameMode} mode`],
        highlightedTiles: { move: [], attack: [], deploy: [], spell: [] }
      };
    }
    
    case 'SELECT_UNIT': {
      const { unitId } = action.payload;
      const unit = state.units.find(u => u.id === unitId);
      
      if (!unit || unit.owner !== state.currentPlayerId) {
        return state;
      }
      
      let highlightedTiles = { move: [], attack: [], deploy: [], spell: [] };
      
      if (state.currentPhase === GAME_PHASES.ATTACK) {
        if (unit.canMove && !unit.tarSkipMove) {
          highlightedTiles.move = getValidMoves(unit, state.units, state.tarredTiles);
        }
        if (unit.canAttack && !unit.tarSkipAttack) {
          highlightedTiles.attack = getValidAttacks(unit, state.units, state.currentPlayerId, state.tarredTiles);
        }
      }
      
      return {
        ...state,
        selectedUnitId: unitId,
        selectedCard: null,
        highlightedTiles
      };
    }
    
    case 'SELECT_CARD': {
      const { cardId } = action.payload;
      const player = state.players[state.currentPlayerId];
      const card = player.hand.find(c => c.id === cardId);
      
      if (!card) return state;
      
      let highlightedTiles = { move: [], attack: [], deploy: [], spell: [] };
      
      // Handle different card types
      if (card.name in UNIT_STATS) {
        // Unit card - show deployment zones
        if (state.currentPhase === GAME_PHASES.DEPLOYMENT) {
          highlightedTiles.deploy = getValidDeployments(state.currentPlayerId, state.units);
        }
      } else {
        // Spell card - show valid targets
        highlightedTiles.spell = getValidSpellTargets(card, state.currentPlayerId, state.units);
      }
      
      return {
        ...state,
        selectedCard: card,
        selectedUnitId: null,
        highlightedTiles
      };
    }
    
    case 'TILE_CLICK': {
      const { x, y } = action.payload;
      
      // Handle deployment
      if (state.selectedCard && state.currentPhase === GAME_PHASES.DEPLOYMENT) {
        const card = state.selectedCard;
        if (card.name in UNIT_STATS) {
          const validDeployments = getValidDeployments(state.currentPlayerId, state.units);
          const canDeploy = validDeployments.some(t => t.x === x && t.y === y);
          
          if (canDeploy) {
            const newUnit = createUnitFromStats(card.name, state.currentPlayerId, x, y);
            const player = state.players[state.currentPlayerId];
            
            return {
              ...state,
              units: [...state.units, newUnit],
              players: {
                ...state.players,
                [state.currentPlayerId]: {
                  ...player,
                  hand: player.hand.filter(c => c.id !== card.id),
                  graveyard: [...player.graveyard, card]
                }
              },
              selectedCard: null,
              highlightedTiles: { move: [], attack: [], deploy: [], spell: [] },
              gameLog: [...state.gameLog, `${state.currentPlayerId} deployed ${card.name} at (${x}, ${y})`]
            };
          }
        }
      }
      
      // Handle movement
      if (state.selectedUnitId && state.currentPhase === GAME_PHASES.ATTACK) {
        const unit = state.units.find(u => u.id === state.selectedUnitId);
        if (unit && unit.canMove) {
          const validMoves = getValidMoves(unit, state.units, state.tarredTiles);
          const canMove = validMoves.some(t => t.x === x && t.y === y);
          
          if (canMove) {
            const updatedUnits = state.units.map(u => 
              u.id === unit.id ? { ...u, x, y, canMove: false } : u
            );
            
            return {
              ...state,
              units: updatedUnits,
              selectedUnitId: null,
              highlightedTiles: { move: [], attack: [], deploy: [], spell: [] },
              gameLog: [...state.gameLog, `${unit.name} moved to (${x}, ${y})`]
            };
          }
        }
        
        // Handle attacks
        const targetUnit = getUnitAt(x, y, state.units);
        if (unit && targetUnit && unit.canAttack) {
          const validAttacks = getValidAttacks(unit, state.units, state.currentPlayerId, state.tarredTiles);
          const canAttack = validAttacks.some(t => t.x === x && t.y === y);
          
          if (canAttack && targetUnit.owner !== state.currentPlayerId) {
            // Simple attack logic - deal damage
            const damage = unit.attack;
            const newHp = Math.max(0, targetUnit.currentHp - damage);
            
            let updatedUnits = state.units.map(u => {
              if (u.id === targetUnit.id) {
                return { ...u, currentHp: newHp };
              }
              if (u.id === unit.id) {
                return { ...u, canAttack: false };
              }
              return u;
            });
            
            // Remove dead units
            const deadUnit = newHp <= 0 ? targetUnit : null;
            if (deadUnit) {
              updatedUnits = updatedUnits.filter(u => u.id !== deadUnit.id);
            }
            
            // Check win condition
            const remainingP1Units = updatedUnits.filter(u => u.owner === PLAYER_IDS.PLAYER1 && (u.name.includes('Captain') || u.name === 'Pope'));
            const remainingP2Units = updatedUnits.filter(u => u.owner === PLAYER_IDS.PLAYER2 && (u.name.includes('Captain') || u.name === 'Pope'));
            
            let winner = null;
            if (remainingP1Units.length === 0 && remainingP2Units.length === 0) {
              winner = 'draw';
            } else if (remainingP1Units.length === 0) {
              winner = PLAYER_IDS.PLAYER2;
            } else if (remainingP2Units.length === 0) {
              winner = PLAYER_IDS.PLAYER1;
            }
            
            const logEntry = deadUnit 
              ? `${unit.name} attacked and destroyed ${targetUnit.name}`
              : `${unit.name} attacked ${targetUnit.name} for ${damage} damage`;
            
            return {
              ...state,
              units: updatedUnits,
              selectedUnitId: null,
              highlightedTiles: { move: [], attack: [], deploy: [], spell: [] },
              winner,
              gameLog: [...state.gameLog, logEntry],
              currentPhase: winner ? GAME_PHASES.END : state.currentPhase
            };
          }
        }
      }
      
      return state;
    }
    
    case 'END_PHASE': {
      if (state.currentPhase === GAME_PHASES.DEPLOYMENT) {
        // Reset unit states for attack phase
        const resetUnits = state.units.map(u => ({
          ...u,
          canMove: u.name !== 'Wall' && u.name !== 'Tower' && u.name !== 'Standard Captain',
          canAttack: u.name !== 'Wall' && u.name !== 'Tower' && u.name !== 'Standard Captain' && u.attack > 0
        }));
        
        return {
          ...state,
          currentPhase: GAME_PHASES.ATTACK,
          units: resetUnits,
          selectedUnitId: null,
          selectedCard: null,
          highlightedTiles: { move: [], attack: [], deploy: [], spell: [] },
          gameLog: [...state.gameLog, `${state.currentPlayerId} ended deployment phase`]
        };
      } else if (state.currentPhase === GAME_PHASES.ATTACK) {
        // Switch to other player's turn
        const nextPlayerId = state.currentPlayerId === PLAYER_IDS.PLAYER1 ? PLAYER_IDS.PLAYER2 : PLAYER_IDS.PLAYER1;
        const nextTurn = nextPlayerId === PLAYER_IDS.PLAYER1 ? state.turn + 1 : state.turn;
        
        // Draw a card for the next player if they have cards in deck
        const nextPlayer = state.players[nextPlayerId];
        let updatedNextPlayer = nextPlayer;
        
        if (nextPlayer.deck.length > 0) {
          const drawnCard = nextPlayer.deck[0];
          updatedNextPlayer = {
            ...nextPlayer,
            hand: [...nextPlayer.hand, drawnCard],
            deck: nextPlayer.deck.slice(1)
          };
        }
        
        return {
          ...state,
          currentPlayerId: nextPlayerId,
          currentPhase: GAME_PHASES.DEPLOYMENT,
          turn: nextTurn,
          selectedUnitId: null,
          selectedCard: null,
          highlightedTiles: { move: [], attack: [], deploy: [], spell: [] },
          players: {
            ...state.players,
            [nextPlayerId]: updatedNextPlayer
          },
          gameLog: [...state.gameLog, `Turn ${nextTurn}: ${nextPlayerId}'s turn`]
        };
      }
      return state;
    }
    
    case 'NEW_GAME': {
      return createInitialGameState();
    }
    
    default:
      return state;
  }
}

export function useGameEngine() {
  const [gameState, dispatch] = useReducer(gameReducer, createInitialGameState());
  
  return {
    gameState,
    dispatch
  };
}