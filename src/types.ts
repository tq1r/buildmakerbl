// Shared domain types for the Bloodlines Build Maker.
// Data seeded from the Bloodlines community wiki (bloodlines-wiki.pages.dev)
// and the legacy community Trello board, Sept–Dec 2026 snapshots.

export type MoveType = 'skill' | 'passive' | 'm1' | 'm2' | 'ultimate';

export type PathCategory =
  | 'core'
  | 'weapon'
  | 'element'
  | 'utility'
  | 'special';

export interface ClanCostOverride {
  ryo?: number;
  acumen?: number;
  fragments?: number;
  items?: string[];
}

export interface Clan {
  id: string;
  name: string;
  tagline: string;
  eventExclusive?: boolean;
  shardCap?: number; // overrides the default 4 (Otsutsuki = 5)
  bonuses: string[];
  perks: string[];
  exclusiveIds: string[]; // mode / move ids unlocked only by this clan
}

export interface SkillPath {
  id: string;
  name: string;
  category: PathCategory;
  description: string;
  /** Chakra Shard cost to start the branch (null = cost not documented). */
  shardCost: number | null;
  ryo: number;
  fragments: number;
  acumen: number;
  scrolls: string[];
  items: string[];
  /** Extra cost when a specific clan takes this path (e.g. Hoshigaki Water). */
  clanOverrides?: Record<string, ClanCostOverride>;
  /** Clans for whom this branch is exclusive / gated. */
  exclusiveClan?: string;
  moveIds: string[];
}

export interface GameMove {
  id: string;
  name: string;
  pathId: string;
  type: MoveType;
  description: string;
  /** Only unlockable by this clan. */
  exclusiveClan?: string;
  /** Permanently excludes these move ids (and vice versa). */
  conflictsWith?: string[];
}

export interface ModeRequirement {
  paths?: string[];
  clans?: string[];
  /** Free-text requirement (progression step, item, implant...). */
  note?: string;
}

export interface ModeMove {
  input: string;
  name: string;
}

export interface GameMode {
  id: string;
  name: string;
  family: string;
  stages?: string;
  description: string;
  requires: ModeRequirement;
  moves: ModeMove[];
  warning?: string;
  exclusiveClan?: string;
}

export interface Trait {
  id: string;
  name: string;
  kind: 'trait' | 'flaw';
  effect: string;
}

export interface Weapon {
  id: string;
  name: string;
  pathId: string;
  family: string;
  shop: string;
  requires: string[];
  effect: string;
}

export type ArmorTier = 'starter' | 'base' | 'ascended' | 'rank';

export interface ArmorStat {
  label: string;
  value: string;
}

export interface Armor {
  id: string;
  name: string;
  tier: ArmorTier;
  /** Community nickname, e.g. "Itachi armor". */
  tag?: string;
  vendor: string;
  /** Cost line: ryo, materials, rank, event currency… */
  requires: string[];
  stats: ArmorStat[];
  note?: string;
  /** Only equippable by this clan (e.g. Moon Rags → Otsutsuki). */
  exclusiveClan?: string;
  /** Original in-game tooltip panel captured by the wiki. */
  image?: string;
}

export interface BuildState {
  name: string;
  clan: string | null;
  paths: string[];
  moves: string[];
  modes: string[];
  traits: string[];
  flaws: string[];
  weapon: string | null;
  armor: string | null;
}

export interface SavedBuild {
  id: string;
  name: string;
  state: BuildState;
  updatedAt: number;
}

export type Severity = 'error' | 'warning' | 'info';

export interface ValidationIssue {
  severity: Severity;
  message: string;
  fix?: { kind: 'path' | 'clan' | 'mode' | 'weapon' | 'move'; id: string };
}

export interface BudgetTotals {
  shards: number;
  shardCap: number;
  ryo: number;
  ryoCap: number;
  acumen: number;
  acumenCap: number;
  fragments: number;
  items: Record<string, number>;
  ageUpsNeeded: number;
  unknownCostPaths: number;
}

export const CAPS = {
  ryo: 5000,
  acumen: 1000,
  shards: 4,
  shardsOtsutsuki: 5,
} as const;
