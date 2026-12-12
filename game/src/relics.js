// Relics: passive keepsakes found in treasure rooms, shops and elite
// fights. Hooks are read by combat.js / state.js at fixed points.
export const RELICS = {
  ember_lens: { name: 'Ember Lens', icon: 'lens', text: 'The first Attack you play each turn deals 3 more damage.' },
  iron_bookmark: { name: 'Iron Bookmark', icon: 'ribbon', text: 'Start each combat with 6 Block.' },
  wax_candle: { name: 'Wax Candle', icon: 'candle', text: 'Gain 1 extra Energy on your first turn of each combat.' },
  ash_pouch: { name: 'Ash Pouch', icon: 'pouch', text: 'Whenever you apply Smolder, apply 1 more.' },
  sturdy_spine: { name: 'Sturdy Spine', icon: 'book', text: '+10 Max HP, and heal 10 now.' },
  golden_quill: { name: 'Golden Quill', icon: 'quill', text: 'Gain 25% more gold from fights.' },
  paper_crane: { name: 'Paper Crane', icon: 'crane', text: 'Draw 1 extra card on your first turn of each combat.' },
  soot_charm: { name: 'Soot Charm', icon: 'seal', text: 'Whenever an enemy hits you, it takes 2 damage.' },
  tea_cup: { name: 'Chipped Tea Cup', icon: 'cup', text: 'Resting heals 12 more HP.' },
  brass_key: { name: 'Brass Key', icon: 'key', text: 'Start each combat with 1 Strength.' },
};
export function relicChoices(rng, owned, count = 1) {
  const pool = Object.keys(RELICS).filter((id) => !owned.includes(id));
  rng.shuffle(pool);
  return pool.slice(0, count);
}

export const POTIONS = {
  fire_flask: { name: 'Fire Flask', icon: 'flask', target: 'enemy', text: 'Deal 12 damage to an enemy.' },
  ward_tonic: { name: 'Ward Tonic', icon: 'flask', target: 'self', text: 'Gain 12 Block.' },
  vigor_draught: { name: 'Vigor Draught', icon: 'flask', target: 'self', text: 'Gain 2 Energy this turn.' },
  mending_ink: { name: 'Mending Ink', icon: 'flask', target: 'self', text: 'Heal 15 HP.' },
};
