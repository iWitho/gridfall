// Game Types and Constants
export const UNIT_NAMES = [
  'Attacker',
  'Defender', 
  'Ranged',
  'Ninja',
  'Wall',
  'Catapult',
  'Standard Captain',
  'Mobile Captain',
  'Tower',
  'Atlantean',
  'Pope',
  'Knight',
  'Bomber',
  'Cavalry',
  'Sling'
];

export const SPELL_NAMES = [
  'Shield',
  'Taunt', 
  'Instant Damage',
  'Show Hand',
  'Reposition',
  'Tar',
  'Attack Up'
];

export const GAME_PHASES = {
  PREGAME: 'Pregame',
  DEPLOYMENT: 'Deployment', 
  ATTACK: 'Attack',
  END: 'End',
  LOBBY: 'Lobby'
};

export const GAME_MODES = {
  AI: 'ai',
  LOCAL: 'local',
  ONLINE: 'online'
};

export const PLAYER_IDS = {
  PLAYER1: 'player1',
  PLAYER2: 'player2'
};

// Helper functions for type checking
export const isUnitName = (name) => UNIT_NAMES.includes(name);
export const isSpellName = (name) => SPELL_NAMES.includes(name);
export const isValidPlayerId = (id) => Object.values(PLAYER_IDS).includes(id);

// Factory functions for creating game objects
export const createCard = (id, name) => ({
  id,
  name
});

export const createUnit = ({
  id,
  name,
  owner,
  x,
  y,
  currentHp,
  maxHp,
  attack,
  retaliation = '',
  speed = 1,
  move = 1,
  range = 1,
  abilities = [],
  shield = 0,
  isTaunted = false,
  canMove = true,
  canAttack = true,
  isFacedown = false,
  tarSkipMove = false,
  tarSkipAttack = false
}) => ({
  id,
  name,
  owner,
  x,
  y,
  currentHp,
  maxHp,
  attack,
  retaliation,
  speed,
  move,
  range,
  abilities,
  shield,
  isTaunted,
  canMove,
  canAttack,
  isFacedown,
  tarSkipMove,
  tarSkipAttack
});

export const createPlayer = ({
  id,
  name = '',
  hand = [],
  deck = [],
  graveyard = [],
  selectedCaptain = null,
  deckBuilt = false,
  userId = null
}) => ({
  id,
  name,
  hand,
  deck,
  graveyard,
  selectedCaptain,
  deckBuilt,
  userId
});

export const createTile = (x, y, unit = null) => ({
  x,
  y,
  unit
});

export const createHighlightedTiles = () => ({
  move: [],
  attack: [],
  deploy: [],
  spell: []
});

export const createInitialGameState = () => ({
  units: [],
  tarredTiles: [],
  players: {
    player1: createPlayer({ id: PLAYER_IDS.PLAYER1 }),
    player2: createPlayer({ id: PLAYER_IDS.PLAYER2 })
  },
  currentPlayerId: PLAYER_IDS.PLAYER1,
  currentPhase: GAME_PHASES.PREGAME,
  gameMode: GAME_MODES.LOCAL,
  turn: 1,
  selectedUnitId: null,
  selectedCard: null,
  highlightedTiles: createHighlightedTiles(),
  winner: null,
  lastActionDescription: null,
  gameLog: [],
  isTransitioning: false,
  onlineSessionId: null,
  roomCode: null
});