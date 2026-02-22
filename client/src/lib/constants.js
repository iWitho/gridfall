import { v4 as uuidv4 } from 'uuid';
import { UNIT_NAMES, SPELL_NAMES, PLAYER_IDS, createCard, createUnit } from './types.js';

export const BOARD_WIDTH = 7;
export const BOARD_HEIGHT = 7;

export const UNIT_STATS = {
  'Attacker': { name: 'Attacker', maxHp: 5, attack: 3, retaliation: '1', speed: 3, move: 0, range: 1, abilities: [], shield: 0 },
  'Defender': { name: 'Defender', maxHp: 6, attack: 1, retaliation: '+1', speed: 0, move: 1, range: 1, abilities: [], shield: 0 },
  'Ranged': { name: 'Ranged', maxHp: 4, attack: 3, retaliation: '0', speed: 0, move: 0, range: 4, abilities: ['Avoid retaliation if attacking from outside range'], shield: 0 },
  'Ninja': { name: 'Ninja', maxHp: 4, attack: 4, retaliation: '2', speed: 0, move: 2, range: 1, abilities: ['Invisible; no retaliation damage'], shield: 0 },
  'Wall': { name: 'Wall', maxHp: 7, attack: 0, retaliation: '1', speed: 0, move: 0, range: 1, abilities: ['Tall; blocks LOS', 'Cannot move, hold boosts, or be repositioned'], shield: 0 },
  'Catapult': { name: 'Catapult', maxHp: 5, attack: 2, retaliation: '0', speed: 0, move: 0, range: 3, abilities: ['Loft; ignores walls for LOS'], shield: 0 },
  'Standard Captain': { name: 'Standard Captain', maxHp: 15, attack: 0, retaliation: '0', speed: 0, move: 0, range: 1, abilities: ['Cannot move or forfeit attack'], shield: 0 },
  'Mobile Captain': { name: 'Mobile Captain', maxHp: 8, attack: 3, retaliation: '+0', speed: 0, move: 2, range: 1, abilities: ['May move during Deployment', 'May forfeit attack to move 1 tile'], shield: 0 },
  'Tower': { name: 'Tower', maxHp: 8, attack: 0, retaliation: '0', speed: 0, move: 0, range: 0, abilities: ['Unlocks flank deployment', 'No attack or retaliation'], shield: 0 },
  'Atlantean': { name: 'Atlantean', maxHp: 6, attack: 2, retaliation: '1', speed: 0, move: 1, range: 1, abilities: ['Spread: Hits 1x3 line in front'], shield: 0 },
  'Pope': { name: 'Pope', maxHp: 4, attack: 0, retaliation: '0', speed: 0, move: 1, range: 1, abilities: ['Crusaders: Starts with 2 Knights'], shield: 0 },
  'Knight': { name: 'Knight', maxHp: 6, attack: 3, retaliation: '+0', speed: 2, move: 1, range: 1, abilities: [], shield: 0 },
  'Bomber': { name: 'Bomber', maxHp: 4, attack: 0, retaliation: '0', speed: 0, move: 2, range: 1, abilities: ['Explode: 3 AOE damage after opponent attack turn'], shield: 0 },
  'Cavalry': { name: 'Cavalry', maxHp: 5, attack: 2, retaliation: '1', speed: 2, move: 2, range: 1, abilities: [], shield: 0 },
  'Sling': { name: 'Sling', maxHp: 4, attack: 1, retaliation: '0', speed: 0, move: 0, range: 3, abilities: ['Charging: Attack increases by 1 each turn; resets after attack'], shield: 0 }
};

export const MAX_CARD_COUNTS = {
  'Attacker': 6,
  'Defender': 5,
  'Ranged': 5,
  'Ninja': 3,
  'Catapult': 3,
  'Wall': 2,
  'Shield': 3,
  'Taunt': 3,
  'Instant Damage': 2,
  'Show Hand': 2,
  'Reposition': 2,
  'Tar': 2,
  'Attack Up': 2,
  'Atlantean': 4,
  'Bomber': 3,
  'Cavalry': 4,
  'Sling': 3
};

export const DEFAULT_DECK_COMPOSITION = [
  { name: 'Attacker', count: 6 },
  { name: 'Defender', count: 5 },
  { name: 'Ranged', count: 5 },
  { name: 'Ninja', count: 3 },
  { name: 'Catapult', count: 3 },
  { name: 'Wall', count: 2 },
  { name: 'Shield', count: 3 },
  { name: 'Taunt', count: 3 },
  { name: 'Instant Damage', count: 2 },
  { name: 'Show Hand', count: 2 },
  { name: 'Reposition', count: 2 },
  { name: 'Tar', count: 2 },
  { name: 'Attack Up', count: 2 }
];

export function createDefaultDeck() {
  const deck = [];
  DEFAULT_DECK_COMPOSITION.forEach(({ name, count }) => {
    for (let i = 0; i < count; i++) {
      deck.push(createCard(uuidv4(), name));
    }
  });
  return deck;
}

export function createUnitFromStats(name, owner, x, y, id) {
  const stats = UNIT_STATS[name];
  const isStatic = name === 'Wall' || name === 'Tower' || name === 'Standard Captain';

  return createUnit({
    ...stats,
    id: id || uuidv4(),
    owner,
    x,
    y,
    currentHp: stats.maxHp,
    isFacedown: false,
    isTaunted: false,
    canMove: !isStatic,
    canAttack: !isStatic,
    tarSkipMove: false,
    tarSkipAttack: false
  });
}

export const getInitialUnits = (p1Captain = 'Standard Captain', p2Captain = 'Standard Captain') => {
  const units = [
    createUnitFromStats('Tower', PLAYER_IDS.PLAYER1, 0, 0),
    createUnitFromStats('Tower', PLAYER_IDS.PLAYER1, 6, 0),
    createUnitFromStats('Tower', PLAYER_IDS.PLAYER2, 0, 6),
    createUnitFromStats('Tower', PLAYER_IDS.PLAYER2, 6, 6),
    createUnitFromStats('Wall', PLAYER_IDS.PLAYER1, 2, 1),
    createUnitFromStats('Wall', PLAYER_IDS.PLAYER1, 3, 1),
    createUnitFromStats('Wall', PLAYER_IDS.PLAYER1, 4, 1),
    createUnitFromStats('Wall', PLAYER_IDS.PLAYER2, 2, 5),
    createUnitFromStats('Wall', PLAYER_IDS.PLAYER2, 3, 5),
    createUnitFromStats('Wall', PLAYER_IDS.PLAYER2, 4, 5)
  ];

  units.push(createUnitFromStats(p1Captain, PLAYER_IDS.PLAYER1, 3, 0));
  units.push(createUnitFromStats(p2Captain, PLAYER_IDS.PLAYER2, 3, 6));

  if (p1Captain === 'Pope') {
    units.push(createUnitFromStats('Knight', PLAYER_IDS.PLAYER1, 2, 0));
    units.push(createUnitFromStats('Knight', PLAYER_IDS.PLAYER1, 4, 0));
  }
  if (p2Captain === 'Pope') {
    units.push(createUnitFromStats('Knight', PLAYER_IDS.PLAYER2, 2, 6));
    units.push(createUnitFromStats('Knight', PLAYER_IDS.PLAYER2, 4, 6));
  }

  return units;
};