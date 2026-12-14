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

const EMPTY_BUILD: BuildState = {
  name: 'Untitled build',
  clan: null,
  paths: [],
  moves: [],
  modes: [],
  traits: [],
  flaws: [],
  weapon: null,
};

export type BuildAction =
  | { type: 'setName'; name: string }
  | { type: 'setClan'; id: string | null }
  | { type: 'togglePath'; id: string }
  | { type: 'addPath'; id: string }
  | { type: 'toggleMove'; id: string }
  | { type: 'toggleMode'; id: string }
  | { type: 'toggleTrait'; id: string }
  | { type: 'toggleFlaw'; id: string }
  | { type: 'setWeapon'; id: string | null }
  | { type: 'load'; state: BuildState }
  | { type: 'reset' };

const toggle = (list: string[], id: string): string[] =>
  list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

function buildReducer(state: BuildState, action: BuildAction): BuildState {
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
    case 'toggleMove':
      return { ...state, moves: toggle(state.moves, action.id) };
    case 'toggleMode':
      return { ...state, modes: toggle(state.modes, action.id) };
    case 'toggleTrait':
      return { ...state, traits: toggle(state.traits, action.id) };
    case 'toggleFlaw':
      return { ...state, flaws: toggle(state.flaws, action.id) };
    case 'setWeapon':
      return { ...state, weapon: state.weapon === action.id ? null : action.id };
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

const initialState = (): BuildState => buildFromHash() ?? { ...EMPTY_BUILD };

export function BuildProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(buildReducer, undefined, initialState);
  const [saved, setSaved] = useState<SavedBuild[]>(() => loadSavedBuilds());
  const [copied, setCopied] = useState(false);

  // Keep the URL hash in sync so the address bar is always shareable.
  useEffect(() => {
    writeHash(state);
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
