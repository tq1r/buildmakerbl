import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useBuild } from '../state/BuildContext';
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

const NODE = 104; // node box size, like the reference
const MIN_SCALE = 0.16;
const MAX_SCALE = 2.2;

type View = { k: number; tx: number; ty: number };

interface LockInfo {
  locked: boolean;
  reason?: string;
}

export function SkillTreePanel() {
  const { state, dispatch, totals, copyShare, copied } = useBuild();

  const viewRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>({ k: 0.4, tx: 0, ty: 0 });
  const [openId, setOpenId] = useState<string | null>(null);
  const [size, setSize] = useState({ w: 900, h: 640 });

  const selected = useMemo(() => new Set(state.moves), [state.moves]);
  const clan = clanById(state.clan);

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
          className="bsk-view"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div className="bsk-bg" />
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
          </div>

          {/* Your Build box */}
          <div className="bsk-build bsk-ui">
            <div className="bsk-box bsk-title">
              Your Build <span className="bsk-count">{state.moves.length} skills</span>
            </div>
            <div className="bsk-box bsk-build-body">
              <div className="bsk-cost-rows">
                <div className="bsk-cost">
                  <i className="ico-ryo" />
                  <b>{totals.ryo}</b>
                  <em>Ryu</em>
                </div>
                <div className={`bsk-cost ${totals.shards === 0 ? 'is-zero' : ''}`}>
                  <i className="ico-shard" />
                  <b>
                    {totals.shards}/{totals.shardCap}
                  </b>
                  <em>Chakra Shards</em>
                </div>
                <div className={`bsk-cost ${totals.fragments === 0 ? 'is-zero' : ''}`}>
                  <i className="ico-frag" />
                  <b>{totals.fragments}</b>
                  <em>Chakra Fragments</em>
                </div>
                <div className={`bsk-cost ${hearts === 0 ? 'is-zero' : ''}`}>
                  <i className="ico-heart" />
                  <b>{hearts}</b>
                  <em>Chakra Hearts</em>
                </div>
              </div>

              {itemRows.length > 0 && (
                <div className="bsk-items">
                  {itemRows.map(([name, count]) => (
                    <div className="bsk-cost" key={name}>
                      <i className="ico-item" />
                      <b>{count}</b>
                      <em>{name}</em>
                    </div>
                  ))}
                </div>
              )}

              <div className="bsk-cap-note">
                {totals.shardCap === 5
                  ? 'Otsutsuki — 5 shard cap.'
                  : clan
                    ? `${clan.name} — 4 shard cap. Otsutsuki gets 5.`
                    : '4 shard cap. Otsutsuki gets 5.'}
                {totals.unknownCostPaths > 0 &&
                  ` · ${totals.unknownCostPaths} branch cost${totals.unknownCostPaths > 1 ? 's' : ''} not recorded — not counted.`}
              </div>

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
              <div className="bsk-box bsk-title">{openMove.name}</div>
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
                {openLock.locked && openLock.reason && (
                  <div className="bsk-card-lock">{openLock.reason}</div>
                )}
              </div>
              <button
                type="button"
                className={`bsk-box bsk-card-btn ${openSelected ? 'remove' : ''}`}
                disabled={openLock.locked}
                onClick={() => openId && activate(openId)}
              >
                {openLock.locked
                  ? 'LOCKED'
                  : openSelected
                    ? 'REMOVE'
                    : 'ADD TO BUILD'}
              </button>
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
