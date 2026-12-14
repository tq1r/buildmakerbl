import type { BuildState, SavedBuild } from '../types';

const KEY = 'bloodlines-builds-v1';

export const loadSavedBuilds = (): SavedBuild[] => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const persistBuilds = (builds: SavedBuild[]): void => {
  try {
    localStorage.setItem(KEY, JSON.stringify(builds));
  } catch {
    // Storage full or blocked — saving is best-effort.
  }
};

export const saveBuild = (state: BuildState): SavedBuild[] => {
  const builds = loadSavedBuilds();
  const existing = builds.find((b) => b.name === state.name.trim());
  const record: SavedBuild = existing
    ? { ...existing, state, updatedAt: Date.now() }
    : {
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
        name: state.name.trim() || 'Untitled build',
        state,
        updatedAt: Date.now(),
      };
  const next = existing
    ? builds.map((b) => (b.id === existing.id ? record : b))
    : [record, ...builds];
  persistBuilds(next);
  return next;
};

export const deleteBuild = (id: string): SavedBuild[] => {
  const next = loadSavedBuilds().filter((b) => b.id !== id);
  persistBuilds(next);
  return next;
};
