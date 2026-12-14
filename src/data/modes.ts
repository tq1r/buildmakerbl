import type { GameMode } from '../types';

/** Modes & awakenings seeded from the wiki's awakening reference + clan cards. */
export const MODES: GameMode[] = [
  // ── Lee Gates ────────────────────────────────────────────────────────
  {
    id: 'green-gates',
    name: 'Green Gates',
    family: 'Lee Gates',
    description:
      'Speed boost; M1 Flicker Teleport and M2 Primary Lotus. Ending damages the user unless protected by the Lee passive.',
    requires: { paths: ['taijutsu'], note: 'Primary Lotus shares a cooldown with Lion\'s Barrage.' },
    moves: [
      { input: 'M1', name: 'Flicker Teleport' },
      { input: 'M2', name: 'Primary Lotus' },
    ],
  },
  {
    id: 'blue-gates',
    name: 'Blue Gates',
    family: 'Lee Gates',
    exclusiveClan: 'lee',
    description:
      'Higher speed; M1 Flicker, C + M1 Hirudora and M2 Asakujaku. Asakujaku puts Lion\'s Barrage on a global cooldown.',
    requires: { clans: ['lee'], paths: ['taijutsu'] },
    moves: [
      { input: 'M1', name: 'Flicker Teleport' },
      { input: 'C + M1', name: 'Hirudora' },
      { input: 'M2', name: 'Asakujaku' },
    ],
  },
  {
    id: 'red-gates',
    name: 'Red Gates',
    family: 'Lee Gates',
    exclusiveClan: 'lee',
    description:
      'Unlimited jumps/stamina, map-wide target markers, void immunity; M1 global Flicker, C + M1 up to five Sekizo blasts, M2 Night Guy.',
    requires: { clans: ['lee'], paths: ['taijutsu'] },
    moves: [
      { input: 'M1', name: 'Global Flicker' },
      { input: 'C + M1', name: 'Sekizo (×5)' },
      { input: 'M2', name: 'Night Guy' },
    ],
    warning:
      'Cannot be cancelled. Drains Life Force until a wipe; leaving while active wipes immediately.',
  },

  // ── Lightning Cloak ──────────────────────────────────────────────────
  {
    id: 'lightning-cloak-1',
    name: 'Lightning Cloak Stage 1',
    family: 'Lightning Cloak',
    description:
      'Speed boost, M1 teleport, M2 aerial lightning drop; activation refills stamina.',
    requires: { paths: ['lightning'] },
    moves: [
      { input: 'M1', name: 'Lightning Teleport' },
      { input: 'M2', name: 'Lightning Drop' },
    ],
  },
  {
    id: 'lightning-cloak-2',
    name: 'Lightning Cloak Stage 2',
    family: 'Lightning Cloak',
    exclusiveClan: 'ayuri',
    description:
      'Faster movement; adds C + M1 Lariat and C + M2 Lightning Leap, with a stronger drop.',
    requires: { clans: ['ayuri'], paths: ['lightning'], note: 'Advanced Lightning progression.' },
    moves: [
      { input: 'M1', name: 'Lightning Teleport' },
      { input: 'C + M1', name: 'Lariat' },
      { input: 'M2', name: 'Lightning Drop' },
      { input: 'C + M2', name: 'Lightning Leap' },
    ],
  },

  // ── Support ──────────────────────────────────────────────────────────
  {
    id: 'hundred-healings',
    name: 'Hundred Healings',
    family: 'Support',
    description:
      'Fatal hits spend 30 chakra to restore 20 health while chakra remains. M1 links allies and shares Self Purification; M2 pulls allies into a healing/revival sphere.',
    requires: { paths: ['healing'], note: 'M2 has an age-up cooldown; an ally being carried also recovers 5% Life Force.' },
    moves: [
      { input: 'M1', name: 'Healing Bond' },
      { input: 'M2', name: 'Super Revival Healing' },
    ],
  },

  // ── Rinnegan ─────────────────────────────────────────────────────────
  {
    id: 'pains-rinnegan',
    name: "Pain's Rinnegan",
    family: 'Rinnegan',
    description:
      'Reads health/chakra and siphons chakra from blocked jutsu. M1 Almighty Push applies Winded; M2 Universal Pull.',
    requires: { note: 'Rinnegan route or eligible implant. Extraction protection below 20 Sin.' },
    moves: [
      { input: 'M1', name: 'Almighty Push' },
      { input: 'M2', name: 'Universal Pull' },
    ],
  },
  {
    id: 'sasukes-rinnegan',
    name: "Sasuke's Rinnegan",
    family: 'Rinnegan',
    description:
      'Same perception and chakra-block passives. M1 position swap, M2 Chibaku Tensei, C + M2 destination portal.',
    requires: { note: 'Rinnegan route or eligible implant. Portal uses Rift destination names but does not backfire.' },
    moves: [
      { input: 'M1', name: 'Instantaneous Swap' },
      { input: 'M2', name: 'Chibaku Tensei' },
      { input: 'C + M2', name: 'Sasuke Portal' },
    ],
  },

  // ── Sharingan / Mangekyo ─────────────────────────────────────────────
  {
    id: 'sharingan-1',
    name: 'Sharingan (Stages 1–3)',
    family: 'Sharingan',
    exclusiveClan: 'uchiha',
    description:
      'Ocular information passives: reveals health, chakra and held moves; genjutsu resistance grows with stages.',
    requires: { clans: ['uchiha'], note: 'Others need a scooped or implanted eye.' },
    moves: [{ input: 'M1', name: 'HUD Genjutsu' }],
  },
  {
    id: 'mangekyo-itachi',
    name: "Itachi's Mangekyo",
    family: 'Mangekyo',
    exclusiveClan: 'uchiha',
    description: 'M1 delayed Amaterasu at the cursor; M2 Susanoo/Totsuka strike. Shared MS passives: 360 block, dodge out of M1 strings.',
    requires: { clans: ['uchiha'], note: 'Mangekyo awakening route (grip/block targets differ between guides).' },
    moves: [
      { input: 'M1', name: 'Amaterasu' },
      { input: 'M2', name: 'Susanoo Strike' },
    ],
  },
  {
    id: 'mangekyo-obito',
    name: "Obito's Mangekyo",
    family: 'Mangekyo',
    exclusiveClan: 'uchiha',
    description: 'M1 Intangibility with stamina recovery when hit; M2 self-warp into Kamui, C + M2 sends a target there.',
    requires: { clans: ['uchiha'] },
    moves: [
      { input: 'M1', name: 'Intangibility' },
      { input: 'M2', name: 'Kamui Self-Warp' },
      { input: 'C + M2', name: 'Kamui Suck' },
    ],
  },
  {
    id: 'mangekyo-sasuke',
    name: "Sasuke's Mangekyo",
    family: 'Mangekyo',
    exclusiveClan: 'uchiha',
    description: 'M1 skeleton Susanoo with 10% damage reduction; M2 grabs and throws targets.',
    requires: { clans: ['uchiha'] },
    moves: [
      { input: 'M1', name: 'Susanoo Summon' },
      { input: 'M2', name: 'Purple Susanoo Grab' },
    ],
  },
  {
    id: 'mangekyo-madara',
    name: "Madara's Mangekyo",
    family: 'Mangekyo',
    exclusiveClan: 'uchiha',
    description: 'M1 Combat Fluidity lasts seven seconds; M2 fires two azure-flame slashes.',
    requires: { clans: ['uchiha'] },
    moves: [
      { input: 'M1', name: 'Combat Fluidity' },
      { input: 'M2', name: 'Susanoo Cross Slash' },
    ],
  },
  {
    id: 'mangekyo-shisui',
    name: "Shisui's Mangekyo",
    family: 'Mangekyo',
    exclusiveClan: 'uchiha',
    description:
      'M1 skeleton Susanoo with 10% reduction; C + M1 lance thrust, M2 lance throw, C + M2 Kotoamatsukami (cooldown 5 age-ups, 4 with a Senju arm).',
    requires: { clans: ['uchiha'] },
    moves: [
      { input: 'M1', name: 'Shisui Susanoo Summon' },
      { input: 'C + M1', name: 'Shisui Thrust' },
      { input: 'M2', name: 'Shisui Throw' },
      { input: 'C + M2', name: 'Kotoamatsukami' },
    ],
  },
  {
    id: 'ems-itachi',
    name: "Itachi's Eternal Mangekyo",
    family: 'Eternal Mangekyo',
    exclusiveClan: 'uchiha',
    description:
      'Faster Amaterasu without self-hit; Susanoo strike siphons health per target and applies Fire Seal.',
    requires: { clans: ['uchiha'], note: 'EMS progression needs another player\'s eyes and the natural Uchiha route.' },
    moves: [
      { input: 'M1', name: 'Amaterasu' },
      { input: 'M2', name: 'Susanoo Strike' },
    ],
  },
  {
    id: 'ems-obito',
    name: "Obito's Eternal Mangekyo",
    family: 'Eternal Mangekyo',
    exclusiveClan: 'uchiha',
    description:
      'Improves Kamui survival and regeneration; Intangibility also passes through walls.',
    requires: { clans: ['uchiha'], note: 'If Intangibility expires inside a wall, health drains rapidly.' },
    moves: [
      { input: 'M1', name: 'Intangibility' },
      { input: 'M2', name: 'Kamui Self-Warp' },
      { input: 'C + M2', name: 'Kamui Suck' },
    ],
  },
  {
    id: 'ems-sasuke',
    name: "Sasuke's Eternal Mangekyo",
    family: 'Eternal Mangekyo',
    exclusiveClan: 'uchiha',
    description:
      'M1 armoured Susanoo with 20% reduction; M2 three flame arrows that apply unrollable purple flame, C + M2 grab.',
    requires: { clans: ['uchiha'] },
    moves: [
      { input: 'M1', name: 'Susanoo Summon' },
      { input: 'M2', name: 'Armoured Susanoo Flame Arrows' },
      { input: 'C + M2', name: 'Purple Susanoo Grab' },
    ],
  },
  {
    id: 'ems-madara',
    name: "Madara's Eternal Mangekyo",
    family: 'Eternal Mangekyo',
    exclusiveClan: 'uchiha',
    description:
      'Fluidity lasts ten seconds; M2 uses four slashes and C + M2 adds Susanoo Pose, with Clone interactions.',
    requires: { clans: ['uchiha'] },
    moves: [
      { input: 'M1', name: 'Combat Fluidity' },
      { input: 'M2', name: 'Susanoo Quad Slash' },
      { input: 'C + M2', name: 'Susanoo Pose' },
    ],
  },
  {
    id: 'ems-shisui',
    name: "Shisui's Eternal Mangekyo",
    family: 'Eternal Mangekyo',
    exclusiveClan: 'uchiha',
    description:
      'M1 humanoid Susanoo with 20% reduction, special Flicker and the lance/Koto moves. Koto cooldown improves to three age-ups (two with a Senju arm).',
    requires: { clans: ['uchiha'] },
    moves: [
      { input: 'M1', name: 'Shisui Susanoo Summon' },
      { input: 'C + M1', name: 'Shisui Thrust' },
      { input: 'M2', name: 'Shisui Throw' },
      { input: 'C + M2', name: 'Kotoamatsukami' },
    ],
  },

  // ── Byakugan ─────────────────────────────────────────────────────────
  {
    id: 'byakugan-1',
    name: 'Byakugan (Stages 1–4)',
    family: 'Byakugan',
    description:
      'Perception, rotation and palm techniques. Otsutsuki awaken naturally to Stage 4; newer guidance includes Otsutsuki for Stage 4.',
    requires: { clans: ['hyuga', 'otsutsuki'], note: 'Non-Hyuga eligibility for later stages is unconfirmed.' },
    moves: [
      { input: 'M1', name: 'Rotation' },
      { input: 'M2', name: '64 Palms' },
    ],
  },
  {
    id: 'byakugan-5',
    name: 'Byakugan Stage 5',
    family: 'Byakugan',
    exclusiveClan: 'hyuga',
    description:
      'Health/chakra perception and M1 chakra drain. Neji variant: Vacuum Rotation + 128 Palms; Hinata variant: Explosive Rotation + Twin Lions Barrage (bypasses block).',
    requires: { clans: ['hyuga'], note: 'Stage 5 Hyuga route. !togglebyakugan changes the visual filter.' },
    moves: [
      { input: 'M1', name: 'Vacuum / Explosive Rotation' },
      { input: 'M2', name: '128 Palms / Twin Lions Barrage' },
    ],
  },

  // ── Ketsuryugan ──────────────────────────────────────────────────────
  {
    id: 'ketsuryugan-3',
    name: 'Ketsuryugan Stage 3',
    family: 'Ketsuryugan',
    exclusiveClan: 'chinoike',
    description:
      'Blood perception, explosion at full blood, M1 Triple Blood Dragons, C + M1 Blood Arrow and M2 multi-target Blood Transfusion. Dragon and arrow attacks also build your blood meter.',
    requires: { clans: ['chinoike'], note: 'Chinoike progression through stages 1–3.' },
    moves: [
      { input: 'M1', name: 'Triple Blood Dragons' },
      { input: 'C + M1', name: 'Blood Arrow' },
      { input: 'M2', name: 'Blood Transfusion' },
    ],
  },

  // ── Uzumaki Sealing ──────────────────────────────────────────────────
  {
    id: 'adamantine-chains',
    name: 'Adamantine Sealing Chains',
    family: 'Uzumaki Sealing',
    exclusiveClan: 'uzumaki',
    description:
      'Normal and weapon M1s apply chains. M1 Protruding Chains; M2 Chains of the Wild. Victims cannot cast and their modes drain twice as fast.',
    requires: { clans: ['uzumaki'], paths: ['sealing'] },
    moves: [
      { input: 'M1', name: 'Protruding Chains' },
      { input: 'M2', name: 'Chains of the Wild' },
    ],
  },
  {
    id: 'extraction-seal',
    name: 'Extraction Seal',
    family: 'Uzumaki Sealing',
    exclusiveClan: 'uzumaki',
    description:
      'Chance to extract a knocked player\'s eyes. Blessing and some low-Sin eyes are protected; a failed victim gains protection until aging.',
    requires: { clans: ['uzumaki'], paths: ['sealing'] },
    moves: [{ input: 'M1', name: 'Extraction Seal' }],
  },
  {
    id: 'beast-extraction',
    name: 'Beast Extraction',
    family: 'Uzumaki Sealing',
    exclusiveClan: 'uzumaki',
    description:
      'Chance to extract a knocked player\'s tailed beast. Stage 4 cloaks stay safe unless the target has over 20 Sin.',
    requires: { clans: ['uzumaki'], paths: ['sealing'] },
    moves: [{ input: 'M1', name: 'Beast Extraction' }],
  },

  // ── Clan awakenings ──────────────────────────────────────────────────
  {
    id: 'infestation',
    name: 'Infestation',
    family: 'Clan Awakenings',
    exclusiveClan: 'aburame',
    description:
      'Bug-coated arms apply bugs through melee/weapon attacks; each bugged player adds 10% chakra regeneration for you.',
    requires: { clans: ['aburame'] },
    moves: [{ input: 'Passive', name: 'Bugs Ailment' }],
  },
  {
    id: 'bugs-swarm',
    name: 'Bugs Swarm',
    family: 'Clan Awakenings',
    exclusiveClan: 'aburame',
    description: 'M1 damaging swarm around the user; M2 forward bugs with a stun.',
    requires: { clans: ['aburame'] },
    moves: [
      { input: 'M1', name: 'Bugs Swarm' },
      { input: 'M2', name: 'Bugs Strike' },
    ],
  },
  {
    id: 'burrow',
    name: 'Burrow',
    family: 'Clan Awakenings',
    exclusiveClan: 'zetsu',
    description:
      'M1 sinks into suitable ground with hyperarmor and boosted regen; M2 teleports and releases poison after the upgrade.',
    requires: { clans: ['zetsu'] },
    moves: [
      { input: 'M1', name: 'Burrow' },
      { input: 'M2', name: 'Burrow Teleport' },
    ],
  },
  {
    id: 'shark-transformation',
    name: 'Shark Transformation',
    family: 'Clan Awakenings',
    exclusiveClan: 'hoshigaki',
    description:
      'Replaces normal attacks with claws; M1 Water Region traps the area in a shark-filled bubble.',
    requires: { clans: ['hoshigaki'], paths: ['water'] },
    moves: [{ input: 'M1', name: 'Water Region' }],
  },
  {
    id: 'bones',
    name: 'Bones',
    family: 'Clan Awakenings',
    exclusiveClan: 'kaguya',
    description:
      'Fists clash with weapons and build blood; attackers build blood against your block. Broken armor no longer permits guardbreaks or chip damage.',
    requires: { clans: ['kaguya'] },
    moves: [{ input: 'M1', name: 'Bones' }],
  },
  {
    id: 'bone-manipulation',
    name: 'Bone Manipulation',
    family: 'Clan Awakenings',
    exclusiveClan: 'kaguya',
    description:
      'Keeps every Bones passive, adds a 360 block and another 10% damage resistance, plus Drilling Bones and the Willow/Fern dances.',
    requires: { clans: ['kaguya'], note: "Kaguya's advanced trial." },
    moves: [
      { input: 'M1', name: 'Drilling Bones' },
      { input: 'C + M1', name: 'Willow Dance' },
      { input: 'M2', name: 'Fern Dance' },
    ],
  },
  {
    id: 'butterfly-mode',
    name: 'Butterfly Mode',
    family: 'Clan Awakenings',
    exclusiveClan: 'akimichi',
    description:
      'M1 flight and M2 sealing slam; chakra regeneration scales with your food bars. Stage 2 improves flight and adds a chakra-regeneration area.',
    requires: { clans: ['akimichi'], note: 'Prepare 8 food counters for entry (sources say 7.5–8).' },
    moves: [
      { input: 'M1', name: 'Butterfly Flight' },
      { input: 'M2', name: 'Butterfly Slam' },
    ],
  },
  {
    id: 'spinning-human-boulder',
    name: 'Spinning Human Boulder',
    family: 'Clan Awakenings',
    exclusiveClan: 'akimichi',
    description: 'Rolling body-expansion attack with a jump-to-slam follow-up.',
    requires: { clans: ['akimichi'], paths: ['stomach'] },
    moves: [{ input: 'M1', name: 'Spinning Human Boulder' }],
  },
  {
    id: 'rift',
    name: 'Rift',
    family: 'Clan Awakenings',
    exclusiveClan: 'otsutsuki',
    description: 'Opens a portal to a named destination.',
    requires: { clans: ['otsutsuki'], note: 'Otsutsuki route; needs a Chakra Fruit. A red/backfired Rift can send you somewhere dangerous.' },
    moves: [{ input: 'M1', name: 'Rift' }],
  },

  // ── Jinchuriki ───────────────────────────────────────────────────────
  {
    id: 'jinchuriki-3',
    name: 'Jinchuriki Stage 3',
    family: 'Jinchuriki',
    description:
      'Automatic near-death state from active Stage 2; C + M1 beast bomb and restricted other jutsu.',
    requires: { note: 'Jinchuriki progression: seal a tailed beast, weaken its seal, win the inner battle.' },
    moves: [{ input: 'C + M1', name: 'Beast Bomb' }],
    warning: 'Cannot be manually activated; ending kills and costs Life Force.',
  },
  {
    id: 'shukaku-cloak',
    name: 'Shukaku Cloak',
    family: 'Jinchuriki',
    description:
      'Defensive regeneration cloak. M1 lunge, C + M1 beast bomb, M2 Arm Emerge on Magnetic targets, C + M2 sandstorm.',
    requires: { note: 'Stage 4 beast progression.' },
    moves: [
      { input: 'M1', name: 'Lunge' },
      { input: 'C + M1', name: 'Beast Bomb' },
      { input: 'M2', name: 'Arm Emerge' },
      { input: 'C + M2', name: 'Sandstorm' },
    ],
  },
  {
    id: 'matatabi-cloak',
    name: 'Matatabi Cloak',
    family: 'Jinchuriki',
    description:
      'Speed and fall protection. M1 Zig Zag, C + M1 beast bomb, M2 Cross Slash, C + M2 blue-fire projectiles.',
    requires: { note: 'Stage 4 beast progression.' },
    moves: [
      { input: 'M1', name: 'Zig Zag' },
      { input: 'C + M1', name: 'Beast Bomb' },
      { input: 'M2', name: 'Cross Slash' },
      { input: 'C + M2', name: 'Blue Fire Projectiles' },
    ],
  },
  {
    id: 'isobu-cloak',
    name: 'Isobu Cloak',
    family: 'Jinchuriki',
    description:
      'Defense, regeneration, water attacks and swimming dash. M1 Coral Emerge, C + M1 bomb, M2 coral bash, C + M2 swallow arena.',
    requires: { note: 'Stage 4 beast progression.' },
    moves: [
      { input: 'M1', name: 'Coral Emerge' },
      { input: 'C + M1', name: 'Beast Bomb' },
      { input: 'M2', name: 'Coral Bash' },
      { input: 'C + M2', name: 'Swallow Arena' },
    ],
  },
];

export const modeById = (id: string): GameMode | undefined =>
  MODES.find((m) => m.id === id);
