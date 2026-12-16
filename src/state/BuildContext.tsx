import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
  type Dispatch,
} from 'react';
import type { BuildState, SavedBuild, ValidationIssue, BudgetTotals } from '../types';
import { buildFromHash, shareUrl, writeHash } from './codec';
import { computeTotals, validate } from './validation';
import { deleteBuild, loadSavedBuilds, saveBuild } from './storage';
import { moveById } from '../data/moves';
import { ancestorsOf, descendantsOf } from '../data/skillTree';

const EMPTY_BUILD: BuildState = {
  name: 'Untitled build',
  clan: null,
  paths: [],
  moves: [],
  modes: [],
  traits: [],
  flaws: [],
  weapon: null,
  armor: null,
};

const LAST_KEY = 'bloodlines-last-v1';

export type BuildAction =
  | { type: 'setName'; name: string }
  | { type: 'setClan'; id: string | null }
  | { type: 'togglePath'; id: string }
  | { type: 'addPath'; id: string }
  | { type: 'toggleMove'; id: string }
  | { type: 'applyTreeChange'; addPaths: string[]; addMoves: string[]; removePaths: string[]; removeMoves: string[] }
  | { type: 'clearTree' }
  | { type: 'toggleMode'; id: string }
  | { type: 'toggleTrait'; id: string }
  | { type: 'toggleFlaw'; id: string }
  | { type: 'setWeapon'; id: string | null }
  | { type: 'setArmor'; id: string | null }
  | { type: 'load'; state: BuildState }
  | { type: 'reset' };

const toggle = (list: string[], id: string): string[] =>
  list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

/**
 * After removing moves, drop only the branches that *had* moves and now have
 * none. A branch reserved without moves (summary-panel fix, old saves) is kept.
 */
const pruneLostPaths = (before: BuildState, after: BuildState): string[] =>
  before.paths.filter((p) => {
    const hadMoves = before.moves.some((m) => moveById(m)?.pathId === p);
    if (!hadMoves) return true; // reservation — untouched
    return after.moves.some((m) => moveById(m)?.pathId === p);
  });

/**
 * Branch costs a skill's prerequisite chain still needs paid for.
 * A path stays closed until its Chakra Shards are explicitly spent on it.
 */
export const missingPaths = (id: string, funded: Iterable<string>): string[] => {
  const have = funded instanceof Set ? funded : new Set(funded);
  const missing = new Set<string>();
  for (const m of [...ancestorsOf(id), id]) {
    const p = moveById(m)?.pathId;
    if (p && p !== 'core' && !have.has(p)) missing.add(p);
  }
  return [...missing];
};

export function buildReducer(state: BuildState, action: BuildAction): BuildState {
  switch (action.type) {
    case 'setName':
      return { ...state, name: action.name };
    case 'setClan':
      return { ...state, clan: action.id };
    case 'togglePath':
      return { ...state, paths: toggle(state.paths, action.id) };
    case 'addPath':
      return state.paths.includes(action.id)
        ? state
        : { ...state, paths: [...state.paths, action.id] };
    case 'toggleMove': {
      const move = moveById(action.id);
      if (!move) return state;
      if (state.moves.includes(action.id)) {
        // Removing takes the whole subtree below it, then drops branches that
        // lost every move (reservations without moves are kept).
        const removeSet = new Set([action.id, ...descendantsOf(action.id)]);
        const after = { ...state, moves: state.moves.filter((m) => !removeSet.has(m)) };
        after.paths = pruneLostPaths(state, after);
        return after;
      }
      // Permalock: refuse to add a move that conflicts with one already picked.
      const conflict = (move.conflictsWith ?? []).find((c) => state.moves.includes(c));
      if (conflict) return state;
      // A branch stays closed until its shards are paid — no auto-funding.
      if (missingPaths(action.id, state.paths).length > 0) return state;
      // Adding brings the whole prerequisite chain from Substitution.
      const moves = state.moves.slice();
      for (const m of [...ancestorsOf(action.id), action.id]) {
        if (!moves.includes(m)) moves.push(m);
      }
      return { ...state, moves };
    }
    case 'applyTreeChange': {
      // Enforce tree semantics regardless of caller: adds pull ancestors,
      // removes pull descendants.
      const removeSet = new Set(action.removeMoves);
      for (const m of action.removeMoves) {
        for (const d of descendantsOf(m)) removeSet.add(d);
      }
      const addSet = new Set(action.addMoves);
      for (const m of action.addMoves) {
        for (const a of ancestorsOf(m)) addSet.add(a);
      }
      // Branch costs resolve first: explicit adds win, empties get pruned.
      const paths0 = state.paths.filter((p) => !action.removePaths.includes(p));
      for (const p of action.addPaths) if (!paths0.includes(p)) paths0.push(p);
      // A selection whose whole chain is funded (explicit addPaths count)
      // lands; one touch of a closed branch and the whole add is refused.
      const funded0 = new Set(paths0);
      const gated =
        addSet.size === 0 ||
        [...addSet].every((m) => missingPaths(m, funded0).length === 0);
      let moves = state.moves.filter((m) => !removeSet.has(m));
      if (gated) for (const m of addSet) if (!moves.includes(m)) moves.push(m);
      // Drop branches that lost all their moves (caller's removePaths plus
      // any branch emptied by this change); reservations without moves stay.
      // pruneLostPaths returns the paths that SURVIVE.
      const survivors = new Set(pruneLostPaths(state, { ...state, moves }));
      for (const p of action.addPaths) survivors.add(p);
      const paths = paths0.filter((p) => survivors.has(p));
      return { ...state, moves, paths };
    }
    case 'clearTree':
      // The tree owns every branch cost it granted — clear them together.
      return { ...state, moves: [], paths: [] };
    case 'toggleMode':
      return { ...state, modes: toggle(state.modes, action.id) };
    case 'toggleTrait':
      return { ...state, traits: toggle(state.traits, action.id) };
    case 'toggleFlaw':
      return { ...state, flaws: toggle(state.flaws, action.id) };
    case 'setWeapon':
      return { ...state, weapon: state.weapon === action.id ? null : action.id };
    case 'setArmor':
      return { ...state, armor: state.armor === action.id ? null : action.id };
    case 'load':
      return action.state;
    case 'reset':
      return { ...EMPTY_BUILD };
    default:
      return state;
  }
}

interface BuildContextValue {
  state: BuildState;
  dispatch: Dispatch<BuildAction>;
  totals: BudgetTotals;
  issues: ValidationIssue[];
  saved: SavedBuild[];
  saveCurrent: () => void;
  removeSaved: (id: string) => void;
  loadSaved: (build: SavedBuild) => void;
  shareLink: string;
  copied: boolean;
  copyShare: () => Promise<void>;
}

const BuildContext = createContext<BuildContextValue | null>(null);

const loadLast = (): BuildState | null => {
  try {
    const raw = localStorage.getItem(LAST_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BuildState;
    // Validate the shape loosely — a corrupt blob should not crash startup.
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.moves)) return null;
    return parsed;
  } catch {
    return null;
  }
};

const initialState = (): BuildState => buildFromHash() ?? loadLast() ?? { ...EMPTY_BUILD };

export function BuildProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(buildReducer, undefined, initialState);
  const [saved, setSaved] = useState<SavedBuild[]>(() => loadSavedBuilds());
  const [copied, setCopied] = useState(false);

  // Keep the URL hash in sync so the address bar is always shareable.
  useEffect(() => {
    writeHash(state);
  }, [state]);

  // Autosave the working build so a refresh restores it.
  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        localStorage.setItem(LAST_KEY, JSON.stringify(state));
      } catch {
        /* best effort */
      }
    }, 300);
    return () => window.clearTimeout(t);
  }, [state]);

  const totals = useMemo(() => computeTotals(state), [state]);
  const issues = useMemo(() => validate(state), [state]);

  const value: BuildContextValue = {
    state,
    dispatch,
    totals,
    issues,
    saved,
    saveCurrent: () => setSaved(saveBuild(state)),
    removeSaved: (id) => setSaved(deleteBuild(id)),
    loadSaved: (build) => dispatch({ type: 'load', state: build.state }),
    shareLink: `${window.location.origin}${window.location.pathname}#b=`,
    copied,
    copyShare: async () => {
      const url = shareUrl(state);
      try {
        await navigator.clipboard.writeText(url);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = url;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    },
  };

  return <BuildContext.Provider value={value}>{children}</BuildContext.Provider>;
}

export function useBuild(): BuildContextValue {
  const ctx = useContext(BuildContext);
  if (!ctx) throw new Error('useBuild must be used inside BuildProvider');
  return ctx;
}
