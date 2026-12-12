// Run state and the tower map: nine rows of rooms, branching paths, one
// boss at the top. The map is the run — every choice is a route through it.
import { starterDeck } from './cards.js';

export const ROWS = 9; // rows 0..7 of rooms, row 8 is the boss

export function newRun(rng, seed) {
  return {
    seed, rng,
    screen: 'title', // title | map | combat | reward | rest | shop | event | treasure | victory | defeat
    hp: 80, maxHp: 80, gold: 99,
    deck: starterDeck(),
    relics: [], potions: ['ward_tonic'],
    map: generateMap(rng),
    at: null, // current node id, null before entering row 0
    visited: [],
    combat: null, reward: null, shop: null, event: null,
    stats: { fights: 0, kills: 0, cardsPlayed: 0, goldEarned: 0, elites: 0 },
    log: '',
    overlay: null, // 'deck' | 'help' | null
    selectedCard: null, selectedPotion: null,
    fx: [], // floating combat text / shakes, drained by render
  };
}

export function generateMap(rng) {
  const nodes = [];
  const rows = [];
  for (let row = 0; row < ROWS; row++) {
    const count = row === ROWS - 1 ? 1 : row === 0 ? 3 : rng.int(3, 4);
    const rowNodes = [];
    for (let i = 0; i < count; i++) {
      const x = count === 1 ? 0.5 : 0.14 + (0.72 * i) / (count - 1) + rng.int(-4, 4) / 100;
      const node = {
        id: `r${row}n${i}`, row, col: i, x,
        y: row / (ROWS - 1),
        type: nodeType(rng, row),
        next: [],
      };
      rowNodes.push(node); nodes.push(node);
    }
    rows.push(rowNodes);
  }
  // Edges: each node links to the nearest one or two nodes above it; then
  // guarantee every upper node has at least one way in.
  for (let row = 0; row < ROWS - 1; row++) {
    for (const node of rows[row]) {
      const above = [...rows[row + 1]].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(above[0].id);
      if (above[1] && rng.chance(0.55)) node.next.push(above[1].id);
    }
    for (const up of rows[row + 1]) {
      const hasIn = rows[row].some((n) => n.next.includes(up.id));
      if (!hasIn) {
        const nearest = [...rows[row]].sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.next.push(up.id);
      }
    }
  }
  return { nodes, rows, byId: Object.fromEntries(nodes.map((n) => [n.id, n])) };
}

function nodeType(rng, row) {
  if (row === ROWS - 1) return 'boss';
  if (row === 0) return 'battle';
  if (row === 4) return rng.weighted([['treasure', 55], ['rest', 45]]);
  if (row === ROWS - 2) return rng.weighted([['rest', 60], ['battle', 40]]);
  return rng.weighted([
    ['battle', 46], ['event', 16], ['elite', 12],
    ['rest', 10], ['shop', 10], ['treasure', 6],
  ]);
}

export const NODE_META = {
  battle: { icon: 'sword', label: 'Battle', hint: 'Fight for gold and a card' },
  elite: { icon: 'skull', label: 'Elite', hint: 'A hard fight. A relic if you win' },
  rest: { icon: 'fire', label: 'Rest', hint: 'Heal, or upgrade a card' },
  shop: { icon: 'coin', label: 'Shop', hint: 'Cards, relics, card removal' },
  event: { icon: 'eye', label: 'Strange room', hint: 'Something waits. It might help' },
  treasure: { icon: 'chest', label: 'Treasure', hint: 'A relic, no fight attached' },
  boss: { icon: 'crown', label: 'The Burning Index', hint: 'End the fire, or feed it' },
};

export function reachableNodes(run) {
  if (!run.at) return run.map.rows[0].map((n) => n.id);
  return run.map.byId[run.at].next;
}
export function currentRow(run) {
  return run.at ? run.map.byId[run.at].row : -1;
}
export function heal(run, amount) {
  run.hp = Math.min(run.maxHp, run.hp + amount);
}
export function gainGold(run, amount) {
  const bonus = run.relics.includes('golden_quill') ? Math.round(amount * 0.25) : 0;
  run.gold += amount + bonus;
  run.stats.goldEarned += amount + bonus;
  return amount + bonus;
}
export function score(run) {
  const s = run.stats;
  return s.fights * 40 + s.elites * 120 + s.kills * 15 + run.deck.length * 5
    + (run.screen === 'victory' ? 500 + run.hp * 4 : 0);
}
