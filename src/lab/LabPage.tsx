import { useSearchParams } from 'react-router-dom';
import { Reveal } from '../components/ui';
import SortingLab from './SortingLab';
import StackQueueLab from './StackQueueLab';
import LcsLab from './LcsLab';
import GraphLab from './GraphLab';

const TABS = ['Sorting', 'Stack & Queue', 'Dynamic Programming', 'Graphs'] as const;
type Tab = (typeof TABS)[number];

export default function LabPage() {
  const [params, setParams] = useSearchParams();
  const tab = (TABS as readonly string[]).includes(params.get('tab') ?? '') ? (params.get('tab') as Tab) : 'Sorting';

  return (
    <div className="container" style={{ paddingBottom: 96 }}>
      <header className="page-head">
        <Reveal>
          <div className="eyebrow">Algorithms Lab</div>
          <h1>
            Watch algorithms <span className="grad">think</span>
          </h1>
          <p>
            Every run is recorded step by step, so you can play, pause, scrub the timeline or step backwards. Keyboard: <kbd>Space</kbd> play/pause,{' '}
            <kbd>←</kbd> <kbd>→</kbd> step.
          </p>
        </Reveal>
      </header>

      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setParams({ tab: t }, { replace: true })}>
            {t}
          </button>
        ))}
      </div>

      {/* key remounts the lab so each tab starts fresh */}
      <div key={tab} className="tab-panel">
        {tab === 'Sorting' && <SortingLab />}
        {tab === 'Stack & Queue' && <StackQueueLab />}
        {tab === 'Dynamic Programming' && <LcsLab />}
        {tab === 'Graphs' && <GraphLab />}
      </div>
    </div>
  );
}
