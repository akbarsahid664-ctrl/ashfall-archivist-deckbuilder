// Card pool for Ashfall Archivist. Every card is data: cost, target and a
// small effect record the combat engine interprets, so new cards are rows,
// not code. `v` holds the numbers the text prints; `up` overrides them when
// the card is upgraded at a rest site or by an event.
export const CARDS = {
  // ---- starter deck ----
  strike: { name: 'Ember Strike', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', icon: 'sword',
    v: { dmg: 6 }, up: { dmg: 9 }, fx: { dmg: 'dmg' }, text: (v) => `Deal ${v.dmg} damage.` },
  guard: { name: 'Parchment Guard', cost: 1, type: 'skill', rarity: 'starter', target: 'self', icon: 'shield',
    v: { block: 5 }, up: { block: 8 }, fx: { block: 'block' }, text: (v) => `Gain ${v.block} Block.` },
  kindle: { name: 'Kindle', cost: 1, type: 'skill', rarity: 'starter', target: 'enemy', icon: 'flame',
    v: { smolder: 3 }, up: { smolder: 5 }, fx: { smolder: 'smolder' },
    text: (v) => `Apply ${v.smolder} Smolder. Smolder burns at the start of its turn, then fades by 1.` },

  // ---- common ----
  ember_lash: { name: 'Ember Lash', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'lash',
    v: { dmg: 4, hits: 2 }, up: { dmg: 5 }, fx: { dmg: 'dmg', hits: 'hits' },
    text: (v) => `Deal ${v.dmg} damage ${v.hits} times.` },
  spark_notes: { name: 'Spark Notes', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'spark',
    v: { dmg: 3, draw: 1 }, up: { dmg: 5 }, fx: { dmg: 'dmg', draw: 'draw' },
    text: (v) => `Deal ${v.dmg} damage. Draw ${v.draw} card.` },
  kindling: { name: 'Kindling', cost: 0, type: 'attack', rarity: 'common', target: 'enemy', icon: 'twig',
    v: { dmg: 3, bonus: 4 }, up: { dmg: 4, bonus: 6 }, fx: { dmg: 'dmg', smolderBonus: 'bonus' },
    text: (v) => `Deal ${v.dmg} damage. If the enemy is Smoldering, deal ${v.bonus} more.` },
  heavy_tome: { name: 'Heavy Tome', cost: 2, type: 'attack', rarity: 'common', target: 'enemy', icon: 'book',
    v: { dmg: 14 }, up: { dmg: 19 }, fx: { dmg: 'dmg' }, text: (v) => `Deal ${v.dmg} damage. It is a very heavy book.` },
  ash_shield: { name: 'Ash Shield', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: 'shield',
    v: { block: 8 }, up: { block: 11 }, fx: { block: 'block' }, text: (v) => `Gain ${v.block} Block.` },
  footnote: { name: 'Footnote', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: 'quill',
    v: { draw: 2 }, up: { draw: 3 }, fx: { draw: 'draw' }, text: (v) => `Draw ${v.draw} cards.` },
  bookmark: { name: 'Bookmark', cost: 0, type: 'skill', rarity: 'common', target: 'self', icon: 'ribbon',
    v: { energy: 1 }, up: { energy: 1, draw: 1 }, fx: { energy: 'energy', draw: 'draw', exhaustSelf: true },
    text: (v) => `Gain ${v.energy} Energy.${v.draw ? ` Draw ${v.draw} card.` : ''} Exhaust.` },
  wax_seal: { name: 'Wax Seal', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', icon: 'seal',
    v: { weak: 2, vuln: 1 }, up: { weak: 2, vuln: 2 }, fx: { weak: 'weak', vuln: 'vuln' },
    text: (v) => `Apply ${v.weak} Weak and ${v.vuln} Vulnerable.` },
  candle_snuffer: { name: 'Candle Snuffer', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'bell',
    v: { dmg: 7, weak: 1 }, up: { dmg: 10 }, fx: { dmg: 'dmg', weak: 'weak' },
    text: (v) => `Deal ${v.dmg} damage. Apply ${v.weak} Weak.` },
  smokescreen: { name: 'Smokescreen', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: 'smoke',
    v: { block: 6, weakAll: 1 }, up: { block: 9 }, fx: { block: 'block', weakAll: 'weakAll' },
    text: (v) => `Gain ${v.block} Block. ALL enemies gain ${v.weakAll} Weak.` },

  // ---- uncommon ----
  paper_storm: { name: 'Paper Storm', cost: 1, type: 'attack', rarity: 'uncommon', target: 'all', icon: 'storm',
    v: { dmg: 5 }, up: { dmg: 7 }, fx: { dmg: 'dmg' }, text: (v) => `Deal ${v.dmg} damage to ALL enemies.` },
  ignite: { name: 'Ignite', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy', icon: 'flame',
    v: { smolder: 5, draw: 1 }, up: { smolder: 7 }, fx: { smolder: 'smolder', draw: 'draw' },
    text: (v) => `Apply ${v.smolder} Smolder. Draw ${v.draw} card.` },
  fan_flames: { name: 'Fan the Flames', cost: 0, type: 'skill', rarity: 'uncommon', target: 'all', icon: 'fan',
    v: { smolderAll: 2 }, up: { smolderAll: 3 }, fx: { smolderAll: 'smolderAll' },
    text: (v) => `ALL enemies gain ${v.smolderAll} Smolder.` },
  marginalia: { name: 'Marginalia', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'quill',
    v: { draw: 2 }, up: { draw: 3 }, fx: { draw: 'draw', exhaustSelf: true },
    text: (v) => `Draw ${v.draw} cards. Exhaust.` },
  redaction: { name: 'Redaction', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'ink',
    v: { block: 7 }, up: { block: 10 }, fx: { block: 'block', exhaustRandom: true },
    text: (v) => `Gain ${v.block} Block. Exhaust a random card in your hand.` },
  bibliography: { name: 'Bibliography', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'book',
    v: { cap: 12 }, up: { cap: 16 }, fx: { blockPerDiscard: 'cap' },
    text: (v) => `Gain Block equal to the cards in your discard pile (max ${v.cap}).` },
  binding: { name: 'Leather Binding', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', icon: 'book',
    v: { block: 3 }, up: { block: 4 }, fx: { power: 'binding' },
    text: (v) => `At the start of your turn, gain ${v.block} Block.` },
  furnace_heart: { name: 'Furnace Heart', cost: 2, type: 'power', rarity: 'uncommon', target: 'self', icon: 'heart',
    v: { str: 2 }, up: { str: 3 }, fx: { power: 'furnace' },
    text: (v) => `Gain ${v.str} Strength. Your attacks deal that much more damage.` },
  second_draft: { name: 'Second Draft', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'quill',
    v: { draw: 1 }, up: { draw: 2 }, fx: { upgradeHand: true, draw: 'draw' },
    text: (v) => `Upgrade a random card in your hand for this combat. Draw ${v.draw} card.` },
  ledger_strike: { name: 'Ledger Strike', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'coin',
    v: { dmg: 5 }, up: { dmg: 7 }, fx: { dmg: 'dmg', goldBonus: true },
    text: (v) => `Deal ${v.dmg} damage, plus 1 for every 15 gold you carry (max +6).` },

  // ---- rare ----
  pyre: { name: 'Pyre', cost: 3, type: 'attack', rarity: 'rare', target: 'enemy', icon: 'flame',
    v: { dmg: 20, smolder: 4 }, up: { dmg: 26, smolder: 6 }, fx: { dmg: 'dmg', smolder: 'smolder' },
    text: (v) => `Deal ${v.dmg} damage. Apply ${v.smolder} Smolder.` },
  chapter_break: { name: 'Chapter Break', cost: 2, type: 'attack', rarity: 'rare', target: 'all', icon: 'storm',
    v: { dmg: 11 }, up: { dmg: 15 }, fx: { dmg: 'dmg', exhaustSelf: true },
    text: (v) => `Deal ${v.dmg} damage to ALL enemies. Exhaust.` },
  index_power: { name: 'Living Index', cost: 2, type: 'power', rarity: 'rare', target: 'self', icon: 'eye',
    v: { draw: 1 }, up: { cost: 1 }, fx: { power: 'index' },
    text: (v) => `At the start of your turn, draw ${v.draw} extra card.` },
  inferno_index: { name: 'Inferno Index', cost: 2, type: 'power', rarity: 'rare', target: 'self', icon: 'flame',
    v: {}, up: { cost: 1 }, fx: { power: 'inferno' },
    text: () => `Smolder on enemies burns twice each turn.` },
  last_page: { name: 'The Last Page', cost: 0, type: 'attack', rarity: 'rare', target: 'enemy', icon: 'page',
    v: { dmg: 4, per: 3 }, up: { dmg: 6, per: 4 }, fx: { dmg: 'dmg', exhaustBonus: 'per', exhaustSelf: true },
    text: (v) => `Deal ${v.dmg} damage, plus ${v.per} for each card in your exhaust pile. Exhaust.` },
};

let uid = 1;
export function makeCard(id, upgraded = false) {
  return { uid: uid++, id, upgraded };
}
export function cardDef(card) { return CARDS[card.id]; }
export function cardValues(card) {
  const d = CARDS[card.id];
  return card.upgraded ? { ...d.v, ...(d.up || {}) } : { ...d.v };
}
export function cardCost(card) {
  const d = CARDS[card.id];
  const v = cardValues(card);
  return v.cost !== undefined ? v.cost : d.cost;
}
export function cardName(card) {
  return CARDS[card.id].name + (card.upgraded ? '+' : '');
}
export function cardText(card) {
  return CARDS[card.id].text(cardValues(card));
}
export function starterDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push(makeCard('strike'));
  for (let i = 0; i < 4; i++) deck.push(makeCard('guard'));
  deck.push(makeCard('kindle'));
  return deck;
}
export function rewardPool(rng, count, ownedIds) {
  const byRarity = { common: [], uncommon: [], rare: [] };
  for (const [id, d] of Object.entries(CARDS)) {
    if (byRarity[d.rarity]) byRarity[d.rarity].push(id);
  }
  const chosen = [];
  let guard = 0;
  while (chosen.length < count && guard++ < 200) {
    const rarity = rng.weighted([['common', 60], ['uncommon', 32], ['rare', 8]]);
    const id = rng.pick(byRarity[rarity]);
    if (!chosen.includes(id)) chosen.push(id);
  }
  return chosen;
}
