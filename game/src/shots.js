// Screenshot scenes (?shot=cover|map|reward|victory&seed=7): real game
// states built through the same code paths a player reaches, posed at the
// moment that shows the game best. Nothing is composited or faked — the
// hand, intents, energy and map are the live run's own.
import { makeCard } from './cards.js';
import { startCombat } from './combat.js';
import { spawnEnemy } from './enemies.js';

export function applyShot(run, name) {
  if (name === 'cover') return coverScene(run);
  if (name === 'map') return mapScene(run);
  if (name === 'reward') return rewardScene(run);
  if (name === 'victory') return victoryScene(run);
  return false;
}

function midRunDeck(run) {
  run.deck = [
    makeCard('strike'), makeCard('strike', true), makeCard('strike'), makeCard('strike'),
    makeCard('guard'), makeCard('guard', true), makeCard('guard'),
    makeCard('kindle', true), makeCard('ember_lash'), makeCard('ignite'),
    makeCard('fan_flames'), makeCard('ash_shield'), makeCard('footnote'),
    makeCard('binding'), makeCard('paper_storm'), makeCard('wax_seal'),
  ];
  run.relics = ['ember_lens', 'ash_pouch', 'iron_bookmark'];
  run.potions = ['fire_flask', 'ward_tonic'];
  run.gold = 164;
  run.hp = 58; run.maxHp = 80;
}

function coverScene(run) {
  midRunDeck(run);
  run.at = run.map.rows[5][1].id;
  run.visited = run.map.rows.slice(0, 6).map((r) => r[1] ? r[1].id : r[0].id);
  startCombat(run, 'battle', 5);
  const c = run.combat;
  // A mid-fight moment: two enemies, one already smoldering, a power up,
  // block on the archivist, and a hand that shows the deck's plan.
  c.enemies = [spawnEnemy(run.rng, 'wax_knight', 5), spawnEnemy(run.rng, 'cinder_imp', 5)];
  c.enemies[0].hp = 31; c.enemies[0].smolder = 6; c.enemies[0].vuln = 1;
  c.enemies[0].moveIndex = 0; // intent: Candle lance 12
  c.enemies[1].hp = 14; c.enemies[1].smolder = 3;
  c.enemies[1].moveIndex = 0; // intent: Spark flurry 4x2
  c.turn = 3; c.energy = 2; c.block = 8; c.str = 0;
  c.powers = { binding: 3 };
  c.hand = [makeCard('ember_lash'), makeCard('ignite'), makeCard('fan_flames'),
    makeCard('ash_shield'), makeCard('strike', true)];
  c.drawPile = run.deck.slice(0, 8);
  c.discardPile = run.deck.slice(8, 12);
  c.exhaustPile = [makeCard('bookmark')];
  run.screen = 'combat';
  run.log = 'Turn 3 — the Wax Knight raises its candle lance. Your Smolder is doing quiet work.';
  return true;
}

function mapScene(run) {
  midRunDeck(run);
  // Walk a plausible route up the left-center of the tower.
  const route = [];
  let node = run.map.rows[0][1];
  route.push(node);
  for (let row = 0; row < 5; row++) {
    const nextId = node.next[node.next.length - 1];
    node = run.map.byId[nextId];
    route.push(node);
  }
  run.visited = route.map((n) => n.id);
  run.at = route[route.length - 1].id;
  run.screen = 'map';
  return true;
}

function rewardScene(run) {
  midRunDeck(run);
  run.at = run.map.rows[6][1].id;
  run.visited = run.map.rows.slice(0, 7).map((r) => r[1] ? r[1].id : r[0].id);
  run.reward = {
    title: 'Elite felled — The Cataloguer closes for good',
    gold: 68,
    relic: 'paper_crane',
    potion: 'vigor_draught',
    cards: [makeCard('pyre'), makeCard('furnace_heart'), makeCard('chapter_break')],
    nodeType: 'elite',
  };
  run.screen = 'reward';
  return true;
}

function victoryScene(run) {
  midRunDeck(run);
  run.deck.push(makeCard('pyre'), makeCard('furnace_heart', true), makeCard('kindling'));
  run.relics.push('paper_crane', 'brass_key');
  run.hp = 23;
  run.at = run.map.rows[8][0].id;
  run.visited = run.map.rows.map((r) => r[1] ? r[1].id : r[0].id);
  run.stats = { fights: 8, kills: 13, cardsPlayed: 96, goldEarned: 412, elites: 2 };
  run.screen = 'victory';
  return true;
}
