import { useBuild } from './state/BuildContext';
import { Header } from './components/Header';
import { ClanStrip } from './components/ClanStrip';
import { SkillTreePanel } from './components/SkillTreePanel';
import { ModePanel } from './components/ModePanel';
import { TraitPanel } from './components/TraitPanel';
import { GearPanel } from './components/GearPanel';
import { SummaryPanel } from './components/SummaryPanel';

/**
 * Single scrolling page: bloodline → skill tree → modes → traits → gear →
 * build summary. No tabs — everything for the build lives in one flow.
 */
export default function App() {
  const { issues } = useBuild();
  const errorCount = issues.filter((i) => i.severity === 'error').length;
  const warnCount = issues.filter((i) => i.severity === 'warning').length;

  return (
    <div className="app">
      <Header />

      <div className="page-health" aria-live="polite">
        {errorCount > 0 && (
          <span className="pill pill-error">
            {errorCount} error{errorCount > 1 ? 's' : ''}
          </span>
        )}
        {warnCount > 0 && (
          <span className="pill pill-warn">
            {warnCount} warning{warnCount > 1 ? 's' : ''}
          </span>
        )}
        {errorCount === 0 && warnCount === 0 && <span className="pill pill-ok">Build valid</span>}
      </div>

      <main className="page">
        <ClanStrip />
        <SkillTreePanel />
        <ModePanel />
        <TraitPanel />
        <GearPanel />

        <section className="page-section" id="summary">
          <div className="section-head">
            <h2>Build summary</h2>
            <p>
              Budget against the caps, everything you still need to buy, and every
              validation issue with one-click fixes.
            </p>
          </div>
          <SummaryPanel />
        </section>
      </main>

      <footer className="app-footer">
        Fan-made planner for <strong>Bloodlines</strong> (Roblox). Data seeded from the
        community wiki — not affiliated with the game or its developers. Numbers are a
        community snapshot; verify against the live game.
      </footer>
    </div>
  );
}
