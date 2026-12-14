import { useState } from 'react';
import { useBuild } from './state/BuildContext';
import { ClanPanel } from './components/ClanPanel';
import { MovePanel } from './components/MovePanel';
import { SkillTreePanel } from './components/SkillTreePanel';
import { ModePanel } from './components/ModePanel';
import { TraitPanel } from './components/TraitPanel';
import { WeaponPanel } from './components/WeaponPanel';
import { SummaryPanel } from './components/SummaryPanel';
import { Header } from './components/Header';

type TabId = 'clans' | 'paths' | 'jutsu' | 'modes' | 'traits' | 'weapons';

const TABS: { id: TabId; label: string; hint: string }[] = [
  { id: 'clans', label: 'Clan', hint: 'Bloodline & bonuses' },
  { id: 'paths', label: 'Skill Tree', hint: 'Paths & shard budget' },
  { id: 'jutsu', label: 'Jutsu', hint: 'Moves & passives' },
  { id: 'modes', label: 'Modes', hint: 'Awakenings' },
  { id: 'traits', label: 'Traits', hint: 'Traits & flaws' },
  { id: 'weapons', label: 'Weapons', hint: 'Arsenal' },
];

export default function App() {
  const [tab, setTab] = useState<TabId>('clans');
  const { issues } = useBuild();
  const errorCount = issues.filter((i) => i.severity === 'error').length;
  const warnCount = issues.filter((i) => i.severity === 'warning').length;

  return (
    <div className="app">
      <Header />
      <div className="layout">
        <nav className="tabnav" aria-label="Builder sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={`tab ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              <span className="tab-label">{t.label}</span>
              <span className="tab-hint">{t.hint}</span>
            </button>
          ))}
          <div className="tab-health">
            {errorCount > 0 && (
              <span className="pill pill-error">{errorCount} error{errorCount > 1 ? 's' : ''}</span>
            )}
            {warnCount > 0 && (
              <span className="pill pill-warn">{warnCount} warning{warnCount > 1 ? 's' : ''}</span>
            )}
            {errorCount === 0 && warnCount === 0 && (
              <span className="pill pill-ok">Build valid</span>
            )}
          </div>
        </nav>

        <main className="panel-area">
          {tab === 'clans' && <ClanPanel />}
        {tab === 'paths' && <SkillTreePanel />}
        {tab === 'jutsu' && <MovePanel />}
          {tab === 'modes' && <ModePanel />}
          {tab === 'traits' && <TraitPanel />}
          {tab === 'weapons' && <WeaponPanel />}
        </main>

        <aside className="summary-area">
          <SummaryPanel />
        </aside>
      </div>
      <footer className="app-footer">
        Fan-made planner for <strong>Bloodlines</strong> (Roblox). Data seeded from the
        community wiki — not affiliated with the game or its developers. Numbers are a
        community snapshot; verify against the live game.
      </footer>
    </div>
  );
}
