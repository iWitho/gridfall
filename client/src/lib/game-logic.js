import { BOARD_WIDTH, BOARD_HEIGHT, UNIT_STATS } from './constants.js';

export function getUnitAt(x, y, units) {
  return units.find(u => u.x === x && u.y === y) || null;
}

export function findReachableTiles(startPos, maxDist, units, tarredTiles = []) {
  if (maxDist <= 0) return [];
  
  const reachable = [];
  const queue = [{ x: startPos.x, y: startPos.y, dist: 0 }];
  const visited = new Set([`${startPos.x},${startPos.y}`]);

  while (queue.length > 0) {
    const { x, y, dist } = queue.shift();

    if (dist >= maxDist) continue;

    const neighbors = [
      { x: x + 1, y: y }, { x: x - 1, y: y },
      { x: x, y: y + 1 }, { x: x, y: y - 1 }
    ];

    for (const n of neighbors) {
      const key = `${n.x},${n.y}`;
      if (n.x >= 0 && n.x < BOARD_WIDTH && n.y >= 0 && n.y < BOARD_HEIGHT && !visited.has(key)) {
        visited.add(key);
        if (!getUnitAt(n.x, n.y, units)) {
          reachable.push({ x: n.x, y: n.y });
          // Units must stop on tar; don't explore further from this tile
          const isTarred = tarredTiles.some(t => t.x === n.x && t.y === n.y);
          if (!isTarred) {
            queue.push({ x: n.x, y: n.y, dist: dist + 1 });
          }
        }
      }
    }
  }
  return reachable;
}

export function getValidMoves(unit, units, tarredTiles = []) {
  if (unit.name === 'Wall' || unit.name === 'Tower' || unit.name === 'Standard Captain') return [];
  return findReachableTiles({x: unit.x, y: unit.y}, unit.move, units, tarredTiles);
}

export function isWithinAttackRange(attackerPos, range, targetPos, units) {
  const dx = Math.abs(attackerPos.x - targetPos.x);
  const dy = Math.abs(attackerPos.y - targetPos.y);
  const manhattan = dx + dy;

  if (manhattan <= range) return true;

  // Diagonal L-shaped attack rule for range 1 units
  if (range === 1 && dx === 1 && dy === 1) {
    const corner1 = getUnitAt(attackerPos.x, targetPos.y, units);
    const corner2 = getUnitAt(targetPos.x, attackerPos.y, units);
    // An L-shape requires at least one of the two transition tiles to be empty.
    if (!corner1 || !corner2) return true;
  }

  return false;
}

export function hasLineOfSight(start, end, allUnits, attacker) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;

  if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) return true;

  // All units with range (Ranged, Sling, Catapult) see over other units.
  // Catapults with 'Loft' also ignore Walls.
  const wallUnits = attacker.abilities.some(a => a.toLowerCase().includes('loft'))
    ? []
    : allUnits.filter(u => u.name === 'Wall');

  const xStep = Math.sign(dx);
  const yStep = Math.sign(dy);

  if (dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy)) {
    let cx = start.x + xStep;
    let cy = start.y + yStep;
    while (cx !== end.x || cy !== end.y) {
      if (wallUnits.some(w => w.x === cx && w.y === cy)) return false;
      cx += xStep;
      cy += yStep;
    }
  } else {
    let cx = start.x;
    let cy = start.y;
    while (Math.abs(cx - end.x) > 1 || Math.abs(cy - end.y) > 1) {
      const stepX = Math.abs(cx - end.x) > Math.abs(cy - end.y) ? xStep : 0;
      const stepY = stepX === 0 ? yStep : 0;
      cx += stepX;
      cy += stepY;
      if (wallUnits.some(w => w.x === cx && w.y === cy)) return false;
    }
  }
  return true;
}

export function getValidAttacks(unit, units, currentPlayerId, tarredTiles = []) {
  const attackPositions = new Set();
  const opponentId = currentPlayerId === 'player1' ? 'player2' : 'player1';
  const tauntingUnits = units.filter(u => u.owner === opponentId && u.isTaunted);
  const otherUnits = units.filter(u => u.owner === opponentId && !u.isTaunted);

  const virtualMoveSquares = [{x: unit.x, y: unit.y}];
  if (unit.speed > 0) {
    const speedMoves = findReachableTiles({x: unit.x, y: unit.y}, unit.speed, units, tarredTiles);
    virtualMoveSquares.push(...speedMoves);
  }
  
  let canHitTaunter = false;
  for (const vSquare of virtualMoveSquares) {
    for (const target of tauntingUnits) {
      if (isWithinAttackRange(vSquare, unit.range, {x: target.x, y: target.y}, units)) {
        if (hasLineOfSight(vSquare, {x: target.x, y: target.y}, units, unit)) {
          attackPositions.add(`${target.x},${target.y}`);
          canHitTaunter = true;
        }
      }
    }
  }

  if (!canHitTaunter) {
    for (const vSquare of virtualMoveSquares) {
      for (const target of otherUnits) {
        if (isWithinAttackRange(vSquare, unit.range, {x: target.x, y: target.y}, units)) {
          if (hasLineOfSight(vSquare, {x: target.x, y: target.y}, units, unit)) {
            attackPositions.add(`${target.x},${target.y}`);
          }
        }
      }
    }
  }

  return Array.from(attackPositions).map(pos => {
    const [x, y] = pos.split(',').map(Number);
    return { x, y };
  });
}

export function getValidDeployments(playerId, units) {
  const deployments = [];
  const deploymentRows = playerId === 'player1' ? [0, 1, 2] : [4, 5, 6];

  for (const y of deploymentRows) {
    for (let x = 0; x < BOARD_WIDTH; x++) {
      if (!getUnitAt(x, y, units)) {
        deployments.push({ x, y });
      }
    }
  }

  return deployments;
}

export function getRepositionDestinations(unit, units) {
  const destinations = [];
  const ownSideY = unit.owner === 'player1' ? [0, 1, 2] : [4, 5, 6];
  
  // Reposition can jump over units, using Manhattan distance
  for (let y of ownSideY) {
    for (let x = 0; x < BOARD_WIDTH; x++) {
      const dist = Math.abs(unit.x - x) + Math.abs(unit.y - y);
      if (dist > 0 && dist <= 2 && !getUnitAt(x, y, units)) {
        destinations.push({ x, y });
      }
    }
  }
  return destinations;
}

export function getValidSpellTargets(card, playerId, units) {
  const targets = [];
  const opponentId = playerId === 'player1' ? 'player2' : 'player1';

  const canBeBuffed = (u) => {
    const isCaptain = u.name.includes('Captain') || u.name === 'Pope';
    const isRestricted = isCaptain || u.name === 'Tower' || u.name === 'Wall';
    return !isRestricted;
  };

  switch (card.name) {
    case 'Shield':
      units.filter(u => 
        u.owner === playerId && 
        canBeBuffed(u) && 
        u.attack === UNIT_STATS[u.name].attack
      ).forEach(u => targets.push({x: u.x, y: u.y}));
      break;
    case 'Attack Up':
      units.filter(u => 
        u.owner === playerId && 
        canBeBuffed(u) && 
        u.shield === 0
      ).forEach(u => targets.push({x: u.x, y: u.y}));
      break;
    case 'Taunt':
      units.filter(u => u.owner === playerId).forEach(u => targets.push({x: u.x, y: u.y}));
      break;
    case 'Instant Damage':
      units.filter(u => u.owner === opponentId && !u.name.includes('Captain') && u.name !== 'Tower' && u.name !== 'Pope').forEach(u => targets.push({x: u.x, y: u.y}));
      break;
    case 'Reposition':
      units.filter(u => u.owner === playerId && u.name !== 'Wall').forEach(u => targets.push({x: u.x, y: u.y}));
      break;
    case 'Tar':
      const ownSideY = playerId === 'player1' ? [0, 1, 2] : [4, 5, 6];
      for (let y of ownSideY) {
        for (let x = 0; x < BOARD_WIDTH; x++) {
          if (!getUnitAt(x, y, units)) {
            targets.push({ x, y });
          }
        }
      }
      break;
  }
  return targets;
}