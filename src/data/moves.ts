import type { GameMove } from '../types';

/** Move directory seeded from the wiki's jutsu & combat-path references. */
export const MOVES: GameMove[] = [
  // ── Core ─────────────────────────────────────────────────────────────
  { id: 'substitution', name: 'Substitution', pathId: 'core', type: 'passive', description: 'Escape tool that consumes stamina.' },
  { id: 'chakra-tree-jump', name: 'Chakra Tree Jump', pathId: 'core', type: 'passive', description: 'Adds height when jumping from trees while infusing chakra.' },
  { id: 'chakra-feet', name: 'Chakra Feet', pathId: 'core', type: 'passive', description: 'Water walking, toggled with C + C; reduces chakra regeneration.' },
  { id: 'chakra-dash', name: 'Chakra Dash', pathId: 'core', type: 'passive', description: 'Extends a dash while infusing chakra.' },
  { id: 'chakra-charge', name: 'Chakra Charge', pathId: 'core', type: 'passive', description: 'Standing still while charging accelerates regeneration.' },
  { id: 'chakra-pellet', name: 'Chakra Pellet', pathId: 'core', type: 'skill', description: 'Fast chakra projectile.' },
  { id: 'aerial-heavy-attack', name: 'Aerial Heavy Attack', pathId: 'core', type: 'passive', description: 'Alternate M2 attack while airborne.' },
  { id: 'triple-jump', name: 'Triple Jump', pathId: 'core', type: 'passive', description: 'Adds a third jump.' },
  {
    id: 'increased-infusion-time',
    name: 'Increased Infusion Time',
    pathId: 'core',
    type: 'passive',
    description: 'Adds 15 seconds to infusion duration; permanently excludes Gold Infusions.',
    conflictsWith: ['gold-infusions'],
  },
  {
    id: 'gold-infusions',
    name: 'Gold Infusions',
    pathId: 'core',
    type: 'passive',
    description: 'Enables gold-weapon infusion; permanently excludes Increased Infusion Time.',
    conflictsWith: ['increased-infusion-time'],
  },
  { id: 'chip-damage', name: 'Chip Damage', pathId: 'core', type: 'passive', description: "Allows attacks to chip opponents with broken armor." },

  // ── Taijutsu ─────────────────────────────────────────────────────────
  { id: 'weighted-kick', name: 'Weighted Kick', pathId: 'taijutsu', type: 'skill', description: 'Spinning kick with an armor-break chance.' },
  { id: 'leaf-whirlwind', name: 'Leaf Whirlwind', pathId: 'taijutsu', type: 'm1', description: 'Spinning multi-hit attack.' },
  { id: 'improved-whirlwind', name: 'Improved Whirlwind', pathId: 'taijutsu', type: 'm2', description: 'M2 adds hits and knockback to Whirlwind.' },
  { id: 'dynamic-entry', name: 'Dynamic Entry', pathId: 'taijutsu', type: 'skill', description: 'Forward flying kick.' },
  { id: 'lions-barrage', name: "Lion's Barrage", pathId: 'taijutsu', type: 'm1', description: 'Launch-and-slam attack.' },
  { id: 'improved-barrage', name: 'Improved Barrage', pathId: 'taijutsu', type: 'm2', description: 'Adds an aerial sequence to Lion\'s Barrage.' },
  { id: 'taijutsu-combat', name: 'Taijutsu Combat', pathId: 'taijutsu', type: 'passive', description: 'Unlocks the Taijutsu fighting style.' },
  { id: 'chakra-punch', name: 'Chakra Punch', pathId: 'taijutsu', type: 'passive', description: 'Strengthens normal M1 attacks while charging chakra.' },

  // ── Sword ────────────────────────────────────────────────────────────
  { id: 'vertical-slash', name: 'Vertical Slash', pathId: 'sword', type: 'skill', description: 'Launches a target upward.' },
  { id: 'blinding-strike', name: 'Blinding Strike', pathId: 'sword', type: 'm1', description: 'M1 jabs that blind.' },
  { id: 'thrusting-strike', name: 'Thrusting Strike', pathId: 'sword', type: 'm2', description: 'Running thrust.' },
  { id: 'triple-slash', name: 'Triple Slash', pathId: 'sword', type: 'skill', description: 'Three forward sword strikes.' },

  // ── Kunai ────────────────────────────────────────────────────────────
  { id: 'critical-damage', name: 'Critical Damage', pathId: 'kunai', type: 'passive', description: 'Improves light-weapon backstab damage.' },
  { id: 'kunai-throw', name: 'Kunai Throw', pathId: 'kunai', type: 'm1', description: 'Throws one kunai.' },
  { id: 'multi-kunai-throw', name: 'Multi Kunai Throw', pathId: 'kunai', type: 'm2', description: 'Throws several kunai.' },
  { id: 'wired-kunai', name: 'Wired Kunai', pathId: 'kunai', type: 'skill', description: 'Attaches to a target or structure and pulls you toward it.' },
  { id: 'kunai-spin', name: 'Kunai Spin', pathId: 'kunai', type: 'skill', description: 'Rotating wired-kunai attack.' },

  // ── Asumai ───────────────────────────────────────────────────────────
  { id: 'asumai-one-two', name: 'Asumai One Two', pathId: 'asumai', type: 'skill', description: 'Two fast chakra-blade jabs.' },
  { id: 'spinning-dash', name: 'Spinning Dash', pathId: 'asumai', type: 'skill', description: 'Forward lunge that brings a target in front of you.' },
  { id: 'asumai-dance', name: 'Asumai Dance', pathId: 'asumai', type: 'skill', description: 'Rapid slashes using extended chakra blades.' },

  // ── Spear ────────────────────────────────────────────────────────────
  { id: 'twin-strike', name: 'Twin Strike', pathId: 'spear', type: 'skill', description: 'Two quick spear jabs.' },
  { id: 'charged-ram', name: 'Charged Ram', pathId: 'spear', type: 'skill', description: 'Forward rush that pushes targets.' },
  { id: 'chain-pull', name: 'Chain Pull', pathId: 'spear', type: 'skill', description: 'Pulls a target toward you.' },
  { id: 'overhead-spin', name: 'Overhead Spin', pathId: 'spear', type: 'm1', description: 'Spinning overhead sweep.' },
  { id: 'spinning-glide', name: 'Spinning Glide', pathId: 'spear', type: 'm2', description: 'Gliding spin attack.' },
  { id: 'chakra-infused-slam', name: 'Chakra Infused Slam', pathId: 'spear', type: 'skill', description: 'Ground slam with chakra shockwave.' },

  // ── Greatsword ───────────────────────────────────────────────────────
  { id: 'greatsword-training', name: 'Greatsword Training', pathId: 'greatsword', type: 'passive', description: 'Unlocks greatsword techniques.' },
  { id: 'hyper-roar', name: 'Hyper Roar', pathId: 'greatsword', type: 'skill', description: 'Roar that staggers nearby opponents.' },
  { id: 'cleaved-rush', name: 'Cleaved Rush', pathId: 'greatsword', type: 'skill', description: 'Charging cleave rush.' },

  // ── Bow ──────────────────────────────────────────────────────────────
  { id: 'chakra-arrow-barrage', name: 'Chakra Arrow Barrage', pathId: 'bow', type: 'skill', description: 'Rapid volley of chakra arrows.' },
  { id: 'piercing-chakra-arrow', name: 'Piercing Chakra Arrow', pathId: 'bow', type: 'skill', description: 'Single high-penetration shot.' },

  // ── Fire ─────────────────────────────────────────────────────────────
  { id: 'fireball', name: 'Fireball', pathId: 'fire', type: 'skill', description: 'Forward fire projectile.' },
  { id: 'phoenix-flowers', name: 'Phoenix Flowers', pathId: 'fire', type: 'skill', description: 'Three smaller fire projectiles.' },
  { id: 'dragonic-flames', name: 'Dragonic Flames', pathId: 'fire', type: 'skill', description: 'Flame-breath attack.' },
  { id: 'flame-company', name: 'Flame Company', pathId: 'fire', type: 'skill', description: 'Orbiting fire orbs shoot at opponents you damage.' },
  { id: 'fire-seal', name: 'Fire Seal', pathId: 'fire', type: 'skill', description: 'Hand-held seal for pursuing and disabling a target.' },
  { id: 'twin-flame-dragons', name: 'Twin Flame Dragons', pathId: 'fire', type: 'skill', description: 'Two airborne fire dragons descend toward the aimed area.' },

  // ── Earth ────────────────────────────────────────────────────────────
  { id: 'smoldering-earth', name: 'Smoldering Earth', pathId: 'earth', type: 'skill', description: 'Raises an earth pillar.' },
  { id: 'earth-wall', name: 'Earth Wall', pathId: 'earth', type: 'skill', description: 'Creates cover against incoming attacks.' },
  { id: 'earth-dragon', name: 'Earth Dragon', pathId: 'earth', type: 'skill', description: 'Fast earth-dragon projectile.' },
  { id: 'earth-slam', name: 'Earth Slam', pathId: 'earth', type: 'skill', description: 'Ground impact with nearby knockback.' },
  { id: 'dome-defense', name: 'Dome Defense', pathId: 'earth', type: 'skill', description: 'Protective earth covering that repeatedly hits nearby opponents.' },
  { id: 'earth-golem', name: 'Earth Golem', pathId: 'earth', type: 'skill', description: 'Summons a golem.' },

  // ── Water ────────────────────────────────────────────────────────────
  { id: 'water-pool', name: 'Water Pool', pathId: 'water', type: 'skill', description: 'Creates a water source.' },
  { id: 'water-fountain', name: 'Water Fountain', pathId: 'water', type: 'skill', description: 'Water burst launches the user upward.' },
  { id: 'water-dragon', name: 'Water Dragon', pathId: 'water', type: 'skill', description: 'Builds a dragon attack from nearby water.' },
  { id: 'water-prison', name: 'Water Prison', pathId: 'water', type: 'skill', description: 'Traps a target in a water sphere.' },
  { id: 'water-wave', name: 'Water Wave', pathId: 'water', type: 'skill', description: 'Sweeps opponents with a wave.' },
  { id: 'pool-expansion', name: 'Pool Expansion', pathId: 'water', type: 'skill', description: 'Expands and detonates a water pool.' },

  // ── Lightning ────────────────────────────────────────────────────────
  { id: 'chidori', name: 'Chidori', pathId: 'lightning', type: 'skill', description: 'Concentrates lightning in your hand for an attack.' },
  { id: 'lightning-stream', name: 'Lightning Stream', pathId: 'lightning', type: 'skill', description: 'Directed lightning beam.' },
  { id: 'lightning-ripple', name: 'Lightning Ripple', pathId: 'lightning', type: 'skill', description: 'Ground-area stun.' },
  { id: 'lightning-strike', name: 'Lightning Strike', pathId: 'lightning', type: 'skill', description: 'Lightning line with a delayed explosion at its end.' },
  { id: 'kirin', name: 'Kirin', pathId: 'lightning', type: 'skill', description: 'Large lightning strike from above.' },
  { id: 'lightning-dodge', name: 'Lightning Dodge', pathId: 'lightning', type: 'passive', description: 'Lightning-style evasive dash.' },

  // ── Wind ─────────────────────────────────────────────────────────────
  { id: 'rising-wind', name: 'Rising Wind', pathId: 'wind', type: 'skill', description: 'Launches the user high into the air.' },
  { id: 'gale-palm', name: 'Gale Palm', pathId: 'wind', type: 'skill', description: 'Wind projectile from the hand.' },
  { id: 'wind-tornado', name: 'Wind Tornado', pathId: 'wind', type: 'skill', description: 'Throws opponents upward.' },
  { id: 'wind-discs', name: 'Wind Discs', pathId: 'wind', type: 'skill', description: 'Platforms that propel characters on contact.' },
  { id: 'rasengan', name: 'Rasengan', pathId: 'wind', type: 'skill', description: 'Close-range concentrated chakra attack.' },
  { id: 'rasengan-barrage', name: 'Rasengan Barrage', pathId: 'wind', type: 'skill', description: 'Two-Rasengan attack sequence.' },
  { id: 'rasenshuriken', name: 'Rasenshuriken', pathId: 'wind', type: 'skill', description: 'Advanced shuriken-shaped chakra attack; mastery enables throwing it.' },

  // ── Ice ──────────────────────────────────────────────────────────────
  { id: 'ice-spikes', name: 'Ice Spikes', pathId: 'ice', type: 'skill', description: 'Forward line of ice spikes.' },
  { id: 'ice-dragon', name: 'Ice Dragon', pathId: 'ice', type: 'skill', description: 'Dragon-shaped ice attack from beneath a target.' },
  { id: 'ice-skate', name: 'Ice Skate', pathId: 'ice', type: 'skill', description: 'Creates a trail for faster ice movement.' },
  { id: 'ice-floor', name: 'Ice Floor', pathId: 'ice', type: 'skill', description: 'Ground trap that freezes an entrant in place.' },
  { id: 'ice-rain', name: 'Ice Rain', pathId: 'ice', type: 'skill', description: 'Yuki-only targeted rain of ice shards.', exclusiveClan: 'yuki' },
  { id: 'ice-mirror', name: 'Ice Mirror', pathId: 'ice', type: 'skill', description: 'Yuki mirror placement.', exclusiveClan: 'yuki' },
  { id: 'ice-flicker', name: 'Ice Flicker', pathId: 'ice', type: 'skill', description: 'Yuki rapid attacks through the mirror.', exclusiveClan: 'yuki' },
  { id: 'demonic-ice-mirrors', name: 'Demonic Ice Mirrors', pathId: 'ice', type: 'ultimate', description: 'Yuki ultimate combining mirrors with a heavy snowstorm stun.', exclusiveClan: 'yuki' },

  // ── Wood ─────────────────────────────────────────────────────────────
  { id: 'wood-style', name: 'Wood Style', pathId: 'wood', type: 'passive', description: 'Unlocks the Wood branch after its prerequisites.' },
  { id: 'wooden-roots', name: 'Wooden Roots', pathId: 'wood', type: 'skill', description: 'Ground roots stun targets.' },
  { id: 'wooden-spire', name: 'Wooden Spire', pathId: 'wood', type: 'skill', description: 'Impales and lifts a target.' },
  { id: 'wooden-dragon', name: 'Wooden Dragon', pathId: 'wood', type: 'skill', description: 'Rideable wooden dragon attack.' },
  { id: 'wood-seal', name: 'Wood Seal', pathId: 'wood', type: 'skill', description: 'Hand-held Wood seal.' },
  { id: 'wood-suppression', name: 'Wood Suppression', pathId: 'wood', type: 'passive', description: "Senju-only pillars suppress a target and end their awakening.", exclusiveClan: 'senju' },
  { id: 'branchhold', name: 'Branchhold', pathId: 'wood', type: 'passive', description: 'Senju resistance to arm extraction.', exclusiveClan: 'senju' },
  { id: 'limbspring', name: 'Limbspring', pathId: 'wood', type: 'passive', description: 'Senju arm regrowth on age-up.', exclusiveClan: 'senju' },
  { id: 'deep-forest-emergence', name: 'Deep Forest Emergence', pathId: 'wood', type: 'ultimate', description: 'Senju forest ultimate with powerful poison; the effect heals its user.', exclusiveClan: 'senju' },

  // ── Sealing ──────────────────────────────────────────────────────────
  { id: 'sealing-floor', name: 'Sealing Floor', pathId: 'sealing', type: 'skill', description: 'Ground trap that stuns entrants.' },
  { id: 'binding-seal', name: 'Binding Seal', pathId: 'sealing', type: 'skill', description: 'Keeps a knocked target down longer; seals knocked reanimated targets.' },
  { id: 'sealing-banners', name: 'Sealing Banners', pathId: 'sealing', type: 'skill', description: 'Hand seals apply stun and sealing through punches.' },
  { id: 'sealing-barrier-rod', name: 'Sealing Barrier Rod', pathId: 'sealing', type: 'skill', description: 'Multiple placed rods form sealing walls.' },

  // ── Chakra utility ───────────────────────────────────────────────────
  { id: 'chakra-exchange', name: 'Chakra Exchange', pathId: 'chakra', type: 'skill', description: 'Converts some health into chakra.' },
  { id: 'chakra-land', name: 'Chakra Land', pathId: 'chakra', type: 'passive', description: 'Negates fall damage while charging chakra.' },
  { id: 'chakra-sense', name: 'Chakra Sense', pathId: 'chakra', type: 'skill', description: 'Observes another player through their player-list entry, subject to concealment effects.' },
  { id: 'chakra-zone', name: 'Chakra Zone', pathId: 'chakra', type: 'skill', description: 'Area that accelerates chakra regeneration.' },
  { id: 'chakra-resurrection', name: 'Chakra Resurrection', pathId: 'chakra', type: 'skill', description: 'Self-revival while knocked; restored health depends on nearby players.' },

  // ── Healing ──────────────────────────────────────────────────────────
  { id: 'revival-healing', name: 'Revival Healing', pathId: 'healing', type: 'skill', description: 'Revives a knocked ally.' },
  { id: 'healing-zone', name: 'Healing Zone', pathId: 'healing', type: 'skill', description: 'Ground area that restores health.' },
  { id: 'self-purification', name: 'Self Purification', pathId: 'healing', type: 'skill', description: "Restores the user's health and some food." },
  { id: 'injury-heal', name: 'Injury Heal', pathId: 'healing', type: 'skill', description: "Repairs an ally's armor or impaired vision, or reduces blood buildup." },
  { id: 'self-injury-heal', name: 'Self Injury Heal', pathId: 'healing', type: 'skill', description: 'Applies injury recovery to yourself.' },
  { id: 'yin-seal', name: 'Yin Seal', pathId: 'healing', type: 'passive', description: 'Increases chakra capacity.' },
  { id: 'coalescence', name: 'Coalescence', pathId: 'healing', type: 'skill', description: 'Directed healing beam for allies.' },

  // ── Clones ───────────────────────────────────────────────────────────
  { id: 'clone-decoy', name: 'Clone Decoy', pathId: 'clones', type: 'skill', description: 'Creates a forward-running clone.' },
  { id: 'clone-swap', name: 'Clone Swap', pathId: 'clones', type: 'skill', description: 'Exchanges your position with the decoy.' },
  { id: 'bamboozle', name: 'Bamboozle', pathId: 'clones', type: 'skill', description: 'Brief invisibility while three clones scatter.' },
  { id: 'clone-throw', name: 'Clone Throw', pathId: 'clones', type: 'skill', description: 'Thrown clones catch opponents.' },
  { id: 'duo-throw', name: 'Duo Throw', pathId: 'clones', type: 'passive', description: 'Upgrades one clone to two on Clone Throw.' },
  { id: 'durable-clones', name: 'Durable Clones', pathId: 'clones', type: 'passive', description: 'Increases clone health.' },
  { id: 'multi-shadow-clones', name: 'Multi Shadow Clones', pathId: 'clones', type: 'skill', description: 'Creates two fighting clones before mastery.' },

  // ── Summoning ────────────────────────────────────────────────────────
  { id: 'basics-of-summoning', name: 'The Basics of Summoning', pathId: 'summoning', type: 'passive', description: 'Unlocks the summoning branch.' },
  { id: 'cratos-summoning', name: 'Cratos Summoning', pathId: 'summoning', type: 'skill', description: 'Calls Cratos to fight for you.' },
  { id: 'barbarian-summoning', name: 'Barbarian Summoning', pathId: 'summoning', type: 'skill', description: 'Calls the Barbarian to fight for you.' },
  { id: 'pentadummy-summoning', name: 'Pentadummy Summoning', pathId: 'summoning', type: 'skill', description: 'Calls five NPCs that explode on impact.' },
  { id: 'summoning-mastery', name: 'Summoning Mastery', pathId: 'summoning', type: 'passive', description: 'Adds ten seconds to summon duration.' },
  { id: 'barbarit-summoning', name: 'Barbarit Summoning', pathId: 'summoning', type: 'skill', description: 'Calls Barbarit the Rose.' },

  // ── Improved Stomach ─────────────────────────────────────────────────
  { id: 'improved-stomach', name: 'Improved Stomach', pathId: 'stomach', type: 'passive', description: 'Adds one food counter.' },
  { id: 'double-harvest', name: 'Double Harvest', pathId: 'stomach', type: 'passive', description: 'Doubles gathered fruit.' },
  { id: 'doubled-produce', name: 'Doubled Produce', pathId: 'stomach', type: 'passive', description: 'Doubles cooked recipe output.' },
  { id: 'gourmet-secrets', name: "Gourmet's Secrets", pathId: 'stomach', type: 'passive', description: 'Unlocks more recipes.' },
  { id: 'fruit-summoning', name: 'Fruit Summoning', pathId: 'stomach', type: 'skill', description: 'Creates three random fruits before mastery.' },
  { id: 'bowl-summoning', name: 'Bowl Summoning', pathId: 'stomach', type: 'skill', description: 'Creates three empty bowls before mastery.' },

  // ── Improved Stamina ─────────────────────────────────────────────────
  { id: 'improved-stamina', name: 'Improved Stamina', pathId: 'stamina', type: 'passive', description: 'Adds one stamina counter.' },
  { id: 'core-strength', name: 'Core Strength', pathId: 'stamina', type: 'passive', description: 'Extends time holding onto a mantle.' },
  { id: 'efficient-substitution', name: 'Efficient Substitution', pathId: 'stamina', type: 'passive', description: "Removes Substitution's chakra cost." },
  { id: 'light-weight', name: 'Light Weight', pathId: 'stamina', type: 'passive', description: 'Reduces fall damage.' },
  { id: 'aerial-backflip', name: 'Aerial Backflip', pathId: 'stamina', type: 'passive', description: 'Replaces the backward dash with a backflip.' },
  { id: 'effortless', name: 'Effortless', pathId: 'stamina', type: 'passive', description: 'Removes stamina-counter costs from moves.' },
  { id: 'flicker-step', name: 'Flicker Step', pathId: 'stamina', type: 'passive', description: 'Fast dash with hyperarmor.' },

  // ── Genjutsu ─────────────────────────────────────────────────────────
  { id: 'feather-genjutsu', name: 'Feather Genjutsu', pathId: 'genjutsu', type: 'skill', description: 'Area sleep effect.' },
  { id: 'fog-illusion', name: 'Fog Illusion', pathId: 'genjutsu', type: 'skill', description: "Locks the victim's camera; their body can move before returning to the original spot." },
  { id: 'scrambled-mind', name: 'Scrambled Mind', pathId: 'genjutsu', type: 'skill', description: 'Applies Dazed to scramble controls.' },
  { id: 'crow-illusion', name: 'Crow Illusion', pathId: 'genjutsu', type: 'skill', description: 'Fast movement as a flock of crows.' },
  { id: 'genjutsu-release', name: 'Genjutsu Release', pathId: 'genjutsu', type: 'passive', description: 'Escapes genjutsu and clears ailments.' },
  { id: 'izanagi', name: 'Izanagi', pathId: 'genjutsu', type: 'skill', description: 'Consumes an open Danzo-arm eye to rewind ten seconds and recover position, 70 health and 50 chakra.' },

  // ── Clan pseudo-moves (selected via clan, listed for completeness) ───
  { id: 'purple-lightning', name: 'Purple Lightning', pathId: 'lightning', type: 'passive', description: 'Ayrui signature: lightning turns purple with ×1.18 damage, longer ailments and Bleed.', exclusiveClan: 'ayuri' },
  { id: 'blood-weapon', name: 'Blood Weapon', pathId: 'core', type: 'passive', description: 'Otsutsuki: weapons glow red, build more blood; permanent gem infusion blocked.', exclusiveClan: 'otsutsuki' },
  { id: 'blossom-touch', name: 'Blossom Touch', pathId: 'healing', type: 'passive', description: 'Haruno: healing turns pink and heals for more.', exclusiveClan: 'haruno' },
  { id: 'limb-blossom', name: 'Limb Blossom', pathId: 'healing', type: 'skill', description: 'Haruno: with a Sauna Leaf, restores a player\'s implanted limb.', exclusiveClan: 'haruno' },
];

export const moveById = (id: string): GameMove | undefined =>
  MOVES.find((m) => m.id === id);
