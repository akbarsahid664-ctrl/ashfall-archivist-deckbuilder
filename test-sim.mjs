// Headless balance/logic sim: a greedy bot climbs the tower many times.
// Not shipped in game/ — a dev check that the run is winnable and ends.
import { makeRng } from './game/src/rng.js';
import { newRun, reachableNodes, heal, gainGold } from './game/src/state.js';
import { startCombat, playCard, canPlay, enemyTurnQueue, resolveEnemyStep, beginPlayerTurn } from './game/src/combat.js';
import { CARDS, makeCard, rewardPool } from './game/src/cards.js';
import { relicChoices } from './game/src/relics.js';

function botCombat(run) {
  let guard = 0;
  while (!run.combat.over && guard++ < 300) {
    // play cards greedily: powers, smolder, attacks on weakest, then block
    let played = true;
    while (played && !run.combat.over) {
      played = false;
      const c = run.combat;
      const living = c.enemies.filter((e) => !e.dead);
      if (!living.length) break;
      const weakest = [...living].sort((a, b) => a.hp - b.hp)[0];
      const order = [...c.hand].sort((a, b) => {
        const rank = (x) => CARDS[x.id].type === 'power' ? 0 : x.id === 'kindle' || x.id === 'ignite' ? 1
          : CARDS[x.id].type === 'attack' ? 2 : 3;
        return rank(a) - rank(b);
      });
      for (const card of order) {
        if (!canPlay(run, card)) continue;
        const def = CARDS[card.id];
        const result = playCard(run, card, def.target === 'enemy' ? weakest : null);
        played = true;
        if (result) return result;
        break;
      }
    }
    if (run.combat.over) break;
    for (const step of enemyTurnQueue(run)) {
      const result = resolveEnemyStep(run, step);
      if (result) return result;
    }
    beginPlayerTurn(run);
  }
  return run.hp <= 0 ? 'lost' : 'won';
}

let wins = 0, deaths = 0, floors = [];
for (let seed = 1; seed <= 300; seed++) {
  const run = newRun(makeRng(seed * 7919), seed);
  run.ui = null;
  let guard = 0;
  while (guard++ < 30) {
    const reach = reachableNodes(run);
    // bot prefers rest when hurt, treasure, shop when rich, else battle; avoid elite when hurt
    const nodes = reach.map((id) => run.map.byId[id]);
    let node = nodes.find((n) => n.type === 'boss')
      || (run.hp < 34 && nodes.find((n) => n.type === 'rest'))
      || nodes.find((n) => n.type === 'treasure')
      || (run.gold > 130 && nodes.find((n) => n.type === 'shop'))
      || nodes.find((n) => n.type === 'battle')
      || nodes.find((n) => n.type === 'event')
      || nodes.find((n) => n.type === 'rest')
      || nodes[0];
    run.at = node.id; run.visited.push(node.id);
    if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
      startCombat(run, node.type, node.row);
      const result = botCombat(run);
      if (result === 'lost') { deaths++; floors.push(node.row); break; }
      if (node.type === 'boss') { wins++; floors.push(9); break; }
      gainGold(run, 30);
      const [pick] = rewardPool(run.rng, 3);
      if (run.deck.length < 22) run.deck.push(makeCard(pick));
      if (node.type === 'elite') {
        const [relic] = relicChoices(run.rng, run.relics, 1);
        if (relic) run.relics.push(relic);
      }
    } else if (node.type === 'rest') {
      if (run.hp < 45) heal(run, Math.round(run.maxHp * 0.3));
      else { const c = run.deck.find((x) => !x.upgraded); if (c) c.upgraded = true; }
    } else if (node.type === 'treasure') {
      const [relic] = relicChoices(run.rng, run.relics, 1);
      if (relic) run.relics.push(relic);
    } else if (node.type === 'shop') {
      if (run.gold >= 80) { run.gold -= 80; run.deck.push(makeCard(rewardPool(run.rng, 1)[0])); }
    } else if (node.type === 'event') {
      if (run.rng.chance(0.5)) run.gold += 40; else run.hp -= 5;
      if (run.hp <= 0) { deaths++; floors.push(node.row); break; }
    }
  }
}
console.log(`300 bot runs: wins=${wins} deaths=${deaths} avgFloor=${(floors.reduce((a, b) => a + b, 0) / floors.length).toFixed(2)}`);
