// DOM rendering for every screen. The hand of cards, enemy intents, energy
// orbs and the room map are real DOM so they stay crisp and clickable;
// canvas only paints drifting embers behind everything.
import { CARDS, cardCost, cardName, cardText } from './cards.js';
import { RELICS, POTIONS } from './relics.js';
import { NODE_META, reachableNodes, currentRow, score } from './state.js';
import { intentText, canPlay } from './combat.js';
import { icon, enemyArt, playerArt } from './art.js';
import { isMuted } from './audio.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

export function cardHtml(card, opts = {}) {
  const d = CARDS[card.id];
  const cls = ['card', `type-${d.type}`, `rarity-${d.rarity}`,
    opts.playable === false ? 'unplayable' : '',
    opts.selected ? 'selected' : '', opts.small ? 'small' : ''].join(' ');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const data = opts.data ? ` data-${opts.data}` : '';
  return `<button class="${cls}"${style}${data} ${opts.disabled ? 'disabled' : ''}
      aria-label="${esc(cardName(card))}: ${esc(cardText(card))}">
    <span class="card-cost">${cardCost(card)}</span>
    <span class="card-name">${esc(cardName(card))}</span>
    <span class="card-art">${icon(d.icon, 'card-ic')}</span>
    <span class="card-type">${d.type}${d.target === 'all' ? ' · ALL' : ''}</span>
    <span class="card-text">${esc(cardText(card))}</span>
    ${opts.price !== undefined ? `<span class="card-price">${icon('coin', 'ic-sm')} ${opts.price}</span>` : ''}
    ${opts.key ? `<span class="card-key">${opts.key}</span>` : ''}
  </button>`;
}

function statusChips(entity, isPlayer = false) {
  const chips = [];
  if (entity.block > 0) chips.push(`<span class="chip block">${icon('shield', 'ic-sm')} ${entity.block}</span>`);
  if (entity.str) chips.push(`<span class="chip str">STR ${entity.str > 0 ? '+' : ''}${entity.str}</span>`);
  if (entity.smolder > 0) chips.push(`<span class="chip smolder">${icon('flame', 'ic-sm')} Smolder ${entity.smolder}</span>`);
  if (entity.weak > 0) chips.push(`<span class="chip weak">Weak ${entity.weak}</span>`);
  if (entity.vuln > 0) chips.push(`<span class="chip vuln">Vulnerable ${entity.vuln}</span>`);
  if (isPlayer && entity.powers) {
    if (entity.powers.binding) chips.push(`<span class="chip power">Binding ${entity.powers.binding}</span>`);
    if (entity.powers.index) chips.push(`<span class="chip power">Index +${entity.powers.index} draw</span>`);
    if (entity.powers.inferno) chips.push(`<span class="chip power">Inferno ×2 burn</span>`);
  }
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '';
}

function hpBar(hp, maxHp, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div>
    <span class="hptext">${Math.max(0, hp)} / ${maxHp}</span></div>`;
}

function topBar(run) {
  const row = currentRow(run);
  const relics = run.relics.map((id) =>
    `<span class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${icon(RELICS[id].icon, 'ic-md')}</span>`).join('');
  const potions = run.potions.map((id, i) =>
    `<button class="potion ${run.selectedPotion === i ? 'selected' : ''}" data-potion="${i}"
       title="${esc(POTIONS[id].name)} — ${esc(POTIONS[id].text)}">${icon('flask', 'ic-md')}</button>`).join('')
    + Array.from({ length: Math.max(0, 3 - run.potions.length) },
      () => '<span class="potion empty"></span>').join('');
  return `<header id="topbar">
    <div class="tb-left">
      <span class="tb-title">${icon('flame', 'ic-md')} Ashfall Archivist</span>
      <span class="tb-hp">${icon('heart', 'ic-sm')} ${Math.max(0, run.hp)}/${run.maxHp}</span>
      <span class="tb-gold">${icon('coin', 'ic-sm')} ${run.gold}</span>
      <span class="tb-floor">${row >= 0 ? `Floor ${row + 1} of 9` : 'The tower awaits'}</span>
    </div>
    <div class="tb-mid"><div class="relics">${relics || '<span class="tb-dim">no relics yet</span>'}</div>
      <div class="potions">${potions}</div></div>
    <div class="tb-right">
      <button class="tb-btn" data-action="deck">Deck (${run.deck.length})</button>
      <button class="tb-btn" data-action="help">How to play</button>
      <button class="tb-btn" data-action="mute">${isMuted() ? 'Sound off' : 'Sound on'}</button>
    </div>
  </header>`;
}

function fxLayer(run) {
  return run.fx.map((f, i) =>
    `<span class="fx ${f.cls}" data-fx-target="${f.target}" style="--fxi:${i}">${esc(f.text)}</span>`).join('');
}

// ---------------- screens ----------------
function titleScreen(run) {
  return `<section class="screen title-screen">
    <div class="title-card">
      <div class="title-flame">${icon('flame', 'ic-xl')}</div>
      <h1>Ashfall Archivist</h1>
      <p class="tagline">The great library tower is burning from the top down.
      You are its last archivist. Climb nine floors of smoke and ink,
      build a deck from the pages you save, and face
      <strong>The Burning Index</strong> before the catalogue is ash.</p>
      <div class="title-rules">
        <div>${icon('sword', 'ic-md')}<span>Enemies show their <b>intent</b> — plan around it</span></div>
        <div>${icon('flame', 'ic-md')}<span><b>Smolder</b> burns every turn. Stack it, fan it, watch them melt</span></div>
        <div>${icon('chest', 'ic-md')}<span>Choose your route on the <b>room map</b>: elites, shops, rests, risks</span></div>
      </div>
      <button class="big-btn" data-action="new-run">Begin the climb</button>
      <p class="title-seed">Run seed ${run.seed} · Mouse + keyboard (1–9 play cards, Enter ends turn)</p>
    </div>
  </section>`;
}

function mapScreen(run) {
  const reach = new Set(reachableNodes(run));
  const { nodes, rows } = run.map;
  const W = 880, H = 560, padX = 70, padY = 46;
  const px = (n) => padX + n.x * (W - padX * 2);
  const py = (n) => H - padY - n.y * (H - padY * 2);
  let edges = '';
  for (const n of nodes) {
    for (const nextId of n.next) {
      const m = run.map.byId[nextId];
      const walked = run.visited.includes(n.id) && run.visited.includes(m.id);
      const open = run.at === n.id && reach.has(m.id);
      edges += `<line x1="${px(n)}" y1="${py(n)}" x2="${px(m)}" y2="${py(m)}"
        class="edge ${walked ? 'walked' : ''} ${open ? 'open' : ''}" />`;
    }
  }
  const nodeHtml = rows.flat().map((n) => {
    const meta = NODE_META[n.type];
    const state = run.at === n.id ? 'here'
      : run.visited.includes(n.id) ? 'done'
      : reach.has(n.id) ? 'open' : 'locked';
    return `<button class="map-node type-${n.type} ${state}" data-node="${n.id}"
        style="left:${(px(n) / W) * 100}%;top:${(py(n) / H) * 100}%"
        ${state === 'open' ? '' : 'disabled'}
        title="${meta.label} — ${meta.hint}" aria-label="${meta.label}: ${meta.hint}">
      ${icon(meta.icon, 'ic-lg')}<span class="node-label">${meta.label}</span>
    </button>`;
  }).join('');
  return `<section class="screen map-screen">
    <h2 class="screen-title">The tower map</h2>
    <p class="screen-sub">${run.at ? 'Choose the next room. The fire is patient; the Index is not.'
      : 'Pick a door on the ground floor. Every route ends at the boss.'}</p>
    <div class="map-wrap" style="aspect-ratio:${W}/${H}">
      <svg class="map-edges" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${edges}</svg>
      ${nodeHtml}
    </div>
    <div class="map-legend">${Object.values(NODE_META).map((m) =>
      `<span>${icon(m.icon, 'ic-sm')} ${m.label}</span>`).join('')}</div>
  </section>`;
}

function combatScreen(run) {
  const c = run.combat;
  const targeting = run.selectedCard !== null || run.selectedPotion !== null;
  const enemies = c.enemies.map((e) => {
    if (e.dead) return `<div class="enemy dead" data-enemy="${e.uid}">
      <div class="enemy-art">${enemyArt(e.art, e.hue)}</div><div class="enemy-name">${esc(e.name)}</div></div>`;
    const intent = intentText(e);
    return `<button class="enemy ${targeting ? 'targetable' : ''}" data-enemy="${e.uid}"
        style="--scale:${e.scale}" aria-label="${esc(e.name)}, ${e.hp} HP, intends ${esc(intent.label)}">
      <span class="intent" title="Intent: ${esc(intent.label)}">${icon(intent.icon, 'ic-sm')} ${esc(intent.main)}
        <small>${esc(intent.label)}</small></span>
      <span class="enemy-art">${enemyArt(e.art, e.hue)}</span>
      <span class="enemy-name">${esc(e.name)}</span>
      ${hpBar(e.hp, e.maxHp)}
      ${statusChips(e)}
    </button>`;
  }).join('');
  const hand = c.hand.map((card, i) => {
    const n = c.hand.length;
    const rot = (i - (n - 1) / 2) * 3.2;
    const lift = Math.abs(i - (n - 1) / 2) * 7;
    return cardHtml(card, {
      playable: canPlay(run, card),
      selected: run.selectedCard === card.uid,
      key: i + 1,
      data: `hand="${card.uid}"`,
      style: `transform:rotate(${rot}deg) translateY(${lift}px);z-index:${i + 1}`,
    });
  }).join('');
  const energyOrbs = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<span class="orb ${i < c.energy ? 'full' : ''}"></span>`).join('');
  return `<section class="screen combat-screen">
    <div class="scene">
      <div class="shelves"></div>
      <div class="fighter player-side" data-fx-anchor="player">
        <div class="player-art">${playerArt()}</div>
        <div class="fighter-name">The Archivist</div>
        ${hpBar(run.hp, run.maxHp, 'player-hp')}
        ${statusChips(c, true)}
      </div>
      <div class="enemies">${enemies}</div>
      <div id="fx-layer">${fxLayer(run)}</div>
    </div>
    <div class="combat-log">${esc(run.log || '')}${targeting ? ' <b>Choose a target (Esc to cancel).</b>' : ''}</div>
    <div class="hand-row">
      <div class="pile draw-pile" title="Draw pile">${icon('book', 'ic-lg')}<span>${c.drawPile.length}</span><small>Draw</small></div>
      <div class="energy-box">
        <div class="energy-num">${c.energy}<small>/${c.maxEnergy}</small></div>
        <div class="orbs">${energyOrbs}</div>
        <small>Energy</small>
      </div>
      <div class="hand">${hand || '<div class="hand-empty">No cards in hand</div>'}</div>
      <div class="turn-box">
        <button class="end-turn" data-action="end-turn" ${c.busy || c.over ? 'disabled' : ''}>
          End turn<small>Enter</small></button>
        <div class="pile discard-pile" title="Discard pile">${icon('page', 'ic-lg')}<span>${c.discardPile.length}</span><small>Discard</small></div>
        <div class="pile exhaust-pile" title="Exhaust pile">${icon('smoke', 'ic-lg')}<span>${c.exhaustPile.length}</span><small>Exhaust</small></div>
      </div>
    </div>
  </section>`;
}

function rewardScreen(run) {
  const r = run.reward;
  const cards = r.cards.map((card) =>
    cardHtml(card, { data: `reward-card="${card.id}"` })).join('');
  const extras = [];
  if (r.gold) extras.push(`<div class="reward-line">${icon('coin', 'ic-md')} <b>${r.gold} gold</b> salvaged from the ashes</div>`);
  if (r.relic) extras.push(`<div class="reward-line relic-line">${icon(RELICS[r.relic].icon, 'ic-lg')}
    <span><b>${esc(RELICS[r.relic].name)}</b> — ${esc(RELICS[r.relic].text)}</span></div>`);
  if (r.potion) extras.push(`<div class="reward-line">${icon('flask', 'ic-md')}
    <span><b>${esc(POTIONS[r.potion].name)}</b> — ${esc(POTIONS[r.potion].text)}</span></div>`);
  return `<section class="screen panel-screen">
    <h2 class="screen-title">${r.title || 'The smoke clears…'}</h2>
    ${extras.join('')}
    ${r.cards.length ? `<p class="screen-sub">Add one page to your deck, or leave them all to burn.</p>
    <div class="choice-row">${cards}</div>` : ''}
    <button class="big-btn ghost" data-action="reward-skip">${r.cards.length ? 'Skip the cards' : 'Climb on'}</button>
  </section>`;
}

function restScreen(run) {
  const healAmt = Math.round(run.maxHp * 0.3) + (run.relics.includes('tea_cup') ? 12 : 0);
  if (run.ui?.mode === 'upgrade') return deckPicker(run, 'Choose a card to upgrade', 'upgrade');
  return `<section class="screen panel-screen">
    <h2 class="screen-title">${icon('fire', 'ic-lg')} A quiet landing</h2>
    <p class="screen-sub">A brazier, a bench, a moment where nothing is trying to catalogue you.
    HP ${run.hp}/${run.maxHp}.</p>
    <div class="choice-cards">
      <button class="choice-card" data-action="rest-heal">${icon('heart', 'ic-xl')}
        <b>Rest</b><span>Heal ${healAmt} HP</span></button>
      <button class="choice-card" data-action="rest-upgrade">${icon('quill', 'ic-xl')}
        <b>Annotate</b><span>Upgrade a card in your deck</span></button>
    </div>
  </section>`;
}

function deckPicker(run, title, mode) {
  const cards = run.deck.map((card) => {
    const dis = mode === 'upgrade' && card.upgraded;
    return cardHtml(card, { small: true, disabled: dis, data: `pick-card="${card.uid}"` });
  }).join('');
  return `<section class="screen panel-screen">
    <h2 class="screen-title">${esc(title)}</h2>
    <div class="deck-grid">${cards}</div>
    <button class="big-btn ghost" data-action="picker-cancel">Back</button>
  </section>`;
}

function shopScreen(run) {
  const s = run.shop;
  if (run.ui?.mode === 'remove') return deckPicker(run, 'Choose a card to remove forever', 'remove');
  const cards = s.cards.map((item, i) => item.sold
    ? '<div class="card small sold">Sold</div>'
    : cardHtml(item.card, { small: true, price: item.price, data: `shop-card="${i}"`,
        playable: run.gold >= item.price })).join('');
  const relic = s.relic && !s.relic.sold
    ? `<button class="shop-item" data-shop-relic="1" ${run.gold < s.relic.price ? 'disabled' : ''}>
        ${icon(RELICS[s.relic.id].icon, 'ic-xl')}<b>${esc(RELICS[s.relic.id].name)}</b>
        <span>${esc(RELICS[s.relic.id].text)}</span>
        <span class="card-price">${icon('coin', 'ic-sm')} ${s.relic.price}</span></button>`
    : '<div class="shop-item sold">Relic sold</div>';
  const potion = s.potion && !s.potion.sold
    ? `<button class="shop-item" data-shop-potion="1" ${run.gold < s.potion.price ? 'disabled' : ''}>
        ${icon('flask', 'ic-xl')}<b>${esc(POTIONS[s.potion.id].name)}</b>
        <span>${esc(POTIONS[s.potion.id].text)}</span>
        <span class="card-price">${icon('coin', 'ic-sm')} ${s.potion.price}</span></button>`
    : '<div class="shop-item sold">Potion sold</div>';
  return `<section class="screen panel-screen">
    <h2 class="screen-title">${icon('coin', 'ic-lg')} The Smuggler's Landing</h2>
    <p class="screen-sub">"Everything must go," says the smuggler. "The building is on fire."
    You carry <b>${run.gold} gold</b>.</p>
    <div class="choice-row">${cards}</div>
    <div class="choice-row">${relic}${potion}
      <button class="shop-item" data-action="shop-remove" ${s.removed || run.gold < 75 ? 'disabled' : ''}>
        ${icon('ink', 'ic-xl')}<b>Card removal</b>
        <span>${s.removed ? 'Already used here' : 'Remove one card from your deck forever'}</span>
        <span class="card-price">${icon('coin', 'ic-sm')} 75</span></button>
    </div>
    <button class="big-btn" data-action="to-map">Leave the shop</button>
  </section>`;
}

function eventScreen(run) {
  const ev = run.event;
  if (run.ui?.mode === 'upgrade') return deckPicker(run, 'Choose a card to upgrade', 'upgrade');
  if (run.ui?.mode === 'remove') return deckPicker(run, 'Choose a card to burn away', 'remove');
  return `<section class="screen panel-screen">
    <h2 class="screen-title">${icon('eye', 'ic-lg')} ${esc(ev.title)}</h2>
    <p class="event-text">${esc(ev.text)}</p>
    ${ev.result ? `<p class="event-result">${esc(ev.result)}</p>
      <button class="big-btn" data-action="to-map">Climb on</button>`
    : `<div class="choice-cards">${ev.choices.map((ch, i) =>
        `<button class="choice-card wide" data-event-choice="${i}">
          <b>${esc(ch.label)}</b><span>${esc(ch.hint)}</span></button>`).join('')}</div>`}
  </section>`;
}

function treasureScreen(run) {
  const r = run.reward;
  return `<section class="screen panel-screen">
    <h2 class="screen-title">${icon('chest', 'ic-lg')} A fireproof chest</h2>
    <p class="screen-sub">Inside, untouched by flame:</p>
    <div class="reward-line relic-line">${icon(RELICS[r.relic].icon, 'ic-xl')}
      <span><b>${esc(RELICS[r.relic].name)}</b> — ${esc(RELICS[r.relic].text)}</span></div>
    <button class="big-btn" data-action="treasure-take">Take it and climb</button>
  </section>`;
}

function endScreen(run, won) {
  const s = run.stats;
  const deckList = run.deck.map((card) =>
    `<span class="deck-chip rarity-${CARDS[card.id].rarity}">${esc(cardName(card))}</span>`).join('');
  return `<section class="screen panel-screen end-screen">
    <div class="title-flame">${icon(won ? 'crown' : 'smoke', 'ic-xl')}</div>
    <h2 class="screen-title">${won ? 'The fire goes out. The library remains.' : 'The catalogue claims another page.'}</h2>
    <p class="screen-sub">${won
      ? 'The Burning Index closes with a sigh of steam. Somewhere below, the first readers are already climbing.'
      : `You fell on floor ${currentRow(run) + 1}. The tower keeps your deck as a cautionary tale.`}</p>
    <div class="stats-grid">
      <div><b>${score(run)}</b><span>Score</span></div>
      <div><b>${s.fights}</b><span>Fights</span></div>
      <div><b>${s.elites}</b><span>Elites felled</span></div>
      <div><b>${s.kills}</b><span>Enemies banished</span></div>
      <div><b>${s.cardsPlayed}</b><span>Cards played</span></div>
      <div><b>${run.deck.length}</b><span>Cards in deck</span></div>
      <div><b>${run.relics.length}</b><span>Relics</span></div>
      <div><b>${Math.max(0, run.hp)}</b><span>HP left</span></div>
    </div>
    <h3>Your final deck</h3>
    <div class="deck-chips">${deckList}</div>
    <button class="big-btn" data-action="new-run">Climb again (new seed)</button>
  </section>`;
}

function overlay(run) {
  if (!run.overlay) return '';
  if (run.overlay === 'deck') {
    const sorted = [...run.deck].sort((a, b) =>
      CARDS[a.id].type.localeCompare(CARDS[b.id].type) || cardName(a).localeCompare(cardName(b)));
    return `<div class="overlay" data-action="close-overlay"><div class="overlay-box" >
      <h2>Your deck (${run.deck.length} cards)</h2>
      <div class="deck-grid">${sorted.map((c) => cardHtml(c, { small: true })).join('')}</div>
      <button class="big-btn" data-action="close-overlay">Close</button></div></div>`;
  }
  return `<div class="overlay" data-action="close-overlay"><div class="overlay-box help-box">
    <h2>How to play</h2>
    <ul>
      <li><b>Goal:</b> climb 9 floors and defeat The Burning Index. Death ends the run.</li>
      <li><b>Combat:</b> each turn you draw 5 cards and gain 3 Energy. Click a card,
        then click its target. <b>1–9</b> select cards, <b>Enter</b> ends the turn, <b>Esc</b> cancels.</li>
      <li><b>Intents:</b> the bubble above each enemy is exactly what it will do next.</li>
      <li><b>Block</b> absorbs damage and fades at the start of your turn.</li>
      <li><b>Smolder</b> burns an enemy at the start of its turn, then fades by 1.
        Stack it early; Fan the Flames spreads it.</li>
      <li><b>Weak</b> = deals 25% less damage. <b>Vulnerable</b> = takes 50% more.
        <b>Strength</b> adds damage to every hit.</li>
      <li><b>The map:</b> elites drop relics, rests heal or upgrade, shops sell and
        remove cards, strange rooms are gambles. Route choice is half the game.</li>
      <li><b>Potions</b> (top bar) can be drunk any time in combat.</li>
    </ul>
    <button class="big-btn" data-action="close-overlay">Close</button></div></div>`;
}

export function render(run, root) {
  const screens = {
    title: titleScreen, map: mapScreen, combat: combatScreen, reward: rewardScreen,
    rest: restScreen, shop: shopScreen, event: eventScreen, treasure: treasureScreen,
    victory: (r) => endScreen(r, true), defeat: (r) => endScreen(r, false),
  };
  root.innerHTML = topBar(run) + (screens[run.screen] || titleScreen)(run) + overlay(run);
  positionFx(root);
}

function positionFx(root) {
  for (const el of root.querySelectorAll('.fx')) {
    const target = el.dataset.fxTarget;
    const anchor = target === 'player'
      ? root.querySelector('[data-fx-anchor="player"]')
      : root.querySelector(`[data-enemy="${target}"]`);
    const layer = root.querySelector('#fx-layer');
    if (!anchor || !layer) { el.remove(); continue; }
    const a = anchor.getBoundingClientRect();
    const l = layer.getBoundingClientRect();
    const i = Number(el.style.getPropertyValue('--fxi')) || 0;
    el.style.left = `${a.left - l.left + a.width / 2 + (i % 3 - 1) * 34}px`;
    el.style.top = `${a.top - l.top + 26 + (i % 2) * 24}px`;
  }
}
