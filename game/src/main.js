// Ashfall Archivist — boot, input routing and the run loop between rooms.
// Combat rules live in combat.js, drawing in render.js; this file owns
// what happens when the player clicks a room, a card, or a choice.
import { makeRng, seedFromUrl } from './rng.js';
import { makeCard, rewardPool, CARDS } from './cards.js';
import { RELICS, POTIONS, relicChoices } from './relics.js';
import { newRun, heal, gainGold, currentRow } from './state.js';
import {
  startCombat, playCard, canPlay, usePotion, enemyTurnQueue,
  resolveEnemyStep, beginPlayerTurn, checkCombatEnd,
} from './combat.js';
import { render } from './render.js';
import { applyShot } from './shots.js';
import { sfx, setMuted, isMuted } from './audio.js';

const root = document.getElementById('app');
const status = document.getElementById('status');
let run = freshRun(seedFromUrl());

function freshRun(seed) {
  const r = newRun(makeRng(seed), seed);
  r.ui = null;
  return r;
}
function draw() {
  render(run, root);
  status.textContent = run.log || run.screen;
  if (run.fx.length) {
    const mine = run.fx;
    setTimeout(() => { run.fx = run.fx.filter((f) => !mine.includes(f)); }, 1300);
  }
}

// ---------- room entry ----------
function enterNode(nodeId) {
  const node = run.map.byId[nodeId];
  run.at = nodeId;
  if (!run.visited.includes(nodeId)) run.visited.push(nodeId);
  run.selectedCard = null; run.selectedPotion = null; run.ui = null;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node.type, node.row);
    run.screen = 'combat';
    sfx.bell();
  } else if (node.type === 'rest') {
    run.screen = 'rest'; run.log = 'A quiet landing.';
  } else if (node.type === 'shop') {
    run.shop = makeShop();
    run.screen = 'shop';
  } else if (node.type === 'treasure') {
    const [relic] = relicChoices(run.rng, run.relics, 1);
    run.reward = { relic };
    run.screen = 'treasure';
  } else if (node.type === 'event') {
    run.event = makeEvent();
    run.screen = 'event';
  }
  draw();
}

function makeShop() {
  const price = { common: 50, uncommon: 78, rare: 150 };
  const cards = rewardPool(run.rng, 4).map((id) => ({
    card: makeCard(id), price: price[CARDS[id].rarity] + run.rng.int(-6, 10), sold: false,
  }));
  const [relicId] = relicChoices(run.rng, run.relics, 1);
  const potionId = run.rng.pick(Object.keys(POTIONS));
  return {
    cards,
    relic: relicId ? { id: relicId, price: 165, sold: false } : null,
    potion: { id: potionId, price: 52, sold: false },
    removed: false,
  };
}

const EVENTS = [
  {
    title: 'The Marginalia Ghost',
    text: 'A pale reader is annotating a book that burned a century ago. "One page," it whispers, "for one memory. Fair trade."',
    choices: [
      { label: 'Trade a memory', hint: 'Lose 6 HP, gain a rare card', apply: (r) => {
        r.hp -= 6;
        const rares = Object.keys(CARDS).filter((id) => CARDS[id].rarity === 'rare');
        const card = makeCard(r.rng.pick(rares));
        r.deck.push(card);
        return `The ghost takes the memory of a birthday. You gain ${CARDS[card.id].name}.`;
      } },
      { label: 'Read over its shoulder', hint: 'Upgrade a card', apply: () => 'UPGRADE' },
      { label: 'Walk away', hint: 'Nothing happens', apply: () => 'The ghost shrugs and turns a page that is not there.' },
    ],
  },
  {
    title: 'A Fountain of Ink',
    text: 'Black ink bubbles in a marble basin. It smells of iron and old letters. Something glints at the bottom.',
    choices: [
      { label: 'Reach in', hint: '50%: 90 gold · 50%: lose 8 HP', apply: (r) => {
        if (r.rng.chance(0.5)) { r.gold += 90; return 'Your fingers close on a purse of old coins. +90 gold.'; }
        r.hp -= 8; return 'Something in the ink bites. The glint was teeth. -8 HP.';
      } },
      { label: 'Drink deep', hint: 'Heal 14 HP, gain a Smolder curse of ink', apply: (r) => {
        heal(r, 14); r.deck.push(makeCard('kindle'));
        return 'It tastes like midnight. You heal 14 HP and a Kindle card joins your deck.';
      } },
      { label: 'Leave it', hint: 'Nothing happens', apply: () => 'Some fountains are just fountains. Probably.' },
    ],
  },
  {
    title: 'The Bookbinder',
    text: 'An old binder sits among needles and thread, untouched by the fire. "Bring me a page you hate," she says. "I will sew it shut forever."',
    choices: [
      { label: 'Remove a card', hint: 'Free card removal', apply: () => 'REMOVE' },
      { label: 'Ask for a blessing', hint: '+6 Max HP', apply: (r) => {
        r.maxHp += 6; heal(r, 6);
        return 'She sews a red thread through your coat. +6 Max HP.';
      } },
      { label: 'Thank her and climb', hint: 'Heal 8 HP', apply: (r) => {
        heal(r, 8);
        return 'She presses a warm roll into your hand. Heal 8 HP.';
      } },
    ],
  },
  {
    title: 'Falling Embers',
    text: 'A stairwell rains slow embers. Halfway up, a strongbox sits in the open, exactly where the embers fall thickest.',
    choices: [
      { label: 'Dash for the strongbox', hint: 'Lose 7 HP, gain a relic', apply: (r) => {
        r.hp -= 7;
        const [relic] = relicChoices(r.rng, r.relics, 1);
        if (relic) { giveRelic(r, relic); return `Singed but richer: you gain the ${RELICS[relic].name}.`; }
        r.gold += 80; return 'Singed, and the box held 80 gold.';
      } },
      { label: 'Wait for a lull', hint: 'Gain 35 gold', apply: (r) => {
        r.gold += 35;
        return 'Patience pays a smaller, safer wage. +35 gold.';
      } },
    ],
  },
];
function makeEvent() {
  const ev = run.rng.pick(EVENTS);
  return { ...ev, result: null };
}

function giveRelic(r, id) {
  r.relics.push(id);
  if (id === 'sturdy_spine') { r.maxHp += 10; heal(r, 10); }
}

// ---------- combat flow ----------
function afterCombat(result) {
  const c = run.combat;
  // Temporary upgrades from Second Draft do not leave the fight.
  for (const card of run.deck) if (card.tempUpgraded) { card.upgraded = false; delete card.tempUpgraded; }
  if (result === 'lost') {
    run.screen = 'defeat'; sfx.lose(); draw(); return;
  }
  if (c.nodeType === 'boss') {
    run.screen = 'victory'; sfx.win(); draw(); return;
  }
  const rng = run.rng;
  const goldBase = c.nodeType === 'elite' ? rng.int(55, 80) : rng.int(18, 34);
  const gold = gainGold(run, goldBase);
  const reward = {
    title: c.nodeType === 'elite' ? 'Elite felled — the landing is yours' : 'The smoke clears…',
    gold, cards: rewardPool(rng, 3).map((id) => makeCard(id)),
    relic: null, potion: null, nodeType: c.nodeType,
  };
  if (c.nodeType === 'elite') {
    run.stats.elites++;
    const [relic] = relicChoices(rng, run.relics, 1);
    if (relic) { reward.relic = relic; giveRelic(run, relic); }
  }
  if (rng.chance(0.4) && run.potions.length < 3) {
    reward.potion = rng.pick(Object.keys(POTIONS));
    run.potions.push(reward.potion);
  }
  run.reward = reward;
  run.screen = 'reward';
  sfx.coin();
  draw();
}

function tryPlayCard(card) {
  const def = CARDS[card.id];
  if (!canPlay(run, card)) { run.log = 'Not enough Energy for that page.'; draw(); return; }
  if (def.target === 'enemy') {
    const living = run.combat.enemies.filter((e) => !e.dead);
    if (living.length === 1) return resolvePlay(card, living[0]);
    run.selectedCard = run.selectedCard === card.uid ? null : card.uid;
    run.selectedPotion = null;
    sfx.card(); draw(); return;
  }
  resolvePlay(card, null);
}
function resolvePlay(card, target) {
  run.selectedCard = null;
  const def = CARDS[card.id];
  if (def.type === 'attack') sfx.attack();
  else if (card.id === 'kindle' || card.id === 'ignite' || card.id === 'fan_flames') sfx.fire();
  else if (def.type === 'skill') sfx.block();
  else sfx.pick();
  const result = playCard(run, card, target);
  draw();
  if (result) setTimeout(() => afterCombat(result), 650);
}

async function endTurn() {
  const c = run.combat;
  if (!c || c.busy || c.over) return;
  c.busy = true;
  run.selectedCard = null; run.selectedPotion = null;
  sfx.turn();
  const queue = enemyTurnQueue(run);
  draw();
  for (const step of queue) {
    await sleep(520);
    const result = resolveEnemyStep(run, step);
    if (step.type === 'move' && step.move.kind === 'attack') sfx.hurt();
    draw();
    if (result) { c.busy = false; await sleep(650); afterCombat(result); return; }
  }
  await sleep(380);
  c.busy = false;
  beginPlayerTurn(run);
  run.log = `Turn ${c.turn}. The fire crackles; your move.`;
  draw();
}
const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

// ---------- clicks ----------
root.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action],[data-node],[data-hand],[data-enemy],[data-potion],[data-reward-card],[data-shop-card],[data-shop-relic],[data-shop-potion],[data-event-choice],[data-pick-card]');
  if (!el) return;
  const d = el.dataset;
  if (d.node) { sfx.pick(); return enterNode(d.node); }
  if (d.hand) {
    const card = run.combat.hand.find((h) => h.uid === Number(d.hand));
    if (card) tryPlayCard(card);
    return;
  }
  if (d.enemy) {
    const enemy = run.combat.enemies.find((e) => e.uid === d.enemy);
    if (!enemy || enemy.dead) return;
    if (run.selectedCard !== null) {
      const card = run.combat.hand.find((h) => h.uid === run.selectedCard);
      if (card) resolvePlay(card, enemy);
    } else if (run.selectedPotion !== null) {
      const id = run.potions[run.selectedPotion];
      run.potions.splice(run.selectedPotion, 1);
      run.selectedPotion = null;
      sfx.fire();
      const result = usePotion(run, id, enemy);
      draw();
      if (result) setTimeout(() => afterCombat(result), 650);
    }
    return;
  }
  if (d.potion !== undefined && run.screen === 'combat') {
    const i = Number(d.potion);
    const id = run.potions[i];
    if (!id || run.combat.busy) return;
    if (POTIONS[id].target === 'enemy') {
      run.selectedPotion = run.selectedPotion === i ? null : i;
      run.selectedCard = null; draw();
    } else {
      run.potions.splice(i, 1);
      sfx.pick();
      usePotion(run, id, null);
      draw();
    }
    return;
  }
  if (d.rewardCard) {
    run.deck.push(makeCard(d.rewardCard));
    run.log = `${CARDS[d.rewardCard].name} joins your deck.`;
    sfx.pick();
    run.screen = 'map'; draw(); return;
  }
  if (d.shopCard !== undefined) {
    const item = run.shop.cards[Number(d.shopCard)];
    if (item && !item.sold && run.gold >= item.price) {
      run.gold -= item.price; item.sold = true;
      run.deck.push(item.card); sfx.coin(); draw();
    }
    return;
  }
  if (d.shopRelic) {
    const item = run.shop.relic;
    if (item && !item.sold && run.gold >= item.price) {
      run.gold -= item.price; item.sold = true;
      giveRelic(run, item.id); sfx.coin(); draw();
    }
    return;
  }
  if (d.shopPotion) {
    const item = run.shop.potion;
    if (item && !item.sold && run.gold >= item.price && run.potions.length < 3) {
      run.gold -= item.price; item.sold = true;
      run.potions.push(item.id); sfx.coin(); draw();
    }
    return;
  }
  if (d.eventChoice !== undefined) {
    const choice = run.event.choices[Number(d.eventChoice)];
    const out = choice.apply(run);
    if (out === 'UPGRADE') { run.ui = { mode: 'upgrade', from: 'event' }; draw(); return; }
    if (out === 'REMOVE') { run.ui = { mode: 'remove', from: 'event' }; draw(); return; }
    run.event.result = out;
    if (run.hp <= 0) { run.screen = 'defeat'; sfx.lose(); }
    sfx.pick(); draw(); return;
  }
  if (d.pickCard) {
    const card = run.deck.find((c) => c.uid === Number(d.pickCard));
    if (!card) return;
    if (run.ui.mode === 'upgrade') {
      card.upgraded = true;
      run.log = `${CARDS[card.id].name} is annotated and stronger.`;
    } else if (run.ui.mode === 'remove') {
      run.deck = run.deck.filter((c) => c.uid !== card.uid);
      run.log = `${CARDS[card.id].name} is gone from your deck.`;
      if (run.ui.from === 'shop') run.shop.removed = true;
    }
    const from = run.ui.from;
    run.ui = null;
    sfx.pick();
    run.screen = from === 'shop' ? 'shop' : from === 'event' ? 'event' : 'map';
    if (from === 'event') run.event.result = run.log;
    draw(); return;
  }
  switch (d.action) {
    case 'new-run':
      run = freshRun(Math.floor(Math.random() * 1e9) + 1);
      run.screen = 'map'; sfx.bell(); draw(); break;
    case 'deck': run.overlay = 'deck'; draw(); break;
    case 'help': run.overlay = 'help'; draw(); break;
    case 'close-overlay': run.overlay = null; draw(); break;
    case 'mute': setMuted(!isMuted()); draw(); break;
    case 'end-turn': endTurn(); break;
    case 'reward-skip': run.screen = 'map'; draw(); break;
    case 'to-map': run.screen = 'map'; run.ui = null; draw(); break;
    case 'rest-heal': {
      const amt = Math.round(run.maxHp * 0.3) + (run.relics.includes('tea_cup') ? 12 : 0);
      heal(run, amt); run.log = `You rest and heal ${amt} HP.`;
      run.screen = 'map'; sfx.pick(); draw(); break;
    }
    case 'rest-upgrade': run.ui = { mode: 'upgrade', from: 'rest' }; draw(); break;
    case 'shop-remove':
      if (run.gold >= 75 && !run.shop.removed) {
        run.gold -= 75;
        run.ui = { mode: 'remove', from: 'shop' };
        draw();
      }
      break;
    case 'picker-cancel': {
      const from = run.ui?.from;
      if (from === 'shop' && run.ui.mode === 'remove' && !run.shop.removed) run.gold += 75;
      run.ui = null;
      run.screen = from === 'shop' ? 'shop' : from === 'event' ? 'event' : 'rest';
      draw(); break;
    }
    case 'treasure-take':
      giveRelic(run, run.reward.relic);
      run.log = `You take the ${RELICS[run.reward.relic].name}.`;
      run.screen = 'map'; sfx.coin(); draw(); break;
  }
});

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') {
    run.selectedCard = null; run.selectedPotion = null; run.overlay = null; draw(); return;
  }
  if (run.screen !== 'combat' || run.overlay) return;
  if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); endTurn(); return; }
  const n = Number(ev.key);
  if (n >= 1 && n <= 9) {
    const card = run.combat.hand[n - 1];
    if (card) tryPlayCard(card);
  }
});

// ---------- drifting embers behind everything ----------
function embers() {
  const canvas = document.getElementById('embers');
  const ctx = canvas.getContext('2d');
  let w, h;
  const resize = () => { w = canvas.width = innerWidth; h = canvas.height = innerHeight; };
  resize(); addEventListener('resize', resize);
  const parts = Array.from({ length: 70 }, () => ({
    x: Math.random(), y: Math.random(), s: 1 + Math.random() * 2.6,
    v: 0.0004 + Math.random() * 0.0012, drift: (Math.random() - 0.5) * 0.0004,
    a: 0.25 + Math.random() * 0.6,
  }));
  (function frame() {
    ctx.clearRect(0, 0, w, h);
    for (const p of parts) {
      p.y -= p.v; p.x += p.drift + Math.sin(p.y * 22) * 0.0003;
      if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
      ctx.beginPath();
      ctx.arc(p.x * w, p.y * h, p.s, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, ${140 + Math.floor(p.a * 80)}, 60, ${p.a * 0.55})`;
      ctx.fill();
    }
    requestAnimationFrame(frame);
  })();
}

// ---------- boot ----------
const shot = new URLSearchParams(location.search).get('shot');
if (shot && applyShot(run, shot)) {
  // posed scene for screenshots
} else if (shot === 'title') {
  run.screen = 'title';
}
draw();
embers();
