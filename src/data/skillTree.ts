import { MOVES, moveById } from './moves';

/**
 * Interactive skill-tree topology and layout.
 *
 * Geometry follows the community wiki's "Bloodlines Skill Tree (Interactive
 * Preview)": straight connector lines, 104px nodes, 255px horizontal pitch,
 * ±102/±157 diagonals. The `REF_POS` coordinates are the exact node positions
 * captured from that page; every other node is auto-placed along its branch
 * lane with collision avoidance (min 150px between node centres).
 */

export interface TreeEdge {
  parent: string;
  child: string;
}

export interface PlacedNode {
  id: string;
  x: number;
  y: number;
  parentId: string | null;
  branch: string; // path id (or 'core')
}

/** Branch lane direction vectors (world px per step). */
const DIR = {
  right: [255, 0] as const,
  left: [-255, 0] as const,
  down: [0, 156] as const,
  up: [0, -255] as const,
  upLeft: [-102, -183] as const,
  upRight: [102, -183] as const,
  diagUpLeft: [-102, -157] as const,
};

/** Exact positions captured from the reference preview (world coords). */
export const REF_POSITIONS: Record<string, [number, number]> = {
  substitution: [0, 0],
  'improved-stamina': [-255, 0],
  'improved-stomach': [255, 0],
  'double-harvest': [510, 0],
  'doubled-produce': [765, 0],
  'gourmet-secrets': [1020, 0],
  'fruit-summoning': [1275, -105],
  'bowl-summoning': [1275, 105],
  'weighted-kick': [-102, -157],
  'aerial-heavy-attack': [102, -157],
  'triple-jump': [0, -314],
  'chakra-arrow-barrage': [307, -261],
  'gold-infusions': [-102, -470],
  'increased-infusion-time': [102, -470],
  'chip-damage': [0, -627],
  'asumai-one-two': [-305, -680],
  'vertical-slash': [0, -861], // reference showed blinding-strike here; opener takes the spot
  'greatsword-training': [184, -810],
  'twin-strike': [307, -680],
  'kunai-throw': [-184, -810],
  'critical-damage': [-286, -993],
  'multi-kunai-throw': [-388, -1176],
  'wired-kunai': [-490, -1359],
  'kunai-spin': [-592, -1542],
  'chakra-tree-jump': [-102, 156],
  'chakra-feet': [102, 156],
  'basics-of-summoning': [357, 364],
  'chakra-charge': [102, 469],
  'chakra-dash': [102, 782],
  'feather-genjutsu': [-153, 625],
  'fog-illusion': [-408, 625],
  'scrambled-mind': [-663, 625],
  'crow-illusion': [-918, 625],
  'genjutsu-release': [-1173, 625],
  izanagi: [-1428, 625],
};

/**
 * Full edge list. Order matters: parents are placed before children.
 * Rows of sibling moves chain horizontally exactly like the reference
 * (genjutsu row, element row), each branch's own moves run down its lane.
 */
const EDGES: TreeEdge[] = [
  // ── Core spine ───────────────────────────────────────────────────────
  { parent: 'substitution', child: 'chakra-tree-jump' },
  { parent: 'substitution', child: 'chakra-feet' },
  { parent: 'chakra-feet', child: 'chakra-charge' },
  { parent: 'chakra-charge', child: 'chakra-dash' },
  { parent: 'chakra-dash', child: 'chakra-pellet' },
  { parent: 'substitution', child: 'aerial-heavy-attack' },
  { parent: 'aerial-heavy-attack', child: 'triple-jump' },
  { parent: 'triple-jump', child: 'gold-infusions' },
  { parent: 'triple-jump', child: 'increased-infusion-time' },
  { parent: 'increased-infusion-time', child: 'chip-damage' },

  // ── Food lane (right) ────────────────────────────────────────────────
  { parent: 'substitution', child: 'improved-stomach' },
  { parent: 'improved-stomach', child: 'double-harvest' },
  { parent: 'double-harvest', child: 'doubled-produce' },
  { parent: 'doubled-produce', child: 'gourmet-secrets' },
  { parent: 'gourmet-secrets', child: 'fruit-summoning' },
  { parent: 'gourmet-secrets', child: 'bowl-summoning' },

  // ── Stamina lane (left) ──────────────────────────────────────────────
  { parent: 'substitution', child: 'improved-stamina' },
  { parent: 'improved-stamina', child: 'core-strength' },
  { parent: 'core-strength', child: 'efficient-substitution' },
  { parent: 'efficient-substitution', child: 'light-weight' },
  { parent: 'light-weight', child: 'aerial-backflip' },
  { parent: 'aerial-backflip', child: 'effortless' },
  { parent: 'effortless', child: 'flicker-step' },

  // ── Taijutsu lane (up-left from root) ───────────────────────────────
  { parent: 'substitution', child: 'weighted-kick' },
  { parent: 'weighted-kick', child: 'leaf-whirlwind' },
  { parent: 'leaf-whirlwind', child: 'improved-whirlwind' },
  { parent: 'improved-whirlwind', child: 'dynamic-entry' },
  { parent: 'dynamic-entry', child: 'lions-barrage' },
  { parent: 'lions-barrage', child: 'improved-barrage' },
  { parent: 'improved-barrage', child: 'taijutsu-combat' },
  { parent: 'taijutsu-combat', child: 'chakra-punch' },

  // ── Weapon fans from chip damage ────────────────────────────────────
  { parent: 'chip-damage', child: 'kunai-throw' },
  { parent: 'kunai-throw', child: 'critical-damage' },
  { parent: 'critical-damage', child: 'multi-kunai-throw' },
  { parent: 'multi-kunai-throw', child: 'wired-kunai' },
  { parent: 'wired-kunai', child: 'kunai-spin' },

  { parent: 'chip-damage', child: 'vertical-slash' },
  { parent: 'vertical-slash', child: 'blinding-strike' },
  { parent: 'blinding-strike', child: 'thrusting-strike' },
  { parent: 'thrusting-strike', child: 'triple-slash' },

  { parent: 'chip-damage', child: 'greatsword-training' },
  { parent: 'greatsword-training', child: 'hyper-roar' },
  { parent: 'hyper-roar', child: 'cleaved-rush' },

  { parent: 'chip-damage', child: 'twin-strike' },
  { parent: 'twin-strike', child: 'charged-ram' },
  { parent: 'charged-ram', child: 'chain-pull' },
  { parent: 'chain-pull', child: 'overhead-spin' },
  { parent: 'overhead-spin', child: 'spinning-glide' },
  { parent: 'spinning-glide', child: 'chakra-infused-slam' },

  { parent: 'chip-damage', child: 'asumai-one-two' },
  { parent: 'asumai-one-two', child: 'spinning-dash' },
  { parent: 'spinning-dash', child: 'asumai-dance' },

  { parent: 'aerial-heavy-attack', child: 'chakra-arrow-barrage' },
  { parent: 'chakra-arrow-barrage', child: 'piercing-chakra-arrow' },

  // ── Summoning row (right, under food) ───────────────────────────────
  { parent: 'chakra-feet', child: 'basics-of-summoning' },
  { parent: 'basics-of-summoning', child: 'cratos-summoning' },
  { parent: 'cratos-summoning', child: 'barbarian-summoning' },
  { parent: 'barbarian-summoning', child: 'pentadummy-summoning' },
  { parent: 'pentadummy-summoning', child: 'summoning-mastery' },
  { parent: 'summoning-mastery', child: 'barbarit-summoning' },

  // ── Genjutsu row (left, under root) ─────────────────────────────────
  { parent: 'chakra-charge', child: 'feather-genjutsu' },
  { parent: 'feather-genjutsu', child: 'fog-illusion' },
  { parent: 'fog-illusion', child: 'scrambled-mind' },
  { parent: 'scrambled-mind', child: 'crow-illusion' },
  { parent: 'crow-illusion', child: 'genjutsu-release' },
  { parent: 'genjutsu-release', child: 'izanagi' },

  // ── Chakra utility lane (straight down from chakra dash) ────────────
  { parent: 'chakra-dash', child: 'chakra-exchange' },
  { parent: 'chakra-exchange', child: 'chakra-land' },
  { parent: 'chakra-land', child: 'chakra-sense' },
  { parent: 'chakra-sense', child: 'chakra-zone' },
  { parent: 'chakra-zone', child: 'chakra-resurrection' },

  // ── Sealing / Healing / Clones row (left, y = 938) ──────────────────
  { parent: 'chakra-dash', child: 'sealing-floor' },
  { parent: 'sealing-floor', child: 'binding-seal' },
  { parent: 'binding-seal', child: 'sealing-banners' },
  { parent: 'sealing-banners', child: 'sealing-barrier-rod' },
  { parent: 'sealing-floor', child: 'revival-healing' },
  { parent: 'revival-healing', child: 'healing-zone' },
  { parent: 'healing-zone', child: 'self-purification' },
  { parent: 'self-purification', child: 'injury-heal' },
  { parent: 'injury-heal', child: 'self-injury-heal' },
  { parent: 'self-injury-heal', child: 'yin-seal' },
  { parent: 'yin-seal', child: 'coalescence' },
  { parent: 'revival-healing', child: 'clone-decoy' },
  { parent: 'clone-decoy', child: 'clone-swap' },
  { parent: 'clone-swap', child: 'bamboozle' },
  { parent: 'bamboozle', child: 'clone-throw' },
  { parent: 'clone-throw', child: 'duo-throw' },
  { parent: 'duo-throw', child: 'durable-clones' },
  { parent: 'durable-clones', child: 'multi-shadow-clones' },

  // ── Element row (right, y = 938) + lanes straight down ─────────────
  { parent: 'chakra-dash', child: 'fireball' },
  { parent: 'fireball', child: 'phoenix-flowers' },
  { parent: 'phoenix-flowers', child: 'dragonic-flames' },
  { parent: 'dragonic-flames', child: 'flame-company' },
  { parent: 'flame-company', child: 'fire-seal' },
  { parent: 'fire-seal', child: 'twin-flame-dragons' },

  { parent: 'fireball', child: 'smoldering-earth' }, // element row hop
  { parent: 'smoldering-earth', child: 'earth-wall' },
  { parent: 'earth-wall', child: 'earth-dragon' },
  { parent: 'earth-dragon', child: 'earth-slam' },
  { parent: 'earth-slam', child: 'dome-defense' },
  { parent: 'dome-defense', child: 'earth-golem' },

  { parent: 'smoldering-earth', child: 'water-pool' }, // element row hop
  { parent: 'water-pool', child: 'water-fountain' },
  { parent: 'water-fountain', child: 'water-dragon' },
  { parent: 'water-dragon', child: 'water-prison' },
  { parent: 'water-prison', child: 'water-wave' },
  { parent: 'water-wave', child: 'pool-expansion' },

  { parent: 'water-pool', child: 'chidori' }, // element row hop
  { parent: 'chidori', child: 'lightning-stream' },
  { parent: 'lightning-stream', child: 'lightning-ripple' },
  { parent: 'lightning-ripple', child: 'lightning-strike' },
  { parent: 'lightning-strike', child: 'kirin' },
  { parent: 'kirin', child: 'lightning-dodge' },

  { parent: 'chidori', child: 'rising-wind' }, // element row hop
  { parent: 'rising-wind', child: 'gale-palm' },
  { parent: 'gale-palm', child: 'wind-tornado' },
  { parent: 'wind-tornado', child: 'wind-discs' },
  { parent: 'wind-discs', child: 'rasengan' },
  { parent: 'rasengan', child: 'rasengan-barrage' },
  { parent: 'rasengan-barrage', child: 'rasenshuriken' },

  { parent: 'rising-wind', child: 'ice-spikes' }, // element row hop
  { parent: 'ice-spikes', child: 'ice-dragon' },
  { parent: 'ice-dragon', child: 'ice-skate' },
  { parent: 'ice-skate', child: 'ice-floor' },
  { parent: 'ice-floor', child: 'ice-rain' },
  { parent: 'ice-rain', child: 'ice-mirror' },
  { parent: 'ice-mirror', child: 'ice-flicker' },
  { parent: 'ice-flicker', child: 'demonic-ice-mirrors' },

  { parent: 'ice-spikes', child: 'wood-style' }, // element row hop
  { parent: 'wood-style', child: 'wooden-roots' },
  { parent: 'wooden-roots', child: 'wooden-spire' },
  { parent: 'wooden-spire', child: 'wooden-dragon' },
  { parent: 'wooden-dragon', child: 'wood-seal' },
  { parent: 'wood-seal', child: 'wood-suppression' },
  { parent: 'wood-suppression', child: 'branchhold' },
  { parent: 'branchhold', child: 'limbspring' },
  { parent: 'limbspring', child: 'deep-forest-emergence' },
];

/** Preferred direction per branch (child id → step vector). */
const BRANCH_DIR: Record<string, readonly [number, number]> = {
  // stamina + taijutsu run left
  'core-strength': DIR.left,
  'efficient-substitution': DIR.left,
  'light-weight': DIR.left,
  'aerial-backflip': DIR.left,
  effortless: DIR.left,
  'flicker-step': DIR.left,
  'leaf-whirlwind': DIR.left,
  'improved-whirlwind': DIR.left,
  'dynamic-entry': DIR.left,
  'lions-barrage': DIR.left,
  'improved-barrage': DIR.left,
  'taijutsu-combat': DIR.left,
  'chakra-punch': DIR.left,
  // sword runs up
  'blinding-strike': DIR.up,
  'thrusting-strike': DIR.up,
  'triple-slash': DIR.up,
  // greatsword / spear / bow run up-right
  'hyper-roar': DIR.upRight,
  'cleaved-rush': DIR.upRight,
  'charged-ram': DIR.upRight,
  'chain-pull': DIR.upRight,
  'overhead-spin': DIR.upRight,
  'spinning-glide': DIR.upRight,
  'chakra-infused-slam': DIR.upRight,
  'piercing-chakra-arrow': DIR.upRight,
  // asumai runs up-left (kunai lane already placed from the reference)
  'spinning-dash': DIR.upLeft,
  'asumai-dance': DIR.upLeft,
  // everything below runs down
  'chakra-pellet': DIR.right,
};

const DEFAULT_DOWN: readonly [number, number] = DIR.down;

/** Fallback directions tried when a preferred slot is occupied. */
const FALLBACKS: readonly (readonly [number, number])[] = [
  DIR.down,
  DIR.right,
  DIR.left,
  DIR.up,
  [255, 156],
  [-255, 156],
  [255, -156],
  [-255, -156],
  [0, 313],
  [313, 0],
  [-313, 0],
  [0, -313],
  [184, 183],
  [-184, 183],
  [184, -183],
  [-184, -183],
];

const MIN_DIST = 150;

const buildLayout = (): Map<string, PlacedNode> => {
  const placed = new Map<string, PlacedNode>();

  const isFree = (x: number, y: number, exceptId: string): boolean => {
    for (const n of placed.values()) {
      if (n.id === exceptId) continue;
      const dx = n.x - x;
      const dy = n.y - y;
      if (dx * dx + dy * dy < MIN_DIST * MIN_DIST) return false;
    }
    return true;
  };

  const put = (id: string, x: number, y: number, parentId: string | null) => {
    const move = moveById(id);
    placed.set(id, {
      id,
      x,
      y,
      parentId,
      branch: move?.pathId ?? 'core',
    });
  };

  // 1. Reference positions first (they define the recognisable skeleton).
  for (const [id, [x, y]] of Object.entries(REF_POSITIONS)) {
    put(id, x, y, null); // parents filled in pass 3
  }

  // 2. Auto-place every remaining node along its branch lane.
  for (const edge of EDGES) {
    if (placed.has(edge.child)) continue;
    const parent = placed.get(edge.parent);
    if (!parent) throw new Error(`layout: missing parent ${edge.parent}`);

    const preferred = BRANCH_DIR[edge.child] ?? DEFAULT_DOWN;
    const candidates: (readonly [number, number])[] = [
      preferred,
      ...FALLBACKS.filter((f) => f[0] !== preferred[0] || f[1] !== preferred[1]),
    ];

    let placedOk = false;
    for (const [dx, dy] of candidates) {
      const x = parent.x + dx;
      const y = parent.y + dy;
      if (isFree(x, y, edge.child)) {
        put(edge.child, x, y, edge.parent);
        placedOk = true;
        break;
      }
    }
    if (!placedOk) {
      // Last resort: spiral outward from the parent until a free slot appears.
      for (let r = 1; r <= 12 && !placedOk; r++) {
        for (const [dx, dy] of candidates) {
          const x = parent.x + dx * r;
          const y = parent.y + dy * r;
          if (isFree(x, y, edge.child)) {
            put(edge.child, x, y, edge.parent);
            placedOk = true;
            break;
          }
        }
      }
    }
    if (!placedOk) throw new Error(`layout: no free slot for ${edge.child}`);
  }

  // 3. Wire parents for reference-placed nodes.
  for (const edge of EDGES) {
    const node = placed.get(edge.child);
    if (node && node.parentId === null && edge.child !== 'substitution') {
      node.parentId = edge.parent;
    }
  }
  const root = placed.get('substitution');
  if (root) root.parentId = null;

  return placed;
};

export const TREE_NODES: PlacedNode[] = [...buildLayout().values()];
export const TREE_EDGES: TreeEdge[] = EDGES;

export const NODE_BY_ID: Map<string, PlacedNode> = new Map(
  TREE_NODES.map((n) => [n.id, n]),
);

export const ICONS: Record<string, string> = {
  substitution: '/icons/substitution.png',
  'aerial-heavy-attack': '/icons/aerial-heavy-attack.png',
  'triple-jump': '/icons/triple-jump.png',
  'chip-damage': '/icons/chip-damage.png',
  'twin-strike': '/icons/twin-strike.png',
  'kunai-throw': '/icons/kunai-throw.png',
  'multi-kunai-throw': '/icons/multi-kunai-throw.png',
  'wired-kunai': '/icons/wired-kunai.png',
  'chakra-tree-jump': '/icons/chakra-tree-jump.png',
  'chakra-feet': '/icons/chakra-feet.png',
  'chakra-charge': '/icons/chakra-charge.png',
  'chakra-dash': '/icons/chakra-dash.png',
};

/** Moves that exist on the tree (excludes clan pseudo-passives). */
export const TREE_MOVE_IDS: Set<string> = new Set(TREE_NODES.map((n) => n.id));

// Sanity: every tree node must be a real move.
for (const id of TREE_MOVE_IDS) {
  if (!moveById(id)) throw new Error(`skillTree: unknown move "${id}"`);
}

const parentOf = new Map<string, string | null>(
  TREE_NODES.map((n) => [n.id, n.parentId]),
);

export const ancestorsOf = (id: string): string[] => {
  const out: string[] = [];
  let cur = parentOf.get(id) ?? null;
  while (cur) {
    out.push(cur);
    cur = parentOf.get(cur) ?? null;
  }
  return out.reverse();
};

export const descendantsOf = (id: string): string[] => {
  const children = new Map<string, string[]>();
  for (const n of TREE_NODES) {
    if (!n.parentId) continue;
    const arr = children.get(n.parentId) ?? [];
    arr.push(n.id);
    children.set(n.parentId, arr);
  }
  const out: string[] = [];
  const stack = [...(children.get(id) ?? [])];
  while (stack.length) {
    const cur = stack.pop()!;
    out.push(cur);
    stack.push(...(children.get(cur) ?? []));
  }
  return out;
};

/** Moves in tree order (used for stable rendering). */
export const allTreeMoves = () => TREE_NODES.map((n) => moveById(n.id)!).filter(Boolean);

export { MOVES };
