import type { BuildState } from '../types';

/**
 * Compact URL sharing: the build is serialised to JSON, then base64url
 * encoded into the location hash as #b=<data>.
 */
const VERSION = 1;

interface Payload {
  v: number;
  n: string;
  c: string | null;
  p: string[];
  m: string[];
  o: string[];
  t: string[];
  f: string[];
  w: string | null;
  /** Armor id; optional so v1 links without it still decode. */
  a?: string | null;
}

const b64urlEncode = (text: string): string => {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const b64urlDecode = (s: string): string => {
  const padded = s.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4));
  const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
  return new TextDecoder().decode(bytes);
};

export const encodeBuild = (state: BuildState): string => {
  const payload: Payload = {
    v: VERSION,
    n: state.name,
    c: state.clan,
    p: state.paths,
    m: state.moves,
    o: state.modes,
    t: state.traits,
    f: state.flaws,
    w: state.weapon,
    a: state.armor,
  };
  return b64urlEncode(JSON.stringify(payload));
};

export const decodeBuild = (data: string): BuildState | null => {
  try {
    const payload = JSON.parse(b64urlDecode(data)) as Payload;
    if (payload.v !== VERSION) return null;
    return {
      name: payload.n ?? 'Untitled build',
      clan: payload.c ?? null,
      paths: Array.isArray(payload.p) ? payload.p : [],
      moves: Array.isArray(payload.m) ? payload.m : [],
      modes: Array.isArray(payload.o) ? payload.o : [],
      traits: Array.isArray(payload.t) ? payload.t : [],
      flaws: Array.isArray(payload.f) ? payload.f : [],
      weapon: payload.w ?? null,
      armor: payload.a ?? null,
    };
  } catch {
    return null;
  }
};

/** Read a build from the current URL hash, if present. */
export const buildFromHash = (): BuildState | null => {
  const hash = window.location.hash;
  if (!hash.startsWith('#b=')) return null;
  return decodeBuild(hash.slice(3));
};

/** Write the build into the URL hash without adding history entries. */
export const writeHash = (state: BuildState): void => {
  const next = `#b=${encodeBuild(state)}`;
  if (window.location.hash !== next) {
    window.history.replaceState(null, '', next);
  }
};

export const shareUrl = (state: BuildState): string =>
  `${window.location.origin}${window.location.pathname}#b=${encodeBuild(state)}`;
