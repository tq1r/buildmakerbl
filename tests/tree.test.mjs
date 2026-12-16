/**
 * Skill-tree integration + reducer tests (jsdom, no real browser).
 * Run: npm test
 */
import { JSDOM } from 'jsdom';

// ── DOM globals (must exist before react-dom loads) ─────────────────────
const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
  url: 'http://localhost:5173/',
  pretendToBeVisual: true,
});
for (const key of [
  'window',
  'document',
  'navigator',
  'HTMLElement',
  'SVGElement',
  'Element',
  'Node',
  'getComputedStyle',
  'requestAnimationFrame',
  'cancelAnimationFrame',
  'localStorage',
  'history',
  'MouseEvent',
  'CustomEvent',
  'Event',
]) {
  if (dom.window[key] !== undefined) {
    Object.defineProperty(globalThis, key, {
      value: dom.window[key],
      configurable: true,
      writable: true,
    });
  }
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver = ResizeObserverStub;
dom.window.ResizeObserver = ResizeObserverStub;

const React = (await import('react')).default;
const { act } = await import('react');
const { createRoot } = await import('react-dom/client');
const { BuildProvider, buildReducer } = await import('../src/state/BuildContext.tsx');
const { SkillTreePanel } = await import('../src/components/SkillTreePanel.tsx');
const { TREE_NODES, TREE_EDGES, ancestorsOf, descendantsOf } = await import(
  '../src/data/skillTree.ts'
);
const { moveById } = await import('../src/data/moves.ts');

let failures = 0;
const ok = (cond, label) => {
  if (cond) console.log(`  ✓ ${label}`);
  else {
    failures++;
    console.error(`  ✗ ${label}`);
  }
};

// ── A. Reducer semantics ────────────────────────────────────────────────
console.log('A. reducer');
{
  const base = {
    name: 't',
    clan: null,
    paths: [],
    moves: [],
    modes: [],
    traits: [],
    flaws: [],
    weapon: null,
  };
  const chainPaths = (id) => [
    ...new Set(
      [...ancestorsOf(id), id]
        .map((m) => moveById(m)?.pathId)
        .filter((p) => p && p !== 'core'),
    ),
  ];

  // A1: a closed branch refuses the move outright
  let s = buildReducer(base, { type: 'toggleMove', id: 'chidori' });
  ok(
    s.moves.length === 0 && s.paths.length === 0,
    'toggleMove refuses a move from an unfunded branch',
  );

  // A2: paying for the branch opens it
  const chidoriPaths = chainPaths('chidori');
  for (const p of chidoriPaths) s = buildReducer(s, { type: 'addPath', id: p });
  ok(
    chidoriPaths.every((p) => s.paths.includes(p)),
    `unlocking funds its ${chidoriPaths.length} branches (${chidoriPaths.join(', ')})`,
  );
  s = buildReducer(s, { type: 'toggleMove', id: 'chidori' });
  ok(
    s.moves.includes('chidori') && chidoriPaths.every((p) => s.paths.includes(p)),
    'funded branch lets the move (and its chain) in',
  );

  // A3: removing the move prunes its now-empty branch; ancestors stay
  s = buildReducer(s, { type: 'toggleMove', id: 'chidori' });
  const lightningPath = moveById('chidori').pathId;
  ok(!s.moves.includes('chidori'), 'removing drops the move + descendants');
  ok(
    !s.paths.includes(lightningPath) &&
      chidoriPaths.filter((p) => p !== lightningPath).every((p) => s.paths.includes(p)),
    'the emptied branch loses its shard cost; funded ancestor branches keep theirs',
  );
  ok(
    s.moves.length > 0 &&
      s.paths.every((p) => s.moves.some((m) => moveById(m)?.pathId === p)),
    `ancestors stay (${s.moves.length}) and every live branch still has a move`,
  );

  // A4: infusions conflict is a hard no-op (both core — no branch gate)
  s = buildReducer(base, { type: 'toggleMove', id: 'increased-infusion-time' });
  const before = JSON.stringify(s);
  s = buildReducer(s, { type: 'toggleMove', id: 'gold-infusions' });
  ok(JSON.stringify(s) === before, 'conflicting move (Gold vs Infusion Time) is refused');

  // A5: applyTreeChange won't pull moves from a closed branch
  s = buildReducer(base, {
    type: 'applyTreeChange',
    addMoves: ['blinding-strike'],
    addPaths: [],
    removeMoves: [],
    removePaths: [],
  });
  ok(
    s.moves.length === 0 && s.paths.length === 0,
    'applyTreeChange with no branch funding is refused',
  );
  s = buildReducer(s, {
    type: 'applyTreeChange',
    addMoves: ['blinding-strike'],
    addPaths: ['sword'],
    removeMoves: [],
    removePaths: [],
  });
  const want = [...ancestorsOf('blinding-strike'), 'blinding-strike'];
  ok(
    want.every((m) => s.moves.includes(m)),
    `…but with the branch paid it picks up ${want.length} ancestors (${want.slice(0, 4).join(', ')}, …)`,
  );
  ok(
    s.paths.length === 1 && s.paths[0] === 'sword',
    'exactly the paid branch — no auto-funding of others',
  );

  // A6: applyTreeChange deselect removes descendants and empties branches
  const removed = descendantsOf('blinding-strike');
  s = buildReducer(s, {
    type: 'applyTreeChange',
    addMoves: [],
    addPaths: [],
    removeMoves: ['blinding-strike', ...removed],
    removePaths: [],
  });
  ok(
    ['blinding-strike', ...removed].every((m) => !s.moves.includes(m)),
    `deselecting Blinding Strike drops it + ${removed.length} descendants (ancestors stay)`,
  );
  const expectedPaths = [
    ...new Set(
      s.moves.map((m) => moveById(m)?.pathId).filter((p) => p && p !== 'core'),
    ),
  ];
  ok(
    s.paths.length > 0 &&
      expectedPaths.every((p) => s.paths.includes(p)) &&
      s.paths.every((p) => expectedPaths.includes(p)),
    `remaining moves keep exactly their branch costs (${s.paths.join(', ')})`,
  );
  ok(
    s.paths.every((p) => s.moves.some((m) => moveById(m)?.pathId === p)),
    'no branch cost survives without a live move',
  );
}

// A7: a branch reserved without moves (summary fix) survives unrelated edits
{
  const base = {
    name: 't',
    clan: null,
    paths: [],
    moves: [],
    modes: [],
    traits: [],
    flaws: [],
    weapon: null,
  };
  let r = buildReducer(base, { type: 'addPath', id: 'lightning' });
  r = buildReducer(r, { type: 'toggleMove', id: 'substitution' });
  r = buildReducer(r, { type: 'toggleMove', id: 'substitution' });
  ok(
    r.paths.includes('lightning') && r.moves.length === 0,
    'reserved branch (no moves yet) survives unrelated edits',
  );
}

// ── B. DOM integration ──────────────────────────────────────────────────
console.log('B. SkillTreePanel DOM');
const container = document.getElementById('root');
const root = createRoot(container);
await act(async () => {
  root.render(
    React.createElement(
      BuildProvider,
      null,
      React.createElement(SkillTreePanel),
    ),
  );
});

const $ = (sel) => container.querySelector(sel);
const $$ = (sel) => [...container.querySelectorAll(sel)];

ok($$('.bsk-node').length === TREE_NODES.length, `renders all ${TREE_NODES.length} nodes`);
ok($$('.bsk-lines g').length === TREE_EDGES.length, `renders all ${TREE_EDGES.length} edges`);
ok($('.bsk-return') !== null, 'Return button present');
ok($('.bsk-build .bsk-count') !== null, 'Your Build box present');

// pointer helper: no capture on tap → node receives the event
const fire = (el, type, { x = 0, y = 0, pointerType = 'mouse' } = {}) => {
  const ev = new dom.window.MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    clientX: x,
    clientY: y,
  });
  Object.defineProperty(ev, 'pointerId', { value: 1 });
  Object.defineProperty(ev, 'pointerType', { value: pointerType });
  act(() => el.dispatchEvent(ev));
};
const tap = (el, opts = {}) => {
  fire(el, 'pointerdown', opts);
  fire(el, 'pointerup', opts);
};
const nodeEl = (id) => container.querySelector(`.bsk-node[data-id="${id}"]`);

// click helper — jsdom does not synthesize clicks from pointer events
const click = (el) =>
  act(() => el.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true })));

// B1: a closed branch blocks the click; the card offers the shard unlock
tap(nodeEl('chidori'));
ok(!nodeEl('chidori').className.includes('is-on'), 'closed branch: click does not select');
ok(nodeEl('chidori').className.includes('is-lock'), 'closed node renders locked');
ok(
  $('.bsk-card') !== null && $('.bsk-card').textContent.includes('Chidori'),
  'click still opens its card',
);
ok(
  $('.bsk-card-lock') !== null && $('.bsk-card-lock').textContent.includes('locked'),
  'card explains which paths are closed',
);
ok(
  $('.bsk-card-btn').textContent.includes('UNLOCK') && !$('.bsk-card-btn').disabled,
  'card offers the shard unlock',
);
ok(
  $('.bsk-card-btn').textContent.includes('4'),
  'unlock price shown (4 branches × 1 shard)',
);
click($('.bsk-card-btn'));
ok(
  $('.bsk-card-btn').textContent.includes('ADD TO BUILD'),
  'after paying, the card flips to ADD TO BUILD',
);
ok($('.bsk-card-lock') === null, 'paying clears the lock notice');
click($('.bsk-card-btn')); // ADD TO BUILD via card
ok(nodeEl('chidori').className.includes('is-on'), 'card ADD TO BUILD selects');
const chain = ancestorsOf('chidori');
ok(
  chain.every((m) => nodeEl(m)?.className.includes('is-on')),
  `card add also picks up the ancestor chain (${chain.length} nodes)`,
);
ok($('.bsk-lines g.is-on') !== null, 'edges into selected nodes turn accent-colored (is-on)');
ok(
  $('.bsk-count').textContent.includes(String(chain.length + 1)),
  `Your Build shows ${chain.length + 1} skills`,
);

// B2: desktop click again removes node + descendants
tap(nodeEl('chidori'));
ok(!nodeEl('chidori').className.includes('is-on'), 'second click deselects');
const gone = descendantsOf('chidori');
ok(
  gone.every((m) => !nodeEl(m)?.className.includes('is-on')),
  `…and every descendant (${gone.length} nodes)`,
);
ok(
  $('.bsk-count').textContent.includes(`${chain.length} skills`),
  `ancestors stay selected (${chain.length} skills remain)`,
);

// B3: core conflicts — Infusion Time vs Gold Infusions (no branch gate)
tap(nodeEl('increased-infusion-time'));
ok(
  nodeEl('increased-infusion-time').className.includes('is-on'),
  'Infusion Time (core) selects without any unlock',
);
const gold = nodeEl('gold-infusions');
ok(gold.className.includes('is-lock'), 'Gold Infusions is locked while Infusion Time is in');
const redEdge = $$('.bsk-lines g.is-red').length > 0;
ok(redEdge, 'its edge renders red (is-red)');
tap(gold);
ok(!gold.className.includes('is-on'), 'clicking a locked node does not select it');
ok(
  $('.bsk-card') !== null && $('.bsk-card').textContent.includes('Gold Infusions'),
  'locked click still opens its card',
);
ok(
  $('.bsk-card-btn').disabled === true &&
    $('.bsk-card-btn').textContent.includes('LOCKED'),
  'card button reads LOCKED and is disabled',
);

// B4: touch tap opens the card; the Genjutsu branch is closed until paid
tap(nodeEl('izanagi'), { pointerType: 'touch' });
ok(
  $('.bsk-card').textContent.includes('Izanagi'),
  'touch tap opens the skill card',
);
ok(!nodeEl('izanagi').className.includes('is-on'), 'touch tap does not select by itself');
ok(
  $('.bsk-card-btn').textContent.includes('UNLOCK'),
  'Genjutsu branch is closed (cost not recorded → ? shards)',
);
click($('.bsk-card-btn'));
ok(
  $('.bsk-card-btn').disabled === true &&
    $('.bsk-card-btn').textContent.includes('LOCKED'),
  'after funding Genjutsu, Izanagi itself is still LOCKED (Sharingan/Danzo)',
);

// B5: the last shard slot funds Sword… then the cap slams shut
tap(nodeEl('blinding-strike'));
ok(
  $('.bsk-card-btn').textContent.includes('UNLOCK — 1 SHARD') &&
    !$('.bsk-card-btn').disabled,
  'final shard slot still open (3/4 spent on chidori branches)',
);
click($('.bsk-card-btn'));
ok(
  $('.bsk-card-btn').textContent.includes('ADD TO BUILD'),
  'spending the last slot funds Sword (exactly at cap)',
);
// Lightning was refunded when Chidori left in B2 — reopening needs a 5th shard
tap(nodeEl('chidori'));
ok(
  $('.bsk-card-btn').disabled === true &&
    $('.bsk-card-btn').textContent.includes('SHARD CAP'),
  `full shard cap blocks the next unlock (button: ${$('.bsk-card-btn').textContent})`,
);
ok(!nodeEl('chidori').className.includes('is-on'), 'and the node stays unselected');
tap($('.bsk-view'), { x: 5, y: 5 });
ok($('.bsk-card') === null, 'clicking empty space closes the card');

// B6: autosave — last build lands in localStorage
await new Promise((r) => setTimeout(r, 500));
const saved = dom.window.localStorage.getItem('bloodlines-last-v1');
ok(
  saved !== null && JSON.parse(saved).moves.includes('increased-infusion-time'),
  'last build autosaved to localStorage',
);

// B7: Copy Link puts a #b= URL on the clipboard
let copiedText = null;
Object.defineProperty(dom.window.navigator, 'clipboard', {
  value: { writeText: async (t) => (copiedText = t) },
  configurable: true,
});
await act(async () => {
  $('.bsk-build-btns .accent').dispatchEvent(
    new dom.window.MouseEvent('click', { bubbles: true }),
  );
});
ok(
  copiedText !== null && copiedText.includes('#b='),
  'Copy Link writes a shareable #b= URL',
);
ok($('.bsk-build-btns .accent').textContent.includes('Copied'), 'button confirms Copied ✓');

// ── C. Single-page app structure ───────────────────────────────────────
console.log('C. App = one scrolling page');
{
  const { default: App } = await import('../src/App.tsx');
  const host = document.createElement('div');
  document.body.appendChild(host);
  const appRoot = createRoot(host);
  await act(async () => {
    appRoot.render(
      React.createElement(BuildProvider, null, React.createElement(App)),
    );
  });
  const q = (sel) => host.querySelector(sel);
  const qa = (sel) => [...host.querySelectorAll(sel)];

  ok(q('.tabnav') === null && qa('.tab').length === 0, 'no tabs anywhere');
  ok(q('.clan-strip') !== null, 'bloodline strip present above the tree');
  ok(qa('.clan-chip').length >= 16, `clan chips rendered (${qa('.clan-chip').length})`);
  ok(q('#tree .bsk') !== null, 'skill tree section is the main block');
  ok(q('.bsk-beam') !== null, 'reference light beam rendered');
  ok(q('.bsk-tools .bsk-wide') !== null, 'Fullscreen control present');
  ok(
    qa('.bsk-cost-rows .bsk-cost').length === 4 && qa('.bsk-cost-rows svg').length >= 3,
    `wiki currency rows in Your Build (${qa('.bsk-cost-rows .bsk-cost').length} rows, ${qa('.bsk-cost-rows svg').length} inline svgs + heart img)`,
  );
  ok(q('.bsk-otsu') !== null, 'Otsutsuki 5-cap indicator present');
  ok(q('.brand-logo') !== null, 'wiki logo in the header');
  ok(q('.header-pet') !== null, 'wiki pet gif in the header');
  ok(q('#modes') !== null, 'modes section follows the tree');
  ok(q('#traits') !== null, 'traits section present');
  ok(q('#gear') !== null, 'gear section present');
  ok(q('#summary') !== null, 'build summary at the bottom');

  // Modes: requirement checklists split available vs locked
  const lockedCards = qa('.mode-card.locked');
  ok(lockedCards.length > 0, `${lockedCards.length} modes not yet available for this build`);
  ok(
    q('.mode-card.locked .req-list .unmet') !== null,
    'locked modes list their missing requirements (red ✗ rows)',
  );
  ok(
    qa('.mode-card:not(.locked)').length > 0,
    `${qa('.mode-card:not(.locked)').length} modes available right now`,
  );

  // Armor: stat cards with cost/health/chakra rows, selectable
  const armorCards = qa('.armor-card');
  ok(armorCards.length === 27, `all ${armorCards.length} armor pieces listed`);
  ok(
    qa('.armor-card .stat-row.stat-cost').length > 0,
    'armor cards show a cost row',
  );
  const moon = armorCards.find((c) => c.textContent.includes('Moon Rags'));
  ok(
    moon !== undefined &&
      moon.textContent.includes('Chakra regeneration') &&
      moon.textContent.includes('Health'),
    'armor cards show health/chakra stat rows',
  );
  ok(
    moon !== undefined && moon.querySelector('.armor-panel') !== null,
    'armor cards show the original in-game tooltip panel from the wiki',
  );
  ok(
    armorCards.filter((c) => c.querySelector('.armor-panel')).length === 15,
    'all 15 wiki tooltip panels are attached',
  );
  await act(async () => {
    armorCards[0].dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
  });
  ok(
    q('.armor-card.selected') !== null,
    'clicking an armor card equips it',
  );

  // Skill card shows its wiki icon when one exists
  const subNode = q('.bsk-node[data-id="substitution"]');
  await act(async () => {
    subNode.dispatchEvent(
      new dom.window.MouseEvent('pointerdown', { bubbles: true, pointerId: 1, pointerType: 'touch' }),
    );
  });
  const pe = (type) => {
    const ev = new dom.window.MouseEvent(type, { bubbles: true, pointerId: 1 });
    Object.defineProperty(ev, 'pointerType', { value: 'touch' });
    return ev;
  };
  await act(async () => { subNode.dispatchEvent(pe('pointerup')); });
  ok(
    q('.bsk-card .bsk-card-icon') !== null,
    'skill card shows the wiki icon for iconed skills',
  );

  await act(async () => { appRoot.unmount(); });
  host.remove();
}

console.log(failures === 0 ? '\nALL TESTS PASSED' : `\n${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
