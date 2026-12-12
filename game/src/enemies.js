// Enemies of the burning tower. Each has a move cycle; the next move is
// always shown as an intent so the player plans around it. `art` picks the
// silhouette drawn by art.js, `hue` tints it.
export const ENEMIES = {
  ink_mite: { name: 'Ink Mite', hp: [14, 18], art: 'mite', hue: '#7dd3fc', scale: 0.8,
    moves: [
      { kind: 'attack', dmg: 4, label: 'Bite' },
      { kind: 'attack', dmg: 4, hits: 2, label: 'Nibble twice' },
      { kind: 'block', amount: 6, label: 'Curl up' },
    ] },
  cinder_imp: { name: 'Cinder Imp', hp: [19, 24], art: 'imp', hue: '#fb923c', scale: 0.9,
    moves: [
      { kind: 'attack', dmg: 4, hits: 2, label: 'Spark flurry' },
      { kind: 'buff', str: 2, label: 'Stoke itself' },
      { kind: 'attack', dmg: 7, label: 'Hot poker' },
    ] },
  dust_golem: { name: 'Dust Golem', hp: [33, 40], art: 'golem', hue: '#d6c48f', scale: 1.15,
    moves: [
      { kind: 'attack', dmg: 9, label: 'Shelf slam' },
      { kind: 'block', amount: 10, label: 'Settle dust' },
      { kind: 'attack', dmg: 7, vuln: 1, label: 'Choking cloud' },
    ] },
  page_wraith: { name: 'Page Wraith', hp: [23, 29], art: 'wraith', hue: '#c4b5fd', scale: 1.0,
    moves: [
      { kind: 'debuff', weak: 2, label: 'Whisper doubts' },
      { kind: 'attack', dmg: 7, label: 'Paper cut' },
      { kind: 'attack', dmg: 5, hits: 2, label: 'Flutter slash' },
    ] },
  wax_knight: { name: 'Wax Knight', hp: [38, 45], art: 'knight', hue: '#fbbf24', scale: 1.1,
    moves: [
      { kind: 'attack', dmg: 10, label: 'Candle lance' },
      { kind: 'block', amount: 12, label: 'Raise shield' },
      { kind: 'buff', str: 2, label: 'Melt and harden' },
      { kind: 'attack', dmg: 6, hits: 2, label: 'Double jab' },
    ] },
  soot_serpent: { name: 'Soot Serpent', hp: [28, 34], art: 'serpent', hue: '#94a3b8', scale: 1.0,
    moves: [
      { kind: 'attack', dmg: 7, vuln: 1, label: 'Soot bite' },
      { kind: 'block', amount: 8, label: 'Coil' },
      { kind: 'attack', dmg: 11, label: 'Constrict' },
    ] },
  cataloguer: { name: 'The Cataloguer', hp: [66, 74], art: 'cataloguer', hue: '#f472b6', scale: 1.25, elite: true,
    moves: [
      { kind: 'attack', dmg: 11, label: 'Overdue stamp' },
      { kind: 'summon', id: 'ink_mite', label: 'Shelve a mite' },
      { kind: 'block', amount: 14, label: 'Close the ledger' },
      { kind: 'attack', dmg: 8, hits: 2, label: 'Fine, twice' },
      { kind: 'buff', str: 2, label: 'Raise the fines' },
    ] },
  bellows_brute: { name: 'Bellows Brute', hp: [74, 84], art: 'brute', hue: '#f87171', scale: 1.3, elite: true,
    moves: [
      { kind: 'attack', dmg: 13, label: 'Bellows blast' },
      { kind: 'debuff', weak: 1, vuln: 1, label: 'Ash in the eyes' },
      { kind: 'attack', dmg: 6, hits: 3, label: 'Puff, puff, puff' },
      { kind: 'block', amount: 12, label: 'Iron ribs' },
    ] },
  burning_index: { name: 'The Burning Index', hp: [112, 120], art: 'index', hue: '#ef4444', scale: 1.45, boss: true,
    moves: [
      { kind: 'attack', dmg: 14, label: 'Index finger of doom' },
      { kind: 'summon', id: 'cinder_imp', label: 'Cross-reference' },
      { kind: 'debuff', weak: 2, vuln: 1, label: 'See also: despair' },
      { kind: 'attack', dmg: 7, hits: 2, label: 'Alphabetical assault' },
      { kind: 'block', amount: 18, label: 'Hardcover' },
      { kind: 'buff', str: 3, label: 'New edition' },
    ] },
};

// Encounter tables by depth: early floors are gentle, elites and the boss
// sit at fixed points of the climb.
export function encounterFor(rng, nodeType, row) {
  if (nodeType === 'boss') return ['burning_index'];
  if (nodeType === 'elite') return [rng.pick(['cataloguer', 'bellows_brute'])];
  if (row <= 1) return rng.pick([['ink_mite'], ['cinder_imp'], ['ink_mite', 'ink_mite']]);
  if (row <= 3) return rng.pick([
    ['ink_mite', 'cinder_imp'], ['page_wraith'], ['dust_golem'],
    ['cinder_imp', 'cinder_imp'], ['soot_serpent'],
  ]);
  return rng.pick([
    ['wax_knight'], ['page_wraith', 'ink_mite'], ['dust_golem', 'cinder_imp'],
    ['soot_serpent', 'page_wraith'], ['wax_knight', 'ink_mite'], ['dust_golem', 'dust_golem'],
  ]);
}

export function spawnEnemy(rng, id, row = 0) {
  const d = ENEMIES[id];
  const bonus = d.boss || d.elite ? 0 : Math.max(0, row - 2) * 2;
  const hp = rng.int(d.hp[0], d.hp[1]) + bonus;
  return {
    uid: Math.random().toString(36).slice(2, 9),
    id, name: d.name, art: d.art, hue: d.hue, scale: d.scale,
    hp, maxHp: hp, block: 0, str: 0, weak: 0, vuln: 0, smolder: 0,
    moveIndex: rng.int(0, d.moves.length - 1),
    enraged: false, flash: 0,
  };
}
export function nextMove(enemy) {
  return ENEMIES[enemy.id].moves[enemy.moveIndex % ENEMIES[enemy.id].moves.length];
}
