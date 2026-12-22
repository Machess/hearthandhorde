export const ITEMS = {
  fish:{name:'Trout',from:'Reel in a bite at the village pier.'},
  rimeglass: {name:'Rimeglass', from:'Defeat Skeld Pass bosses or mine glowing seams inside their portals with gobsteel tools.'},
  gold: { name: 'Gold' },
  wood: { name: 'Wood', from: 'Cut down trees' }, stone: { name: 'Stone', from: 'Mine rocks' },
  herb: { name: 'Frostmint', from: 'Pick in Forest Valley' }, berry: { name: 'Redberries', from: 'Pick in Forest Valley' }, mushroom: { name: 'Capshroom', from: 'Pick in Forest Valley' },
  meat: { name: 'Raw meat', from: 'Boars and wolves' }, hide: { name: 'Hide', from: 'Boars and wolves' }, fang: { name: 'Fang', from: 'Wolves and boars' },
  jelly: { name: 'Slime jelly', from: 'Moss slimes' }, scrap: { name: 'Goblin scrap', from: 'Goblins' }, heartwood: { name: 'Living heartwood', from: 'Gather glowing trees in Forest Valley portals' }, tusk: { name: 'Mossjaw tusk', from: 'Mossjaw, boss of Forest Valley' },
  bark: { name: 'Ancient bark', from: 'Dead trees in Gloomfen' }, bogiron: { name: 'Bog iron', from: 'Iron nodes inside Gloomfen portals (needs gobsteel tools)' }, glowcap: { name: 'Glowcap', from: 'Pick in Gloomfen' },
  toadleg: { name: 'Toad leg', from: 'Fen toads' }, bone: { name: 'Old bone', from: 'Fen skeletons' }, essence: { name: 'Wisp essence', from: 'Wisps' }, crown: { name: 'Mire crown', from: 'Mire Mother, boss of Gloomfen' },
  sunroot: { name: 'Sunroot', from: 'Grow in the garden' }, pepper: { name: 'Emberpepper', from: 'Grow in the garden' }, moonpetal: { name: 'Moonpetal', from: 'Grow in the garden, level 2' },
};
export const PLANTS = ['herb', 'berry', 'mushroom', 'glowcap', 'sunroot', 'pepper', 'moonpetal'];

export const CLASSES = {
  wanderer:{name:'Wanderer',color:'#eac082',hp:75,speed:4.95,armor:0,start:['stick'],blurb:'A traveller with a sturdy branch. Recover the weapons hidden in three forest camps.',traits:['Close combat'],how:'Start a journey'},
  warrior: { name: 'Warrior', color: '#e0705c', hp: 130, speed: 4.7, armor: 8, block: .25, start: ['sword'], blurb: 'Every third swing hits all around you and restores 3 HP. Blocking readies an immediate counter.', traits: ['Melee', 'High armour', 'Blocks hits'],
    how: 'Recover the lost weapons or rebuild the Blacksmith' },
  ranger: { name: 'Ranger', color: '#93c46a', hp: 90, speed: 5.4, armor: 2, crit: .08, start: ['bow'], blurb: 'Keep your distance. Arrows hit harder past 5 metres. Extra arrows spread damage across a group.', traits: ['Ranged', 'Hunting bow', 'Fast'],
    how: 'Recover the lost weapons or rebuild the Blacksmith' },
  wizard: { name: 'Wizard', color: '#a99bff', hp: 80, speed: 4.9, armor: 0, might: .12, start: ['bolt', 'imp'], blurb: 'Fragile, but his magic and summoned imp hit hard.', traits: ['Ranged magic', 'Summons', 'Fragile'],
    how: 'Rebuild the wizard tower' },
  druid: { name: 'Druid', color: '#c3cf5a', hp: 105, speed: 4.9, armor: 3, regen: .7, start: ['thorn', 'bear'], blurb: 'Heals slowly all the time and fights beside a bear.', traits: ['Nature magic', 'Medium healing', 'Bear companion'],
    how: 'Gather plants' },
  priest: { name: 'Priest', color: '#f2d06a', hp: 110, speed: 4.7, armor: 5, start: ['mace', 'spirit'], pulse: .07, blurb: 'A holy mace, a guardian spirit and the strongest healing.', traits: ['Holy melee', 'Strong healing', 'Spirit companion'],
    how: 'Feed people at the inn' },
};
export const DRUID_GOAL = 60, PRIEST_GOAL = 15;

// lv[] entries apply in order: {t: text, x: multiply, p: add}
export const WEAPONS = {
  stick:{name:'Wooden stick',cls:'wanderer',kind:'arc',d:'Sweep a branch in front of you.',s:{dmg:5,cd:.83,range:2.45,count:1,knock:3},lv:[{t:'Longer reach',p:{range:.25}},{t:'Firmer grip · +1 damage',p:{dmg:1}},{t:'Swing faster',x:{cd:.9}},{t:'Wide swing',p:{range:.35}}]},
  sword: { name: 'Broadsword', icon: 'w_sword', cls: 'warrior', kind: 'arc', d: 'Cleaves the nearest enemies.', s: { dmg: 14, cd: .84, range: 3.6, count: 1, knock: 4 },
    lv: [{ t: '+20% damage', x: { dmg: 1.2 } }, { t: 'Longer reach', p: { range: .8 } }, { t: 'Also swings behind you', p: { count: 1 } }, { t: '+25% damage, faster swings', x: { dmg: 1.25, cd: .9 } }], evo: { need: 'vigor', name: 'Jotun cleaver', t: 'Huge swings that heal you', x: { dmg: 1.6 }, p: { range: 1, leech: 1 } } },
  bow: { name: 'Hunting bow', icon: 'w_bow', cls: 'ranger', kind: 'shot', model: 'arrow', d: 'Fires arrows at the nearest enemy.', s: { dmg: 9, cd: .86, range: 8, count: 1, pierce: 0, speed: 20, spread: .16, knock: 2 },
    lv: [{ t: 'Extra arrow for another target', p: { count: 1 } }, { t: '+20% damage, arrows pierce', x: { dmg: 1.2 }, p: { pierce: 1 } }, { t: 'Extra arrow for another target', p: { count: 1 } }, { t: 'Shoots 25% faster', x: { cd: .75 } }], evo: { need: 'keen', name: 'Valkyrie longbow', t: 'Two extra arrows pierce whole lines', x: { dmg: 1.35 }, p: { count: 2, pierce: 4 } } },
  bolt: { name: 'Arcane bolt', icon: 'w_bolt', cls: 'wizard', kind: 'shot', model: 'bolt', d: 'A seeking bolt of magic.', s: { dmg: 12, cd: .88, range: 9, count: 1, pierce: 0, speed: 13, homing: 7, spread: .5, knock: 2 },
    lv: [{ t: '+35% damage', x: { dmg: 1.35 } }, { t: '+1 bolt', p: { count: 1 } }, { t: 'Bolts explode', p: { boom: 1.5 } }, { t: '+1 bolt', p: { count: 1 } }], evo: { need: 'haste', name: 'Starfall staff', t: 'A storm of exploding bolts', x: { dmg: 1.3, cd: .7 }, p: { count: 2, boom: .5 } } },
  thorn: { name: 'Thornlash', icon: 'w_thorn', cls: 'druid', kind: 'spikes', model: 'thorn', d: 'Thorns erupt in a line and slow enemies.', s: { dmg: 16, cd: 1.1, range: 7, count: 1, slow: .5, area: 1, knock: 1 },
    lv: [{ t: '+35% damage', x: { dmg: 1.35 } }, { t: '+1 line of thorns', p: { count: 1 } }, { t: 'Longer and wider thorns', p: { range: 2, area: .3 } }, { t: '+1 line, faster', p: { count: 1 }, x: { cd: .85 } }], evo: { need: 'regrowth', name: 'Wrath of the old grove', t: 'Thorns in every direction that heal you', x: { dmg: 1.3 }, p: { count: 3, leech: .5 } } },
  mace: { name: 'Dawn mace', icon: 'w_mace', cls: 'priest', kind: 'slam', d: 'Slams the ground with holy light.', s: { dmg: 20, cd: 1.05, range: 2.1, area: 2.2, count: 1, knock: 4, leech: .6 },
    lv: [{ t: '+35% damage', x: { dmg: 1.35 } }, { t: 'Larger impact', p: { area: .7 } }, { t: 'Strikes twice', p: { count: 1 } }, { t: '+40% damage, more healing', x: { dmg: 1.4 }, p: { leech: .6 } }], evo: { need: 'guard', name: 'Hammer of noon', t: 'Earth-shaking blows of light', x: { dmg: 1.5 }, p: { area: 1.1, leech: .6 } } },
  wolf: { name: 'Wolf companion', icon: 'petwolf', cls: 'ranger', kind: 'summon', ally: 'petwolf', d: 'A loyal wolf that bites and distracts.', s: { dmg: 13, cd: .7, count: 1, speed: 8 }, lv: [{ t: '+50% bite damage', x: { dmg: 1.5 } }, { t: 'A second wolf joins', p: { count: 1 } }, { t: 'Bites 30% faster', x: { cd: .7 } }, { t: '+60% bite damage', x: { dmg: 1.6 } }] },
  imp: { name: 'Ember imp', icon: 'imp', cls: 'wizard', kind: 'summon', ally: 'imp', d: 'A summoned imp that throws fire.', s: { dmg: 10, cd: 1, count: 1, speed: 6, ranged: 8 }, lv: [{ t: '+50% fire damage', x: { dmg: 1.5 } }, { t: 'Summon a second imp', p: { count: 1 } }, { t: 'Throws 30% faster', x: { cd: .7 } }, { t: 'Summon a third imp', p: { count: 1 } }] },
  bear: { name: 'Bear companion', icon: 'bear', cls: 'druid', kind: 'summon', ally: 'bear', d: 'Slow, huge, and fond of you.', s: { dmg: 24, cd: 1.2, count: 1, speed: 5.4, area: 1.7, knock: 5 }, lv: [{ t: '+50% swipe damage', x: { dmg: 1.5 } }, { t: 'Wider swipes', p: { area: .8 } }, { t: 'Swipes 30% faster', x: { cd: .7 } }, { t: 'A second bear joins', p: { count: 1 } }] },
  spirit: { name: 'Guardian spirit', icon: 'spirit', cls: 'priest', kind: 'summon', ally: 'spirit', d: 'An ancestor who fights at your side.', s: { dmg: 18, cd: .9, count: 1, speed: 7, area: 1.2, knock: 3 }, lv: [{ t: '+50% damage', x: { dmg: 1.5 } }, { t: 'Strikes 30% faster', x: { cd: .7 } }, { t: 'A second spirit answers', p: { count: 1 } }, { t: '+60% damage', x: { dmg: 1.6 } }] },
  axe: { name: 'Returning axe', icon: 'w_axe', kind: 'boomerang', model: 'axe', d: 'Flies out, hits everything, comes back.', s: { dmg: 13, cd: 1.7, range: 7, count: 1, speed: 13, area: .9, knock: 3 }, lv: [{ t: '+1 axe', p: { count: 1 } }, { t: '+40% damage', x: { dmg: 1.4 } }, { t: '+1 axe', p: { count: 1 } }, { t: 'Throws faster and farther', x: { cd: .75 }, p: { range: 2 } }], evo: { need: 'might', name: 'Stormcaller axes', t: 'A wheel of axes in all directions', x: { dmg: 1.4 }, p: { count: 3, area: .3 } } },
  shield: { name: 'Rune shields', icon: 'w_shield', kind: 'orbit', model: 'runeshield', d: 'Shields circle you and batter enemies.', s: { dmg: 10, cd: .5, count: 2, range: 2.5, speed: 2.7, knock: 5 }, lv: [{ t: '+1 shield', p: { count: 1 } }, { t: '+40% damage', x: { dmg: 1.4 } }, { t: '+1 shield, wider circle', p: { count: 1, range: .5 } }, { t: 'Spin 35% faster', x: { speed: 1.35 } }], evo: { need: 'reach', name: 'Wall of the ancestors', t: 'A spinning wall of shields', x: { dmg: 1.6 }, p: { count: 3, range: .5 } } },
  aura: { name: 'Ember ring', icon: 'w_aura', kind: 'aura', d: 'Burns everything close to you.', s: { dmg: 5, cd: .45, area: 2.5 }, lv: [{ t: '+40% damage', x: { dmg: 1.4 } }, { t: 'Wider ring', p: { area: .7 } }, { t: '+40% damage', x: { dmg: 1.4 } }, { t: 'Wider, hotter ring', p: { area: .6 }, x: { dmg: 1.3 } }], evo: { need: 'regrowth', name: 'Hearthfire', t: 'The ring heals you with every enemy it burns', x: { dmg: 1.5 }, p: { area: .5, leech: .12 } } },
  fireball: { name: 'Fireball', icon: 'w_fireball', research: 'fireball', kind: 'lob', model: 'fireball', d: 'Lobs fire that explodes on impact.', s: { dmg: 30, cd: 2.1, range: 9, count: 1, area: 2.1, knock: 5 }, lv: [{ t: '+40% damage', x: { dmg: 1.4 } }, { t: 'Bigger explosion', p: { area: .7 } }, { t: '+1 fireball', p: { count: 1 } }, { t: 'Casts 30% faster', x: { cd: .7 } }], evo: { need: 'might', name: 'Muspel rain', t: 'A barrage of fire', x: { dmg: 1.3 }, p: { count: 2, area: .5 } } },
  frost: { name: 'Frost nova', icon: 'w_frost', research: 'frost', kind: 'nova', d: 'A ring of ice that freezes enemies.', s: { dmg: 14, cd: 4, area: 4, freeze: 1.2 }, lv: [{ t: '+50% damage', x: { dmg: 1.5 } }, { t: 'Wider ring', p: { area: 1 } }, { t: 'Freezes longer', p: { freeze: .8 } }, { t: 'Casts 30% faster', x: { cd: .7 } }] },
  storm: { name: 'Storm call', icon: 'w_storm', research: 'storm', kind: 'strike', d: 'Lightning strikes random enemies.', s: { dmg: 26, cd: 1.6, count: 1, area: 1.3 }, lv: [{ t: '+1 strike', p: { count: 1 } }, { t: '+40% damage', x: { dmg: 1.4 } }, { t: '+1 strike', p: { count: 1 } }, { t: '+1 strike, larger', p: { count: 1, area: .5 } }], evo: { need: 'haste', name: 'Wrath of the sky', t: 'The storm never stops', x: { cd: .5, dmg: 1.2 } } },
  bones: { name: 'Raise boneguard', icon: 'w_bones', research: 'bones', kind: 'summon', ally: 'boneguard', d: 'Fallen warriors rise to fight for you.', s: { dmg: 12, cd: .8, count: 2, speed: 6, area: 1 }, lv: [{ t: '+1 boneguard', p: { count: 1 } }, { t: '+50% damage', x: { dmg: 1.5 } }, { t: '+1 boneguard', p: { count: 1 } }, { t: '+50% damage', x: { dmg: 1.5 } }] },
  moon: { name: 'Wandering moon', icon: 'w_moon', research: 'moon', kind: 'shot', model: 'i_w_moon', d: 'A slow moon that drifts through the horde.', s: { dmg: 16, cd: 3.2, range: 14, count: 1, pierce: 99, speed: 4.5, homing: 1.6, area: 1.2, spread: 1.4, knock: 2, life: 5 }, lv: [{ t: '+40% damage', x: { dmg: 1.4 } }, { t: '+1 moon', p: { count: 1 } }, { t: 'Larger moons', p: { area: .5 } }, { t: '+40% damage', x: { dmg: 1.4 } }] },
};

export const PASSIVES = {
  might: { name: 'Might', icon: 's_might', t: '+8% damage', p: { might: .08 } }, haste: { name: 'Haste', icon: 's_haste', t: 'Attack 6% faster', p: { haste: .06 } },
  vigor: { name: 'Vigor', icon: 's_vigor', t: '+22 max health', p: { hp: 22 } }, guard: { name: 'Guard', icon: 's_guard', t: '+4 armour', p: { armor: 4 } },
  boots: { name: 'Swift boots', icon: 's_boots', t: '+8% move speed, +2% dodge chance', p: { speed: .08 } }, magnet: { name: 'Lodestone', icon: 's_magnet', t: '+35% pickup range', p: { magnet: .35 } },
  regrowth: { name: 'Regrowth', icon: 's_regrowth', t: 'Heal 0.6 health a second', p: { regen: .6 } }, reach: { name: 'Reach', icon: 's_reach', t: '+12% attack size', p: { area: .12 } },
  keen: { name: 'Keen eye', icon: 's_keen', t: '+5% critical chance', p: { crit: .05 } }, wisdom: { name: 'Wisdom', icon: 's_wisdom', t: '+12% experience', p: { xp: .12 } },
};

// ai: hop, chase, charge, ranged, boss
export const MONSTERS = {
  slime: { name: 'Moss slime', model: 'slime', hp: 13, dmg: 6, speed: 2.2, r: .45, ai: 'hop', xp: 1, color: '#c77be4', drops: [['jelly', .2]] },
  twigling: { name: 'Twigling', model: 'twigling', hp: 19, dmg: 7, speed: 2.7, r: .4, ai: 'chase', xp: 1, color: '#a9814f', drops: [['heartwood', .1], ['wood', .1]] },
  boar: { name: 'Tusk boar', model: 'boar', hp: 40, dmg: 13, speed: 2.5, r: .6, ai: 'charge', xp: 3, color: '#9a6a42', heavy: 2, drops: [['meat', .36], ['hide', .24], ['fang', .08]] },
  wolf: { name: 'Grey wolf', model: 'wolf', hp: 28, dmg: 9, speed: 4.3, r: .5, ai: 'chase', xp: 2, color: '#8f979f', drops: [['meat', .1], ['hide', .1], ['fang', .16]] },
  goblin: { name: 'Goblin', model: 'goblin', hp: 46, dmg: 11, speed: 3.1, r: .42, ai: 'chase', xp: 3, s: .86, color: '#93b55a', drops: [['scrap', .17], ['gold', .25, 1, 3]] },
  slinger: { name: 'Spear goblin', model: 'slinger', hp: 34, dmg: 11, speed: 2.8, r: .42, ai: 'ranged', shot: 'spear', xp: 3, s: .86, color: '#8fae55', drops: [['scrap', .17], ['gold', .25, 1, 3]] },
  brute: { name: 'Goblin brute', model: 'brute', hp: 480, dmg: 20, speed: 2.5, r: .95, ai: 'chase', smash: 1, xp: 25, s: .95, heavy: 6, elite: 1, color: '#93b55a', drops: [['scrap', 1, 4, 6], ['hide', 1, 2, 3], ['gold', 1, 12, 20], ['heartwood', 1, 2, 3]] },
  mossjaw: { name: 'Mossjaw the Old', model: 'mossjaw', hp: 3900, dmg: 25, speed: 2.5, r: 1.9, ai: 'boss', xp: 120, s: 1.65, heavy: 99, boss: 1, color: '#86a545', adds: 'twigling', moves: ['slam', 'charge', 'summon', 'slam'], drops: [['tusk', 1, 2, 2], ['gold', 1, 80, 110], ['heartwood', 1, 5, 7], ['hide', 1, 4, 6], ['scrap', 1, 5, 7]] },
  bogling: { name: 'Bogling', model: 'bogling', hp: 72, dmg: 15, speed: 3, r: .44, ai: 'chase', xp: 4, color: '#7fb0a6', drops: [['jelly', .1], ['bark', .07], ['gold', .2, 1, 4]] },
  toad: { name: 'Fen toad', model: 'toad', hp: 110, dmg: 19, speed: 3.6, r: .62, ai: 'hop', xp: 4, heavy: 1.6, color: '#e0a048', drops: [['toadleg', .28]] },
  wisp: { name: 'Wisp', model: 'wisp', hp: 60, dmg: 15, speed: 3.1, r: .4, ai: 'ranged', shot: 'spit', xp: 4, fly: 1, color: '#8ef0d8', drops: [['essence', .32]] },
  skeleton: { name: 'Fen skeleton', model: 'skeleton', hp: 130, dmg: 20, speed: 3.4, r: .44, ai: 'chase', xp: 5, color: '#ddd4b8', drops: [['bone', .2], ['gold', .2, 2, 5]] },
  fenbrute: { name: 'Drowned troll', model: 'fenbrute', hp: 1500, dmg: 30, speed: 2.8, r: 1.05, ai: 'chase', smash: 1, xp: 50, s: 1.1, heavy: 6, elite: 1, color: '#7fb0a6', drops: [['bogiron', 1, 3, 5], ['bone', 1, 3, 5], ['essence', 1, 2, 4], ['gold', 1, 30, 45]] },
  miremother: { name: 'The Mire Mother', model: 'miremother', hp: 13000, dmg: 34, speed: 2.4, r: 2.5, ai: 'boss', xp: 240, s: 1.35, heavy: 99, boss: 1, color: '#95a84a', adds: 'toad', moves: ['spit', 'leap', 'summon', 'spit', 'slam'], drops: [['crown', 1, 2, 2], ['gold', 1, 220, 280], ['bogiron', 1, 6, 9], ['essence', 1, 6, 8], ['glowcap', 1, 5, 7]] },
};

// waves: [from s, to s, monster, spawns per second at start, at end]
export const MAPS = {
  forest: {
    name: 'Forest Valley', danger: 1, boss: 'mossjaw', bossAt: 360, eventAt: 200, hpGrow: .16,
    blurb: 'The old hunting woods outside the walls. Timber, stone and everything needed to raise the village again.',
    waves: [[0, 90, 'slime', .55, 1.3], [20, 150, 'twigling', .25, 1.2], [60, 240, 'boar', .12, .4], [110, 300, 'wolf', .3, .9], [120, 230, 'slime', 1.1, 1.6], [160, 360, 'goblin', .3, 1.2], [210, 420, 'slinger', .15, .55], [200, 360, 'twigling', .8, 1.6], [260, 420, 'slime', 1, 1.8], [360, 900, 'goblin', 1, 3], [360, 900, 'wolf', .8, 3]],
    rings: [[75, 'slime', 16], [140, 'twigling', 20], [220, 'wolf', 14], [300, 'goblin', 18]], elites: [[120, 'brute'], [240, 'brute'], [330, 'brute']],
    plants: [['p_herb', 'herb', 20], ['p_berry', 'berry', 16], ['p_mushroom', 'mushroom', 14]], prize: 'tusk', villagers: ['marta', 'brom', 'ivy', 'odo', 'ulf'],
    mats: ['wood', 'stone', 'herb', 'berry', 'mushroom', 'meat', 'hide', 'fang', 'jelly', 'heartwood', 'scrap', 'tusk'],
  },
  fen: {
    name: 'Gloomfen', danger: 2, boss: 'miremother', bossAt: 420, eventAt: 225, hpGrow: .17,
    blurb: 'Black water, drowned things and lights that should not be followed. Bog iron sleeps under the roots.',
    waves: [[0, 120, 'bogling', .6, 1.5], [30, 200, 'toad', .2, .7], [90, 300, 'wisp', .15, .6], [150, 420, 'skeleton', .35, 1.3], [200, 420, 'bogling', .8, 1.8], [280, 420, 'toad', .4, 1], [420, 900, 'skeleton', 1.2, 3], [420, 900, 'bogling', 1.2, 3]],
    rings: [[90, 'bogling', 18], [180, 'toad', 12], [270, 'skeleton', 20], [350, 'bogling', 28]], elites: [[130, 'fenbrute'], [250, 'fenbrute'], [370, 'fenbrute']],
    plants: [['p_glowcap', 'glowcap', 20], ['p_herb', 'herb', 10], ['p_mushroom', 'mushroom', 10]], prize: 'crown', villagers: ['sten', 'liv', 'arne'],
    mats: ['bark', 'stone', 'bogiron', 'glowcap', 'herb', 'mushroom', 'jelly', 'toadleg', 'bone', 'essence', 'crown'],
  },
  pass: {
    name:'Skeld Pass', danger:3, boss:'mossjaw', bossAt:480, hpGrow:.19,
    blurb:'Glacial trails and rimeglass mines beyond the northern gates.',
    plants:[['p_herb','herb',12],['p_glowcap','glowcap',8]], villagers:[],
    mats:['stone','bark','herb','glowcap','bone','essence','rimeglass'], prize:'rimeglass',
  },
};

export const VILLAGERS = {
  marta: { name: 'Marta', model: 'v_cook', job: 'Cook', t: 'Serves waiting guests from your pantry while you are out on the hunt.' },
  brom: { name: 'Brom', model: 'v_smith', job: 'Smith', t: 'Forges gear for gold, always to a fine standard.' },
  ivy: { name: 'Ivy', model: 'v_gardener', job: 'Gardener', t: 'Every garden harvest gives one extra.' },
  odo: { name: 'Odo', model: 'v_scholar', job: 'Scholar', t: 'Research costs 25% less gold.' },
  ulf: { name: 'Ulf', model: 'v_woodcutter', job: 'Woodcutter', t: 'Brings 8 wood home after every trip you make.' },
  sten: { name: 'Sten', model: 'v_miner', job: 'Miner', t: 'Brings 8 stone home after every trip you make.' },
  liv: { name: 'Liv', model: 'v_folk2', job: 'Healer', t: 'You start every trip with 15 more health.' },
  arne: { name: 'Arne', model: 'v_folk3', job: 'Trader', t: 'Guests pay 20% more.' },
};

export const BUILDINGS = {
  inn: { name: 'Inn', model: 'inn', pos: [-2.5, -12.5], rot: 0, r: 3.6, cls: 'ranger', open: 'Cook meals for yourself, or serve guests for gold.',
    cost: [{ wood: 20, stone: 8 }, { wood: 60, stone: 40, hide: 14, tusk: 1 }, { bark: 14, bogiron: 8, crown: 1 }], gain: ['Opens the kitchen. Marta reveals the lost weapons.', 'Seats a 4th guest and adds new dishes', 'Seats a 5th guest. Meals sell for 25% more'] },
  forge: { name: 'Blacksmith', model: 'forge', pos: [-3, 12.5], rot: Math.PI / 2, r: 3.4, cls: 'warrior', open: 'Turn monster parts into gear.',
    cost: [{ wood: 22, stone: 24, hide: 5 }, { stone: 60, scrap: 20, tusk: 1 }, { bogiron: 14, bone: 10, crown: 1 }], gain: ['Opens the forge. Restore the second weapon.', 'Adds gobsteel recipes', 'Adds bog iron recipes'] },
  garden: { name: 'Garden', model: 'garden', pos: [12.5, -1], rot: 0, r: 0, open: 'Grow plants that cannot be found in the wild.',
    cost: [{ wood: 30, herb: 10, berry: 6, heartwood: 6 }, { wood: 60, jelly: 20, heartwood: 16 }, { bark: 12, glowcap: 12, essence: 8 }], gain: ['Opens 3 plots. The druids will hear of it.', '6 plots, and moonpetal seeds', 'Plants grow twice as fast'] },
  tower: { name: 'Wizard Tower', model: 'tower', pos: [-12.5, -2.5], rot: Math.PI / 2, r: 2.9, cls: 'wizard', open: 'Research new spells and attacks.',
    cost: [{ stone: 40, jelly: 14, heartwood: 10, scrap: 8 }, { stone: 60, moonpetal: 4, tusk: 1 }, { essence: 14, bone: 12, crown: 1 }], gain: ['Opens the study. A wizard moves in.', 'Adds storm, boneguard and deeper studies', 'Adds the final studies'] },
};

// buff keys match hero stats
export const DISHES = {
  roast: { name: 'Roast boar', icon: 'd_roast', cost: { meat: 2 }, price: 12, p: { hp: 25 }, t: '+25 max health' },
  skewer: { name: 'Capshroom skewer', icon: 'd_skewer', cost: { mushroom: 2, herb: 1 }, price: 11, p: { regen: .8 }, t: 'Heal 0.8 health a second' },
  tart: { name: 'Jelly tart', icon: 'd_tart', cost: { jelly: 2, berry: 1 }, price: 13, p: { xp: .15 }, t: '+15% experience' },
  stew: { name: 'Wolf stew', icon: 'd_stew', cost: { meat: 1, herb: 1, mushroom: 1 }, price: 16, p: { might: .12 }, t: '+12% damage' },
  mead: { name: 'Berry mead', icon: 'd_mead', cost: { berry: 3 }, price: 14, p: { speed: .1 }, t: '+10% move speed' },
  feast: { name: "Hunter's feast", icon: 'd_feast', lv: 2, cost: { meat: 2, sunroot: 1, berry: 2 }, price: 38, p: { hp: 45, might: .1 }, t: '+45 max health, +10% damage' },
  toadfry: { name: 'Fiery toad legs', icon: 'd_toadfry', lv: 2, cost: { toadleg: 2, pepper: 1 }, price: 42, p: { haste: .18 }, t: 'Attack 18% faster' },
  broth: { name: 'Glowcap broth', icon: 'd_broth', lv: 2, cost: { glowcap: 2, sunroot: 1 }, price: 40, p: { regen: 1.6, hp: 20 }, t: 'Heal 1.6 a second, +20 health' },
};

export const CROPS = {
  herb: { name: 'Frostmint', model: 'c_herb', price: 3, time: 150, yield: 3 }, berry: { name: 'Redberries', model: 'c_berry', price: 3, time: 150, yield: 3 },
  sunroot: { name: 'Sunroot', model: 'c_sunroot', price: 8, time: 240, yield: 2 }, pepper: { name: 'Emberpepper', model: 'c_pepper', price: 10, time: 300, yield: 2 },
  moonpetal: { name: 'Moonpetal', model: 'c_moonpetal', price: 18, time: 420, yield: 2, lv: 2 },
};

export const GEAR = {
  helm1:{name:'Riveted helm',slot:'helm',stage:3,cost:{scrap:4,hide:4},fee:45,p:{armor:3,hp:10},t:'+3 armour, +10 health'},
  ring1:{name:'Birch silver ring',slot:'ring',stage:3,cost:{heartwood:4,jelly:5},fee:55,p:{crit:.08,haste:.06},t:'+8% critical chance, +6% attack speed'},
  edge1: { slot: 'edge', name: 'Fang edge', icon: 'g_edge1', cost: { fang: 5, wood: 6 }, fee: 25, p: { might: .15 }, t: '+15% damage' },
  armor1: { slot: 'armor', name: 'Hide jerkin', icon: 'g_armor1', cost: { hide: 7, jelly: 3 }, fee: 25, p: { armor: 3, hp: 15 }, t: '+3 armour, +15 health' },
  tool1: { slot: 'tool', name: 'Flint axe and pick', icon: 'g_tool1', cost: { wood: 10, stone: 14 }, fee: 20, p: { gather: .5 }, t: 'Gather 50% faster' },
  charm1: { slot: 'charm', name: 'Fang necklace', icon: 'g_charm1', cost: { fang: 4, hide: 2 }, fee: 25, p: { crit: .08 }, t: '+8% critical chance' },
  charm2: { slot: 'charm', name: 'Slime signet', icon: 'g_charm2', cost: { jelly: 8, scrap: 3 }, fee: 30, p: { magnet: .5 }, t: '+50% pickup range' },
  edge2: { slot: 'edge', lv: 2, name: 'Gobsteel edge', icon: 'g_edge2', cost: { scrap: 12, fang: 6, heartwood: 4 }, fee: 80, p: { might: .32 }, t: '+32% damage' },
  armor2: { slot: 'armor', lv: 2, name: 'Gobsteel mail', icon: 'g_armor2', cost: { scrap: 14, hide: 8 }, fee: 80, p: { armor: 6, hp: 30 }, t: '+6 armour, +30 health' },
  tool2: { slot: 'tool', lv: 2, name: 'Gobsteel tools', icon: 'g_tool2', cost: { scrap: 10, wood: 20 }, fee: 60, p: { gather: 1.1, tier: 1 }, t: 'Gather twice as fast, can mine bog iron' },
  charm4: { slot: 'charm', lv: 2, name: 'Heart of the old troll', icon: 'g_charm4', cost: { tusk: 1, heartwood: 6, scrap: 4 }, fee: 90, p: { regen: 1, might: .08 }, t: 'Heal 1 a second, +8% damage' },
  skeldcharm: {slot:'charm',lv:3,name:'Rimeglass clasp',icon:'g_charm3',cost:{rimeglass:12,essence:4},fee:180,p:{armor:5,haste:.18},t:'+5 armour, +18% attack speed'},
  edge3: { slot: 'edge', lv: 3, name: 'Bog iron edge', icon: 'g_edge3', cost: { bogiron: 12, bone: 6, pepper: 2 }, fee: 220, p: { might: .55 }, t: '+55% damage' },
  armor3: { slot: 'armor', lv: 3, name: 'Bog iron plate', icon: 'g_armor3', cost: { bogiron: 14, bark: 8 }, fee: 220, p: { armor: 10, hp: 50 }, t: '+10 armour, +50 health' },
  charm3: { slot: 'charm', lv: 3, name: 'Wisp lantern', icon: 'g_charm3', cost: { essence: 8, bogiron: 4 }, fee: 200, p: { xp: .25, area: .1 }, t: '+25% experience, +10% attack size' },
};
export const SLOTS = { helm:'Helm',ring:'Ring',edge: 'Weapon edge', armor: 'Armour', tool: 'Tools', charm: 'Charm' };
export const QUALITY = [{ name: 'Crude', m: .8, c: '#b9ab93' }, { name: 'Fine', m: 1, c: '#8fd0e0' }, { name: 'Masterwork', m: 1.25, c: '#ffc65a' }];

export const RESEARCH = {
  fireball: { name: 'Fireball', icon: 'w_fireball', gold: 40, cost: { jelly: 5, herb: 4 }, t: 'New attack. Can appear when you level up on a trip.' },
  frost: { name: 'Frost nova', icon: 'w_frost', gold: 45, cost: { herb: 8, stone: 8 }, t: 'New attack. Freezes enemies around you.' },
  insight: { name: 'Second look', icon: 's_keen', gold: 50, cost: { heartwood: 5, mushroom: 4 }, t: 'Reroll your level-up choices twice per trip.' },
  focus: { name: 'Quick hands', icon: 's_haste', gold: 60, cost: { scrap: 6, berry: 5 }, t: 'Gain 5% passive dodge chance.' },
  storm: { name: 'Storm call', icon: 'w_storm', lv: 2, gold: 120, cost: { scrap: 10, moonpetal: 2 }, t: 'New attack. Lightning strikes at random.' },
  bones: { name: 'Raise boneguard', icon: 'w_bones', lv: 2, gold: 130, cost: { fang: 10, moonpetal: 2 }, t: 'New attack. Summons fighters for any class.' },
  fourth: { name: 'Wider mind', icon: 's_wisdom', lv: 2, gold: 150, cost: { heartwood: 10, moonpetal: 2 }, t: 'Choose from 4 upgrades instead of 3.' },
  moon: { name: 'Wandering moon', icon: 'w_moon', lv: 3, gold: 260, cost: { moonpetal: 4, essence: 6 }, t: 'New attack. A moon that drifts through the horde.' },
  wind: { name: 'Second wind', icon: 's_regrowth', lv: 3, gold: 320, cost: { essence: 10, crown: 1 }, t: 'Once per trip, get back up with half your health.' },
};

// Guided opening, then longer goals. done(save) decides completion; mark = where the gold marker points in the village.
// The story, one building at a time: gather what it needs, rebuild it, then learn what it does.
// tip: what the elder says. b: the building whose materials this step gathers.
const has = (s, cost) => Object.entries(cost).every(([k, n]) => k === 'gold' || (s.items[k] || 0) >= n);
const gather = (b) => (s) => s.b[b] > 0 || has(s, BUILDINGS[b].cost[0]);
export const QUESTS = [
  { ch: 'The inn', id: 'firstRescue', t: 'Rescue Marta in Forest Valley', mark: 'gate', done: s=>s.rescued.length>0||s.b.inn, gold: 0, tip: 'Tap Travel, then Forest Valley. Follow the gold diamond to the key, then unlock Marta’s cage. Gather timber and stone on your way back.' },
  { id: 'horn', t: 'Sound the horn and come home alive', mark: 'gate', done: (s) => (s.stats.home || 0) > 0, gold: 5, tip: 'When your pack is full, tap Horn and stand still for three seconds while the horn sounds. If you fall out there, you keep only part of what you found.' },
  { id: 'innmats', b: 'inn', t: 'Gather what the inn needs', mark: (s) => (has(s, BUILDINGS.inn.cost[0]) ? 'inn' : 'gate'), done: gather('inn'), gold: 10, tip: 'Twenty wood and eight stone will raise the inn. Stand next to trees and rocks and you will chop and mine them on your own.' },
  { id: 'inn', b: 'inn', t: 'Rebuild the inn', mark: 'inn', done: (s) => s.b.inn > 0, gold: 15, tip: 'You have what the inn needs. Tap the Inn ruin to start the search for the lost weapons.' },
  { id: 'cook', t: 'Cook a meal in the inn kitchen', mark: 'inn', done: (s) => s.stats.cooked > 0, gold: 10, tip: 'Lift the pot at a steady simmer. Aim for the centre of the golden heat band.' },
  { id: 'eat', t: 'Eat a meal before your next trip', mark: 'gate', done: (s) => (s.stats.ate || 0) > 0, gold: 10, tip: 'At the gate, pick meals from your pantry before you set out. Each one makes you stronger for that whole trip.' },
  { id: 'serve', t: 'Serve a guest at the inn', mark: 'inn', done: (s) => s.stats.fed > 0, gold: 15, tip: 'Guests wait at the inn tables. Serve the dish they ask for and they pay in gold.' },
  { ch: 'The blacksmith', id: 'forgemats', b: 'forge', t: 'Gather what the blacksmith needs', mark: (s) => (has(s, BUILDINGS.forge.cost[0]) ? 'forge' : 'gate'), done: gather('forge'), gold: 15, tip: 'Iron next. The smithy needs wood, a lot of stone, and hides from boars and wolves.' },
  { id: 'forge', b: 'forge', t: 'Rebuild the blacksmith', mark: 'forge', done: (s) => s.b.forge > 0, gold: 20, tip: 'The old smithy stands south of the fire. Rebuild it and restore the other weapon.' },
  { id: 'gear', t: 'Forge a piece of gear', mark: 'forge', done: (s) => Object.keys(s.gear).length > 0, gold: 20, tip: 'Tap each glowing spot on the iron as the ring contracts to meet it. Better strikes make better gear, and you wear it on every trip.' },
  { id: 'rescue', t: 'Rescue a second villager', mark: 'gate', done: (s) => s.rescued.length > 1, gold: 25, tip: 'Follow a blue marker in the valley. Step into the gold ring ahead of the wagon to stop it, then break the chains. Everyone you free comes home and lends a hand.' },
  { ch: 'The garden', id: 'gardenmats', b: 'garden', t: 'Gather what the garden needs', mark: (s) => (has(s, BUILDINGS.garden.cost[0]) ? 'garden' : 'gate'), done: gather('garden'), gold: 20, tip: 'The garden needs wood, frostmint and redberries picked in the valley, and living heartwood from portals.' },
  { id: 'garden', b: 'garden', t: 'Rebuild the garden', mark: 'garden', done: (s) => s.b.garden > 0, gold: 25, tip: 'The old garden lies east of the fire, past the pond. It grew things the forest never could.' },
  { id: 'plant', t: 'Plant a seed in the garden', mark: 'garden', done: (s) => s.stats.planted > 0, gold: 15, tip: 'Seeds cost a little gold. They keep growing while you are away.' },
  { id: 'harvest', t: 'Harvest a ripe plant', mark: 'garden', done: (s) => (s.stats.reaped || 0) > 0, gold: 15, tip: 'When the bar under a plot is full, the plant is ripe. Pick it. Tend enough plants and a druid will come.' },
  { ch: 'The wizard tower', id: 'towermats', b: 'tower', t: 'Gather what the tower needs', mark: (s) => (has(s, BUILDINGS.tower.cost[0]) ? 'tower' : 'gate'), done: gather('tower'), gold: 25, tip: 'The tower needs stone, slime jelly, heartwood and goblin scrap. Mine every rock you pass.' },
  { id: 'tower', b: 'tower', t: 'Rebuild the wizard tower', mark: 'tower', done: (s) => s.b.tower > 0, gold: 30, tip: 'The tower stands west of the fire. Rebuild it and a wizard will move in.' },
  { id: 'research', t: 'Research a new spell', mark: 'tower', done: (s) => s.research.length > 0, gold: 30, tip: 'New spells join the choices you get when you level up on a trip.' },
  { ch: 'Beyond the walls', id: 'boss', t: 'Restore Forest Valley', mark: 'gate', done: s=>s.regions?.forest?.restored, gold: 80, tip: 'Seal all three gates. Return to the rune circle and defeat the Thornbound King.' },
  { id: 'upgrade', t: 'Raise a building to level 2', mark: 'inn', done: (s) => Object.values(s.b).some((l) => l >= 2), gold: 40, tip: 'A tusk from Mossjaw lets any building grow. Open a building and look for Upgrade.' },
  { id: 'fen', t: 'Travel to Gloomfen', mark: 'gate', done: (s) => (s.stats.fen || 0) > 0, gold: 40, tip: 'Gloomfen is open. Eat well before you go.' },
  { id: 'boss2', t: 'Restore Gloomfen', mark: 'gate', done: s=>s.regions?.fen?.restored, gold: 200, tip: 'Close three gates and defeat the Mire Empress at the rune circle.' },
  { id: 'skeld', t: 'Restore Skeld Pass', mark: 'gate', done: s=>s.regions?.pass?.restored, gold: 250, tip: 'Light all three stones and face the Crown of Winter.' },
  { id: 'all', t: 'Bring all four buildings to level 3', mark: 'inn', done: (s) => Object.values(s.b).every((l) => l >= 3), gold: 500, tip: 'Crowns and tusks from the great beasts will finish our halls.' },
];
export const QUEST_V = 2;
export const questMark = (q, s) => (typeof q?.mark === 'function' ? q.mark(s) : q?.mark);

export const CLASS_MAX = 20;
export const classNeed = (lv) => 40 + lv * 35;
export const heroNeed = (lv) => Math.round(2 + lv * 3.7 + lv * lv * .36);
export const GUEST_NAMES = ['Halla', 'Torvald', 'Signe', 'Orm', 'Astrid', 'Kettil', 'Frida', 'Gunnar', 'Yrsa', 'Leif', 'Tove', 'Rurik', 'Dagny', 'Esben'];
