import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useBuild, missingPaths } from '../state/BuildContext';
import {
  ICONS,
  NODE_BY_ID,
  TREE_EDGES,
  TREE_NODES,
  ancestorsOf,
  descendantsOf,
} from '../data/skillTree';
import { moveById } from '../data/moves';
import { pathById } from '../data/paths';
import { clanById } from '../data/clans';

/** Currency icons lifted verbatim from the wiki preview's markup. */
const ICON_RYO = (
  <svg viewBox="0 0 12 16">
    <path
      d="M2 1L10 15M10 1L2 15M3 4.5H9M3 11.5H9"
      stroke="#e3c66d"
      strokeWidth="2.2"
      fill="none"
      strokeLinecap="round"
    />
  </svg>
);
const ICON_SHARD = (
  <svg viewBox="0 0 12 16">
    <path d="M8.5 0.5L11 3L4 15.5L2.5 13Z" fill="#54d4ea" />
  </svg>
);
const ICON_FRAG = (
  <svg viewBox="0 0 12 16">
    <path d="M6 1L8.3 3.4L6.3 10L3.7 3.4Z" fill="#1fe3ff" />
    <path d="M3.4 8.2L5.1 9.6L3.6 14.8L1.8 9.6Z" fill="#1fe3ff" />
    <path d="M9.9 6.6L11.4 7.9L10 12.6L8.4 7.9Z" fill="#1fe3ff" />
  </svg>
);
const HEART_URI =
  'data:image/png;base64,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';
const ICON_HEART = <img alt="" src={HEART_URI} />;
const ICON_ITEM = (
  <svg viewBox="0 0 16 16">
    <rect x="3" y="3" width="10" height="10" transform="rotate(45 8 8)" fill="#b9a68a" />
  </svg>
);

const NODE = 104; // node box size, like the reference
const MIN_SCALE = 0.16;
const MAX_SCALE = 2.2;

type View = { k: number; tx: number; ty: number };

interface LockInfo {
  locked: boolean;
  reason?: string;
  /** Present ⇒ the skill's branches are closed until their shards are paid. */
  missingPaths?: string[];
}

export function SkillTreePanel() {
  const { state, dispatch, totals, copyShare, copied } = useBuild();

  const viewRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>({ k: 0.4, tx: 0, ty: 0 });
  const [openId, setOpenId] = useState<string | null>(null);
  const [folded, setFolded] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [size, setSize] = useState({ w: 900, h: 640 });

  const selected = useMemo(() => new Set(state.moves), [state.moves]);
  const clan = clanById(state.clan);

  const toggleFullscreen = () => {
    const el = viewRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.();
  };

  // ── Fit / recenter ───────────────────────────────────────────────────
  const bounds = useMemo(() => {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const n of TREE_NODES) {
      minX = Math.min(minX, n.x); maxX = Math.max(maxX, n.x);
      minY = Math.min(minY, n.y); maxY = Math.max(maxY, n.y);
    }
    return { minX, maxX, minY, maxY };
  }, []);

  const fitView = useCallback(() => {
    const pad = 90;
    const bw = bounds.maxX - bounds.minX + pad * 2;
    const bh = bounds.maxY - bounds.minY + pad * 2;
    const k = Math.min(size.w / bw, size.h / bh, 1.2);
    const cx = (bounds.minX + bounds.maxX) / 2;
    const cy = (bounds.minY + bounds.maxY) / 2;
    setView({
      k,
      tx: size.w / 2 - cx * k,
      ty: size.h / 2 - cy * k,
    });
  }, [bounds, size]);

  // Measure container + refit on resize.
  useLayoutEffect(() => {
    const el = viewRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      setSize({ w: r.width, h: r.height });
    });
    ro.observe(el);
    const r = el.getBoundingClientRect();
    setSize({ w: r.width, h: r.height });
    return () => ro.disconnect();
  }, []);

  const didInit = useRef(false);
  useEffect(() => {
    if (size.w > 0 && !didInit.current) {
      didInit.current = true;
      fitView();
    }
  }, [size, fitView]);

  // ── Pan / zoom ───────────────────────────────────────────────────────
  const drag = useRef<{ id: number; x: number; y: number; moved: number } | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; mid: { x: number; y: number } } | null>(null);

  const zoomAt = (factor: number, cx: number, cy: number) => {
    setView((v) => {
      const k = Math.min(MAX_SCALE, Math.max(MIN_SCALE, v.k * factor));
      const ratio = k / v.k;
      return { k, tx: cx - (cx - v.tx) * ratio, ty: cy - (cy - v.ty) * ratio };
    });
  };

  useEffect(() => {
    const el = viewRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomAt(Math.exp(-e.deltaY * 0.0012), e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    // UI overlays (card, build box, tools) should not start a pan.
    if ((e.target as HTMLElement).closest?.('.bsk-ui')) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = {
        dist: Math.hypot(a.x - b.x, a.y - b.y),
        mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      };
      drag.current = null;
      return;
    }
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 };
    setDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (pointers.current.has(e.pointerId)) {
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (pinch.current && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const r = viewRef.current!.getBoundingClientRect();
      if (pinch.current.dist > 0) {
        zoomAt(dist / pinch.current.dist, pinch.current.mid.x - r.left, pinch.current.mid.y - r.top);
      }
      pinch.current.dist = dist;
      return;
    }
    if (!drag.current || drag.current.id !== e.pointerId) return;
    const dx = e.clientX - drag.current.x;
    const dy = e.clientY - drag.current.y;
    drag.current.moved += Math.abs(dx) + Math.abs(dy);
    drag.current.x = e.clientX;
    drag.current.y = e.clientY;
    // Capture only once it is a real drag, so taps still reach the nodes.
    if (drag.current.moved > 6 && !pinch.current) {
      try {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    }
    setView((v) => ({ ...v, tx: v.tx + dx, ty: v.ty + dy }));
  };

  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    if (!d || d.id !== e.pointerId || d.moved > 8) return;
    const nodeEl = (e.target as HTMLElement).closest?.('.bsk-node') as HTMLElement | null;
    if (nodeEl?.dataset.id) {
      const id = nodeEl.dataset.id;
      setOpenId(id);
      if (e.pointerType !== 'touch') activate(id);
    } else if (!(e.target as HTMLElement).closest?.('.bsk-ui')) {
      setOpenId(null);
    }
  };

  // ── Locks ────────────────────────────────────────────────────────────
  const lockInfo = (id: string): LockInfo => {
    const move = moveById(id);
    if (!move) return { locked: false };
    // A branch stays closed until its Chakra Shards are explicitly spent.
    if (!selected.has(id)) {
      const missing = missingPaths(id, state.paths);
      if (missing.length > 0) {
        const costs = missing.map((p) => pathById(p)?.shardCost ?? null);
        const shards = costs.some((c) => c === null)
          ? '?'
          : String(costs.reduce<number>((a, b) => a + (b ?? 0), 0));
        const names = missing.map((p) => pathById(p)?.name ?? p).join(' + ');
        return {
          locked: true,
          missingPaths: missing,
          reason: `${names} path${missing.length > 1 ? 's are' : ' is'} locked — ${shards} Chakra Shard${
            shards === '1' ? '' : 's'
          } to unlock.`,
        };
      }
    }
    if (id === 'izanagi') {
      return { locked: true, reason: 'Needs an open Sharingan eye on a Danzo Arm.' };
    }
    if (move.exclusiveClan && state.clan !== move.exclusiveClan) {
      return {
        locked: true,
        reason: `${clanById(move.exclusiveClan)?.name}-exclusive bloodline move.`,
      };
    }
    for (const c of move.conflictsWith ?? []) {
      if (selected.has(c)) {
        return {
          locked: true,
          reason: `Permalocked by ${moveById(c)?.name} — pick only one.`,
        };
      }
    }
    return { locked: false };
  };

  // ── Selection semantics (ancestors in, descendants out) ──────────────
  const applyChange = (id: string) => {
    const isSel = selected.has(id);
    const addMoves = new Set<string>();
    const addPaths = new Set<string>();
    const removeMoves = new Set<string>();
    const removePaths = new Set<string>();

    if (!isSel) {
      const chain = [...ancestorsOf(id), id];
      for (const m of chain) {
        if (!selected.has(m)) addMoves.add(m);
        const p = moveById(m)?.pathId;
        if (p && p !== 'core') addPaths.add(p);
      }
    } else {
      const chain = [id, ...descendantsOf(id)];
      const touchedBranches = new Set<string>();
      for (const m of chain) {
        if (selected.has(m)) removeMoves.add(m);
        const p = moveById(m)?.pathId;
        if (p && p !== 'core') touchedBranches.add(p);
      }
      // Drop a branch's shard cost once nothing of it remains selected.
      for (const p of touchedBranches) {
        const stillUsed = [...selected].some(
          (m) => m !== id && moveById(m)?.pathId === p && !removeMoves.has(m),
        );
        if (!stillUsed && state.paths.includes(p)) removePaths.add(p);
      }
    }

    dispatch({
      type: 'applyTreeChange',
      addMoves: [...addMoves],
      addPaths: [...addPaths],
      removeMoves: [...removeMoves],
      removePaths: [...removePaths],
    });
  };

  const activate = (id: string) => {
    const { locked } = lockInfo(id);
    if (locked) return;
    applyChange(id);
  };

  const openMove = openId ? moveById(openId) : null;
  const openLock = openId ? lockInfo(openId) : { locked: false };
  const openSelected = openId ? selected.has(openId) : false;
  const openMissing = openSelected ? [] : (openLock.missingPaths ?? []);
  const unlockShards = openMissing.some((p) => pathById(p)?.shardCost == null)
    ? null
    : openMissing.reduce((sum, p) => sum + (pathById(p)?.shardCost ?? 0), 0);
  const unlockBlocked =
    unlockShards != null && totals.shards + unlockShards > totals.shardCap;

  // ── Derived build numbers ────────────────────────────────────────────
  const hearts = totals.items['Chakra Heart'] ?? 0;
  const itemRows = Object.entries(totals.items).sort((a, b) => a[0].localeCompare(b[0]));

  const edgeClass = (childId: string) => {
    if (lockInfo(childId).locked) return 'is-red';
    if (selected.has(childId)) return 'is-on';
    return '';
  };

  return (
    <section className="bsk-section page-section" id="tree">
      <div className="section-head">
        <h2>Skill tree</h2>
        <p>
          Click a skill to add it — everything on the way from <strong>Substitution</strong>{' '}
          comes with it. Click again to drop it with anything branching off. Drag to move,
          scroll to zoom. Red means locked.
        </p>
      </div>

      <div className="bsk" ref={viewRef}>
        <div
          className={`bsk-view${dragging ? ' is-drag' : ''}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div className="bsk-bg" />
          <div className="bsk-beam" />
          <div
            className="bsk-world"
            ref={worldRef}
            style={{ transform: `translate(${view.tx}px, ${view.ty}px) scale(${view.k})` }}
          >
            <svg className="bsk-lines" width="1" height="1">
              {TREE_EDGES.map((e) => {
                const a = NODE_BY_ID.get(e.parent);
                const b = NODE_BY_ID.get(e.child);
                if (!a || !b) return null;
                const cls = edgeClass(e.child);
                return (
                  <g key={`${e.parent}-${e.child}`} className={cls}>
                    <line className="bsk-ln-under" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
                    <line className="bsk-ln" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
                  </g>
                );
              })}
            </svg>

            <div className="bsk-nodes">
              {TREE_NODES.map((n) => {
                const move = moveById(n.id)!;
                const isSel = selected.has(n.id);
                const { locked } = lockInfo(n.id);
                const icon = ICONS[n.id];
                const cls = [
                  'bsk-node',
                  isSel ? 'is-on' : '',
                  locked ? 'is-lock' : '',
                  openId === n.id ? 'is-open' : '',
                ]
                  .filter(Boolean)
                  .join(' ');
                return (
                  <div
                    key={n.id}
                    data-id={n.id}
                    className={cls}
                    style={{ left: n.x - NODE / 2, top: n.y - NODE / 2 }}
                    title={move.name}
                  >
                    {icon ? (
                      <img src={icon} alt={move.name} draggable={false} />
                    ) : (
                      <span>{move.name}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bsk-return bsk-ui" onClick={fitView}>
            Return
          </div>
          <div className="bsk-tools bsk-ui">
            <button type="button" onClick={() => zoomAt(1.25, size.w / 2, size.h / 2)}>
              +
            </button>
            <button type="button" onClick={() => zoomAt(0.8, size.w / 2, size.h / 2)}>
              −
            </button>
            <button
              type="button"
              className="bsk-wide"
              title="Fullscreen"
              onClick={toggleFullscreen}
            >
              Fullscreen
            </button>
          </div>

          {/* Your Build box */}
          <div className={`bsk-build bsk-ui${folded ? ' is-folded' : ''}`}>
            <div
              className="bsk-box bsk-title bsk-build-head"
              onClick={() => setFolded((f) => !f)}
              title={folded ? 'Show totals' : 'Hide totals'}
            >
              Your Build <span className="bsk-count">{state.moves.length} skills</span>
            </div>
            <div className="bsk-box bsk-build-body">
              <div className="bsk-cost-rows">
                <div className="bsk-cost">
                  <i>{ICON_RYO}</i>
                  <b>{totals.ryo}</b>
                  <em>Ryu</em>
                </div>
                <div
                  className={`bsk-cost ${totals.shards === 0 ? 'is-zero' : ''} ${
                    totals.shards > totals.shardCap ? 'is-over' : ''
                  }`}
                >
                  <i>{ICON_SHARD}</i>
                  <b>
                    {totals.shards}/{totals.shardCap}
                  </b>
                  <em>Chakra Shards</em>
                </div>
                <div className={`bsk-cost ${totals.fragments === 0 ? 'is-zero' : ''}`}>
                  <i>{ICON_FRAG}</i>
                  <b>{totals.fragments}</b>
                  <em>Chakra Fragments</em>
                </div>
                <div className={`bsk-cost ${hearts === 0 ? 'is-zero' : ''}`}>
                  <i>{ICON_HEART}</i>
                  <b>{hearts}</b>
                  <em>Chakra Hearts</em>
                </div>
              </div>

              <label
                className="bsk-otsu"
                title={
                  totals.shardCap === 5
                    ? 'Your bloodline grants the fifth Shard.'
                    : 'Only Otsutsuki gets a fifth Shard — set it under Bloodline.'
                }
              >
                <input type="checkbox" checked={totals.shardCap === 5} readOnly />{' '}
                Otsutsuki (5 shard cap)
              </label>

              {itemRows.length > 0 && (
                <div className="bsk-items">
                  {itemRows.map(([name, count]) => (
                    <div className="bsk-cost" key={name}>
                      <i>{ICON_ITEM}</i>
                      <b>{count}</b>
                      <em>{name}</em>
                    </div>
                  ))}
                </div>
              )}

              <div className="bsk-unknown">
                {totals.unknownCostPaths > 0 &&
                  `${totals.unknownCostPaths} branch cost${
                    totals.unknownCostPaths > 1 ? 's' : ''
                  } not recorded — not counted.`}
              </div>
              {totals.shards > totals.shardCap && (
                <div className="bsk-warn">
                  Over the Shard cap: {totals.shards}/{totals.shardCap} —{' '}
                  {clan?.name ?? 'your clan'} can fund {totals.shardCap}.
                </div>
              )}

              <div className="bsk-build-btns">
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'clearTree' })}
                  disabled={state.moves.length === 0 && state.paths.length === 0}
                >
                  Clear
                </button>
                <button type="button" className="accent" onClick={copyShare}>
                  {copied ? 'Copied ✓' : 'Copy Link'}
                </button>
              </div>
            </div>
          </div>

          {/* Skill card */}
          {openMove && (
            <div className={`bsk-card bsk-ui ${openId ? 'is-shown' : ''}`}>
              <div className="bsk-box bsk-title bsk-card-title">{openMove.name}</div>
              <div className="bsk-box bsk-card-body">
                <div className="bsk-card-left">
                  {openId && ICONS[openId] && (
                    <img className="bsk-card-icon" src={ICONS[openId]} alt="" />
                  )}
                  <div
                    className={`bsk-card-state ${
                      openSelected ? 'in' : openLock.locked ? 'lock' : ''
                    }`}
                  >
                    {openSelected ? 'In Build' : openLock.locked ? 'Locked' : 'Available'}
                  </div>
                  <div className="bsk-card-meta">
                    <span className={`type-badge type-${openMove.type}`}>{openMove.type}</span>
                    <span className="bsk-card-path">
                      {pathById(openMove.pathId)?.name ?? 'Core'}
                    </span>
                  </div>
                </div>
                <div className="bsk-card-desc">{openMove.description}</div>
              </div>
              {openLock.locked && openLock.reason && (
                <div className="bsk-box bsk-card-lock">{openLock.reason}</div>
              )}
              {openMissing.length > 0 ? (
                <button
                  type="button"
                  className={`bsk-box bsk-card-btn unlock ${unlockBlocked ? 'is-off' : ''}`}
                  disabled={unlockBlocked}
                  title={openMissing.map((p) => pathById(p)?.name ?? p).join(', ')}
                  onClick={() =>
                    dispatch({
                      type: 'applyTreeChange',
                      addPaths: openMissing,
                      addMoves: [],
                      removeMoves: [],
                      removePaths: [],
                    })
                  }
                >
                  {unlockBlocked
                    ? `SHARD CAP ${totals.shards}/${totals.shardCap} REACHED`
                    : `UNLOCK — ${unlockShards ?? '?'} SHARD${unlockShards === 1 ? '' : 'S'}`}
                </button>
              ) : (
                <button
                  type="button"
                  className={`bsk-box bsk-card-btn ${openSelected ? 'remove' : ''} ${
                    openLock.locked ? 'is-off' : ''
                  }`}
                  disabled={openLock.locked}
                  onClick={() => openId && activate(openId)}
                >
                  {openLock.locked
                    ? 'LOCKED'
                    : openSelected
                      ? 'REMOVE'
                      : 'ADD TO BUILD'}
                </button>
              )}
            </div>
          )}

          <div className="bsk-legend bsk-ui">
            <span><i className="lg-on" /> in build</span>
            <span><i className="lg-off" /> available</span>
            <span><i className="lg-lock" /> locked</span>
          </div>
        </div>
      </div>
    </section>
  );
}
