// Combat engine: turns, energy, Block, Smolder, Weak/Vulnerable, powers,
// relic hooks and enemy intents. Pure state mutation — render.js draws the
// result and main.js routes clicks here. Floating text goes to run.fx.
import { CARDS, cardValues, cardCost, cardName } from './cards.js';
import { ENEMIES, encounterFor, spawnEnemy, nextMove } from './enemies.js';

export function startCombat(run, nodeType, row) {
  const rng = run.rng;
  const ids = encounterFor(rng, nodeType, row);
  const c = {
    nodeType, row, turn: 0,
    enemies: ids.map((id) => spawnEnemy(rng, id, row)),
    drawPile: rng.shuffle([...run.deck]),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 0, maxEnergy: 3, block: 0, str: 0, weak: 0, vuln: 0,
    powers: {}, // binding / index / inferno amounts
    attacksThisTurn: 0, busy: false, over: false,
  };
  run.combat = c;
  if (run.relics.includes('iron_bookmark')) c.block += 6;
  if (run.relics.includes('brass_key')) c.str += 1;
  run.stats.fights++;
  beginPlayerTurn(run, true);
  run.log = nodeType === 'boss'
    ? 'The Burning Index opens to your page.'
    : `${c.enemies.map((e) => e.name).join(' and ')} block the stairs.`;
  return c;
}

export function beginPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn++;
  c.energy = c.maxEnergy
    + (first && run.relics.includes('wax_candle') ? 1 : 0);
  c.attacksThisTurn = 0;
  if (!first) c.block = 0; // Block fades; turn 1 keeps relic Block
  if (c.powers.binding) c.block += c.powers.binding;
  // Player Weak/Vulnerable tick down at the start of the player's turn.
  if (!first) { c.weak = Math.max(0, c.weak - 1); c.vuln = Math.max(0, c.vuln - 1); }
  const drawCount = 5 + (c.powers.index || 0)
    + (first && run.relics.includes('paper_crane') ? 1 : 0);
  drawCards(run, drawCount);
}

export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discardPile.length) return;
      c.drawPile = run.rng.shuffle(c.discardPile);
      c.discardPile = [];
    }
    c.hand.push(c.drawPile.pop());
  }
}

function fx(run, target, text, cls) {
  run.fx.push({ target, text, cls, id: Math.random().toString(36).slice(2) });
}

// Damage to an enemy, through Block, with Vulnerable and relic hooks.
export function damageEnemy(run, enemy, base, opts = {}) {
  const c = run.combat;
  let dmg = base + (opts.fromCard ? c.str : 0);
  if (opts.fromCard && c.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const through = dmg - blocked;
  enemy.hp -= through;
  enemy.flash = Date.now();
  fx(run, enemy.uid, through > 0 ? `-${through}` : 'Blocked', through > 0 ? 'dmg' : 'blockfx');
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    run.stats.kills++;
    fx(run, enemy.uid, 'Banished!', 'kill');
  }
  checkBossEnrage(run, enemy);
  return through;
}

function checkBossEnrage(run, enemy) {
  if (enemy.id === 'burning_index' && !enemy.enraged && enemy.hp > 0 && enemy.hp <= enemy.maxHp / 2) {
    enemy.enraged = true;
    enemy.str += 3;
    run.log = 'The Index tears out its own pages — it hits harder now!';
    fx(run, enemy.uid, 'ENRAGED +3 STR', 'kill');
  }
}

export function damagePlayer(run, base, attacker) {
  const c = run.combat;
  let dmg = base + (attacker ? attacker.str : 0);
  if (attacker && attacker.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked;
  const through = dmg - blocked;
  run.hp -= through;
  fx(run, 'player', through > 0 ? `-${through}` : 'Blocked', through > 0 ? 'pdmg' : 'blockfx');
  if (through > 0 && attacker && run.relics.includes('soot_charm') && !attacker.dead) {
    damageEnemy(run, attacker, 2);
  }
  return through;
}

function applySmolder(run, enemy, amount) {
  const bonus = run.relics.includes('ash_pouch') ? 1 : 0;
  enemy.smolder += amount + bonus;
  fx(run, enemy.uid, `Smolder +${amount + bonus}`, 'smolder');
}

export function canPlay(run, card) {
  const c = run.combat;
  return c && !c.over && !c.busy && cardCost(card) <= c.energy;
}

// Play a card from hand. `target` is an enemy object for targeted cards.
export function playCard(run, card, target) {
  const c = run.combat;
  const def = CARDS[card.id];
  const v = cardValues(card);
  const fxDef = def.fx;
  const val = (key) => (typeof fxDef[key] === 'string' ? v[fxDef[key]] : fxDef[key]);
  c.energy -= cardCost(card);
  c.hand = c.hand.filter((h) => h.uid !== card.uid);
  run.stats.cardsPlayed++;
  const living = () => c.enemies.filter((e) => !e.dead);

  if (def.type === 'attack') {
    c.attacksThisTurn++;
    const lens = run.relics.includes('ember_lens') && c.attacksThisTurn === 1 ? 3 : 0;
    let dmg = (val('dmg') || 0) + lens;
    if (fxDef.goldBonus) dmg += Math.min(6, Math.floor(run.gold / 15));
    if (fxDef.exhaustBonus) dmg += val('exhaustBonus') * c.exhaustPile.length;
    const hits = val('hits') || 1;
    const targets = def.target === 'all' ? living() : [target];
    for (const t of targets) {
      let total = dmg;
      if (fxDef.smolderBonus && t.smolder > 0) total += val('smolderBonus');
      for (let h = 0; h < hits; h++) if (!t.dead) damageEnemy(run, t, total, { fromCard: true });
    }
  }
  if (fxDef.block) { c.block += val('block'); fx(run, 'player', `Block +${val('block')}`, 'blockfx'); }
  if (fxDef.blockPerDiscard) {
    const gain = Math.min(val('blockPerDiscard'), c.discardPile.length);
    c.block += gain; fx(run, 'player', `Block +${gain}`, 'blockfx');
  }
  if (fxDef.smolder && target && !target.dead) applySmolder(run, target, val('smolder'));
  if (fxDef.smolderAll) for (const e of living()) applySmolder(run, e, val('smolderAll'));
  if (fxDef.weak && target) { target.weak += val('weak'); fx(run, target.uid, `Weak +${val('weak')}`, 'debuff'); }
  if (fxDef.vuln && target) { target.vuln += val('vuln'); fx(run, target.uid, `Vulnerable +${val('vuln')}`, 'debuff'); }
  if (fxDef.weakAll) for (const e of living()) { e.weak += val('weakAll'); fx(run, e.uid, 'Weak', 'debuff'); }
  if (fxDef.energy) { c.energy += val('energy'); fx(run, 'player', `Energy +${val('energy')}`, 'energy'); }
  if (fxDef.power) applyPower(run, card);
  if (fxDef.upgradeHand) {
    const candidates = c.hand.filter((h) => !h.upgraded);
    if (candidates.length) {
      const pick = run.rng.pick(candidates);
      pick.upgraded = true; pick.tempUpgraded = true;
      run.log = `Second Draft: ${cardName(pick)} is upgraded for this combat.`;
    }
  }
  if (fxDef.draw) drawCards(run, val('draw'));
  if (fxDef.exhaustRandom && c.hand.length) {
    const i = run.rng.int(0, c.hand.length - 1);
    const [gone] = c.hand.splice(i, 1);
    c.exhaustPile.push(gone);
    run.log = `Redaction crosses out ${cardName(gone)}.`;
  }
  if (def.type === 'power' || fxDef.exhaustSelf) c.exhaustPile.push(card);
  else c.discardPile.push(card);

  run.log = run.log && run.log.startsWith('Second') || run.log?.startsWith('Redaction')
    ? run.log : `You play ${cardName(card)}.`;
  return checkCombatEnd(run);
}

function applyPower(run, card) {
  const c = run.combat;
  const v = cardValues(card);
  if (card.id === 'binding') c.powers.binding = (c.powers.binding || 0) + v.block;
  if (card.id === 'index_power') c.powers.index = (c.powers.index || 0) + v.draw;
  if (card.id === 'inferno_index') c.powers.inferno = 1;
  if (card.id === 'furnace_heart') { c.str += v.str; fx(run, 'player', `Strength +${v.str}`, 'energy'); }
}

export function usePotion(run, potionId, target) {
  const c = run.combat;
  if (potionId === 'fire_flask' && target) damageEnemy(run, target, 12);
  if (potionId === 'ward_tonic') { c.block += 12; fx(run, 'player', 'Block +12', 'blockfx'); }
  if (potionId === 'vigor_draught') { c.energy += 2; fx(run, 'player', 'Energy +2', 'energy'); }
  if (potionId === 'mending_ink') { run.hp = Math.min(run.maxHp, run.hp + 15); fx(run, 'player', 'Heal +15', 'heal'); }
  return checkCombatEnd(run);
}

// End the player's turn: discard hand, enemies act on their intents,
// Smolder burns, then a fresh hand. Returns 'won' | 'lost' | null.
// Enemy actions are queued so main.js can animate them one by one.
export function enemyTurnQueue(run) {
  const c = run.combat;
  c.discardPile.push(...c.hand);
  c.hand = [];
  const queue = [];
  for (const enemy of c.enemies) {
    if (enemy.dead) continue;
    queue.push({ type: 'smolder', enemy });
    queue.push({ type: 'move', enemy, move: nextMove(enemy) });
  }
  return queue;
}

export function resolveEnemyStep(run, step) {
  const c = run.combat;
  const { enemy } = step;
  if (enemy.dead) return checkCombatEnd(run);
  if (step.type === 'smolder') {
    if (enemy.smolder > 0) {
      const ticks = c.powers.inferno ? 2 : 1;
      for (let i = 0; i < ticks && !enemy.dead; i++) {
        const burn = enemy.smolder;
        enemy.hp -= burn;
        enemy.flash = Date.now();
        fx(run, enemy.uid, `🔥 -${burn}`, 'smolder');
        if (enemy.hp <= 0 && !enemy.dead) { enemy.dead = true; run.stats.kills++; fx(run, enemy.uid, 'Burned away!', 'kill'); }
        checkBossEnrage(run, enemy);
      }
      enemy.smolder = Math.max(0, enemy.smolder - 1);
    }
    return checkCombatEnd(run);
  }
  const move = step.move;
  enemy.moveIndex++;
  enemy.weak = Math.max(0, enemy.weak - 1);
  enemy.vuln = Math.max(0, enemy.vuln - 1);
  if (move.kind === 'attack') {
    const hits = move.hits || 1;
    for (let h = 0; h < hits; h++) damagePlayer(run, move.dmg, enemy);
    if (move.vuln) { c.vuln += move.vuln; fx(run, 'player', 'Vulnerable', 'debuff'); }
    run.log = `${enemy.name}: ${move.label}.`;
  } else if (move.kind === 'block') {
    enemy.block += move.amount;
    fx(run, enemy.uid, `Block +${move.amount}`, 'blockfx');
    run.log = `${enemy.name}: ${move.label}.`;
  } else if (move.kind === 'buff') {
    enemy.str += move.str;
    fx(run, enemy.uid, `Strength +${move.str}`, 'energy');
    run.log = `${enemy.name}: ${move.label}.`;
  } else if (move.kind === 'debuff') {
    if (move.weak) { c.weak += move.weak; fx(run, 'player', 'Weak', 'debuff'); }
    if (move.vuln) { c.vuln += move.vuln; fx(run, 'player', 'Vulnerable', 'debuff'); }
    run.log = `${enemy.name}: ${move.label}.`;
  } else if (move.kind === 'summon') {
    if (c.enemies.filter((e) => !e.dead).length < 4) {
      const minion = spawnEnemy(run.rng, move.id, c.row);
      c.enemies.push(minion);
      run.log = `${enemy.name}: ${move.label} — a ${minion.name} appears!`;
    } else {
      enemy.block += 8;
      run.log = `${enemy.name} tries to summon, but the landing is full.`;
    }
  }
  return checkCombatEnd(run);
}

export function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || c.over) return null;
  if (run.hp <= 0) { c.over = true; return 'lost'; }
  if (c.enemies.every((e) => e.dead)) { c.over = true; return 'won'; }
  return null;
}

export function intentText(enemy) {
  const move = nextMove(enemy);
  const dmg = move.dmg !== undefined ? move.dmg + enemy.str : 0;
  switch (move.kind) {
    case 'attack': return { icon: 'sword', main: move.hits ? `${dmg}×${move.hits}` : `${dmg}`, label: move.label };
    case 'block': return { icon: 'shield', main: `${move.amount}`, label: move.label };
    case 'buff': return { icon: 'up', main: `+${move.str} STR`, label: move.label };
    case 'debuff': return { icon: 'eye', main: 'Hex', label: move.label };
    case 'summon': return { icon: 'plus', main: 'Summon', label: move.label };
    default: return { icon: 'eye', main: '?', label: move.label };
  }
}
export { ENEMIES };
