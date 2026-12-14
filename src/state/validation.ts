import type {
  BudgetTotals,
  BuildState,
  ValidationIssue,
} from '../types';
import { CAPS } from '../types';
import { CLANS, clanById } from '../data/clans';
import { PATHS, pathById } from '../data/paths';
import { moveById } from '../data/moves';
import { modeById } from '../data/modes';
import { weaponById } from '../data/traits';
import { armorById } from '../data/armor';

const addItem = (items: Record<string, number>, name: string) => {
  items[name] = (items[name] ?? 0) + 1;
};

const expandItem = (raw: string): string[] => {
  // "3× Ground Gems" → three entries so counts aggregate naturally.
  const m = raw.match(/^(\d+)×\s*(.+)$/);
  if (m) return Array.from({ length: Number(m[1]) }, () => m[2]);
  if (raw.startsWith('2×')) return [raw.slice(2).trim(), raw.slice(2).trim()];
  return [raw];
};

export const computeTotals = (state: BuildState): BudgetTotals => {
  const clan = clanById(state.clan);
  const items: Record<string, number> = {};
  let shards = 0;
  let ryo = 0;
  let acumen = 0;
  let fragments = 0;
  let unknownCostPaths = 0;

  for (const id of state.paths) {
    const path = pathById(id);
    if (!path) continue;
    if (path.shardCost === null) {
      unknownCostPaths += 1;
      continue;
    }
    shards += path.shardCost;
    ryo += path.ryo;
    acumen += path.acumen;
    fragments += path.fragments;
    path.scrolls.forEach((s) => addItem(items, s));
    path.items.forEach((i) => expandItem(i).forEach((x) => addItem(items, x)));

    const override = clan ? path.clanOverrides?.[clan.id] : undefined;
    if (override) {
      ryo += override.ryo ?? 0;
      acumen += override.acumen ?? 0;
      fragments += override.fragments ?? 0;
      (override.items ?? []).forEach((i) => expandItem(i).forEach((x) => addItem(items, x)));
    }
  }

  const shardCap = clan?.shardCap ?? CAPS.shards;

  return {
    shards,
    shardCap,
    ryo,
    ryoCap: CAPS.ryo,
    acumen,
    acumenCap: CAPS.acumen,
    fragments,
    items,
    ageUpsNeeded: shards,
    unknownCostPaths,
  };
};

export const validate = (state: BuildState): ValidationIssue[] => {
  const issues: ValidationIssue[] = [];
  const totals = computeTotals(state);
  const clan = clanById(state.clan);

  // ── Budgets ──────────────────────────────────────────────────────────
  if (totals.shards > totals.shardCap) {
    issues.push({
      severity: 'error',
      message: `Over the Chakra Shard cap: ${totals.shards}/${totals.shardCap}. ${
        clan?.name ?? 'Your clan'
      } can only fund ${totals.shardCap} branches (one Shard per age-up).`,
    });
  }
  if (totals.ryo > totals.ryoCap) {
    issues.push({
      severity: 'error',
      message: `Ryo total ${totals.ryo} exceeds the ${totals.ryoCap} Ryo cap.`,
    });
  }
  if (totals.acumen > totals.acumenCap) {
    issues.push({
      severity: 'error',
      message: `Acumen total ${totals.acumen} exceeds the ${totals.acumenCap} Acumen cap.`,
    });
  }

  // ── Conflicting moves ────────────────────────────────────────────────
  for (const id of state.moves) {
    const move = moveById(id);
    if (!move?.conflictsWith) continue;
    for (const other of move.conflictsWith) {
      if (state.moves.includes(other)) {
        issues.push({
          severity: 'error',
          message: `${move.name} and ${moveById(other)?.name ?? other} permanently lock each other out — pick one.`,
          fix: { kind: 'move', id: other },
        });
      }
    }
  }

  // ── Moves vs paths / clans ───────────────────────────────────────────
  for (const id of state.moves) {
    const move = moveById(id);
    if (!move) continue;
    if (move.pathId !== 'core' && !state.paths.includes(move.pathId)) {
      const path = pathById(move.pathId);
      issues.push({
        severity: 'warning',
        message: `${move.name} needs the ${path?.name ?? move.pathId} path.`,
        fix: { kind: 'path', id: move.pathId },
      });
    }
    if (move.exclusiveClan && state.clan !== move.exclusiveClan) {
      issues.push({
        severity: 'warning',
        message: `${move.name} is ${clanById(move.exclusiveClan)?.name}-exclusive — your clan is ${
          clan?.name ?? 'unset'
        }.`,
        fix: { kind: 'clan', id: move.exclusiveClan },
      });
    }
  }

  // ── Modes vs requirements ────────────────────────────────────────────
  for (const id of state.modes) {
    const mode = modeById(id);
    if (!mode) continue;
    for (const p of mode.requires.paths ?? []) {
      if (!state.paths.includes(p)) {
        issues.push({
          severity: 'warning',
          message: `${mode.name} requires the ${pathById(p)?.name ?? p} path.`,
          fix: { kind: 'path', id: p },
        });
      }
    }
    if (mode.requires.clans?.length) {
      if (!state.clan || !mode.requires.clans.includes(state.clan)) {
        issues.push({
          severity: 'warning',
          message: `${mode.name} requires ${mode.requires.clans
            .map((c) => clanById(c)?.name ?? c)
            .join(' or ')} — your clan is ${clan?.name ?? 'unset'}.`,
          fix: { kind: 'clan', id: mode.requires.clans[0] },
        });
      }
    }
    if (mode.warning) {
      issues.push({ severity: 'info', message: `${mode.name}: ${mode.warning}` });
    }
  }

  // ── Weapon vs path ───────────────────────────────────────────────────
  const weapon = weaponById(state.weapon);
  if (weapon && !state.paths.includes(weapon.pathId)) {
    issues.push({
      severity: 'warning',
      message: `${weapon.name} needs the ${pathById(weapon.pathId)?.name ?? weapon.pathId} path.`,
      fix: { kind: 'path', id: weapon.pathId },
    });
  }

  // ── Armor vs clan ────────────────────────────────────────────────────
  const armor = armorById(state.armor);
  if (armor?.exclusiveClan && state.clan !== armor.exclusiveClan) {
    issues.push({
      severity: 'warning',
      message: `${armor.name} is ${clanById(armor.exclusiveClan)?.name}-exclusive — your clan is ${
        clan?.name ?? 'unset'
      }.`,
      fix: { kind: 'clan', id: armor.exclusiveClan },
    });
  }

  // ── Info notes ───────────────────────────────────────────────────────
  if (state.clan === 'otsutsuki') {
    issues.push({
      severity: 'info',
      message: 'Otsutsuki: fifth Chakra Shard slot. Blood Weapons cannot be permanently infused.',
    });
  }
  if (state.clan && !state.paths.length) {
    issues.push({
      severity: 'info',
      message: `${clan?.name} selected — pick skill-tree paths to start budgeting Shards.`,
    });
  }

  return issues;
};

export const suggestionsFor = (
  state: BuildState,
): { label: string; pathId: string }[] => {
  // Small helper: paths implied by current selections but not yet taken.
  const wanted = new Set<string>();
  for (const id of state.moves) {
    const m = moveById(id);
    if (m && m.pathId !== 'core' && !state.paths.includes(m.pathId)) wanted.add(m.pathId);
  }
  for (const id of state.modes) {
    const mode = modeById(id);
    for (const p of mode?.requires.paths ?? []) {
      if (!state.paths.includes(p)) wanted.add(p);
    }
  }
  const w = weaponById(state.weapon);
  if (w && !state.paths.includes(w.pathId)) wanted.add(w.pathId);
  return [...wanted].map((id) => ({
    label: pathById(id)?.name ?? id,
    pathId: id,
  }));
};

export const availableClans = () => CLANS;
export const availablePaths = () => PATHS;
