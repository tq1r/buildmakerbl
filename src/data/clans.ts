import type { Clan } from '../types';

/**
 * Clan data — bonuses and perks summarised from clan cards via the
 * Bloodlines community wiki and the legacy Trello board (checked Dec 2026).
 */
export const CLANS: Clan[] = [
  {
    id: 'senju',
    name: 'Senju',
    tagline: 'Wood Style & earth mastery',
    bonuses: ['+50 Chakra', '+1 hunger bar', 'Earth damage ×1.12'],
    perks: [
      'Extra Wood passives and Deep Forest Emergence',
      'Sturdier clones',
      'Starts with Smoldering Earth and Earth Wall mastered',
    ],
    exclusiveIds: ['wood-suppression', 'branchhold', 'limbspring', 'deep-forest-emergence'],
  },
  {
    id: 'lee',
    name: 'Lee',
    tagline: 'Eight Gates taijutsu',
    bonuses: ['+1 stamina bar', 'M1 damage +20%', '−20 starting Chakra'],
    perks: [
      'Access to Blue Gates and Red Gates',
      'Spawns with Tai Combat',
      'Green Gates comedown does no damage to you',
    ],
    exclusiveIds: ['blue-gates', 'red-gates'],
  },
  {
    id: 'ayuri',
    name: 'Ayuri / Ayrui',
    tagline: 'Purple Lightning',
    bonuses: ['Lightning damage ×1.18 with Purple Lightning'],
    perks: [
      'Purple Lightning: longer ailments, Bleed on lightning moves',
      'Cloak of Lightning Stage 2',
      'Starts with Lightning Stream and Kirin mastered',
    ],
    exclusiveIds: ['lightning-cloak-2', 'purple-lightning'],
  },
  {
    id: 'hoshigaki',
    name: 'Hoshigaki',
    tagline: 'Shark awakening & water power',
    bonuses: ['Water damage ×1.05'],
    perks: [
      'Swims faster and regenerates health ×1.15 in water',
      'Unlocks Shark Transformation (needs Water path)',
      'Starts with Water Pool mastered; hits harder with Samehada',
    ],
    exclusiveIds: ['shark-transformation'],
  },
  {
    id: 'zetsu',
    name: 'Zetsu',
    tagline: 'Cell harvest & burrow',
    bonuses: [],
    perks: [
      'Health regeneration ×1.1 on grass',
      'Burrow unlocked; sturdier clones',
      'Poison immunity after clan progression',
      'Wood Style needs no Senju Arm',
    ],
    exclusiveIds: ['burrow'],
  },
  {
    id: 'uzumaki',
    name: 'Uzumaki',
    tagline: 'Sealing chains & extraction',
    bonuses: ['+30 Chakra', '+1 hunger bar'],
    perks: [
      'Sealing Floor hits 1.2× harder over a wider area',
      'Loses less Life Force per death (20% instead of 25%)',
      'Better chance of becoming a jinchuriki',
      'Three exclusive Sealing abilities',
    ],
    exclusiveIds: ['adamantine-chains', 'extraction-seal', 'beast-extraction'],
  },
  {
    id: 'aburame',
    name: 'Aburame',
    tagline: 'Bug infestation',
    bonuses: ['+10 Chakra', '+1 stamina bar'],
    perks: [
      'Spawns with Infestation',
      'Gains Bugs Swarm during progression',
    ],
    exclusiveIds: ['infestation', 'bugs-swarm'],
  },
  {
    id: 'uchiha',
    name: 'Uchiha',
    tagline: 'Sharingan to Eternal Mangekyo',
    bonuses: ['+10 Chakra', '+1 stamina bar', 'Fire damage ×1.12'],
    perks: [
      'Natural Sharingan awakening and access to Eternal Mangekyo',
      'Starts with Fireball and Kirin mastered',
    ],
    exclusiveIds: [
      'sharingan-1',
      'mangekyo-itachi',
      'mangekyo-obito',
      'mangekyo-sasuke',
      'mangekyo-madara',
      'mangekyo-shisui',
      'ems-itachi',
      'ems-obito',
      'ems-sasuke',
      'ems-madara',
      'ems-shisui',
    ],
  },
  {
    id: 'hyuga',
    name: 'Hyuga',
    tagline: 'Byakugan & Gentle Fist',
    bonuses: ['+10 Chakra'],
    perks: [
      'Melee punches drain 3 chakra from targets',
      'Natural Byakugan with Stage 4 and Stage 5 access',
    ],
    exclusiveIds: ['byakugan-5'],
  },
  {
    id: 'otsutsuki',
    name: 'Otsutsuki',
    tagline: 'Blood weapons & the fifth shard',
    bonuses: ['+10 Chakra', 'Fifth Chakra Shard slot'],
    perks: [
      'Natural Byakugan up to Stage 4',
      'Moon Rags, Blood Weapons and Rift',
      'Blood Weapons block permanent gem infusion',
    ],
    shardCap: 5,
    exclusiveIds: ['rift', 'blood-weapon'],
  },
  {
    id: 'yuki',
    name: 'Yuki',
    tagline: 'Ice Style (event clan)',
    eventExclusive: true,
    bonuses: ['+10 Chakra', '+2 stamina bars', '+0.5 food bars'],
    perks: [
      'Immune to Snowstorms; walks on ice without sliding',
      'Pays less chakra for ice jutsu',
      'Ice Ailment debuffs go from 25% to 50%',
      'Event exclusive — Snowglobe (Winter Shop)',
    ],
    exclusiveIds: ['ice-rain', 'ice-mirror', 'ice-flicker', 'demonic-ice-mirrors'],
  },
  {
    id: 'kaguya',
    name: 'Kaguya',
    tagline: 'Bone arts (event clan)',
    eventExclusive: true,
    bonuses: ['+10 Chakra', '+1 stamina bar', '+1 hunger bar', '5% damage resistance'],
    perks: [
      'Bones and Bone Manipulation',
      'Fists clash with weapons and build blood',
      'Rollable, or obtained with a Curious Bone (Halloween Event)',
    ],
    exclusiveIds: ['bones', 'bone-manipulation'],
  },
  {
    id: 'chinoike',
    name: 'Chinoike',
    tagline: 'Ketsuryugan blood eye',
    bonuses: ['+1 hunger bar'],
    perks: [
      '25% Bleed resistance',
      'Natural Ketsuryugan awakening with Stage 3 access',
    ],
    exclusiveIds: ['ketsuryugan-3'],
  },
  {
    id: 'haruno',
    name: 'Haruno',
    tagline: 'Healing & restoration',
    bonuses: ['+1 hunger bar'],
    perks: [
      'Blossom Touch — healing turns pink and heals for more (needs Healing path)',
      'Limb Blossom — restores implanted limbs with a Sauna Leaf',
    ],
    exclusiveIds: ['blossom-touch', 'limb-blossom'],
  },
  {
    id: 'akimichi',
    name: 'Akimichi',
    tagline: 'Body expansion & butterfly mode',
    bonuses: ['+2 food bars'],
    perks: [
      'Butterfly Mode — chakra regen scales with food bars',
      'Spinning Human Boulder (needs Improved Stomach path)',
    ],
    exclusiveIds: ['butterfly-mode', 'spinning-human-boulder'],
  },
];

export const clanById = (id: string | null | undefined): Clan | undefined =>
  CLANS.find((c) => c.id === id);
