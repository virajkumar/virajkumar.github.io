import { useMemo, useState } from 'react';
import { InfoPanel, Legend, PlayerBar, Stat, usePlayer, usePlayerKeys } from './Player';
import { makeArray, recordSort, SORT_INFO, type Mark, type Preset, type SortFrame, type SortKey } from './sorting';
import { ShuffleIcon } from '../components/Icons';

const KEYS = Object.keys(SORT_INFO) as SortKey[];

const MARK_COLOR: Record<Mark, string> = {
  cmp: '#fbbf24',
  swap: '#f472b6',
  pivot: '#67e8f9',
  write: '#a78bfa',
};

function Bars({ frame, compact = false }: { frame: SortFrame; compact?: boolean }) {
  const marks = new Map(frame.marks);
  const sorted = new Set(frame.sorted);
  const n = frame.arr.length;
  return (
    <div className={`bars ${compact ? 'compact' : ''}`} style={{ gap: n > 80 ? 1 : n > 40 ? 2 : 3 }}>
      {frame.arr.map((v, i) => {
        const m = marks.get(i);
        const inRange = !frame.range || (i >= frame.range[0] && i <= frame.range[1]);
        const bg = m ? MARK_COLOR[m] : sorted.has(i) ? 'linear-gradient(180deg, #5eead4, #14b8a6)' : 'linear-gradient(180deg, #60a5fa, #1d4ed8)';
        return (
          <div
            key={i}
            className="bar"
            style={{ height: `${Math.max(2, v)}%`, background: bg, opacity: inRange ? 1 : 0.35, boxShadow: m ? `0 0 14px ${MARK_COLOR[m]}` : undefined }}
            title={String(v)}
          >
            {!compact && n <= 24 && <span>{v}</span>}
          </div>
        );
      })}
    </div>
  );
}

export default function SortingLab() {
  const [algo, setAlgo] = useState<SortKey>('quick');
  const [size, setSize] = useState(40);
  const [preset, setPreset] = useState<Preset>('random');
  const [seed, setSeed] = useState(0); // bump to reshuffle
  const [mode, setMode] = useState<'single' | 'race'>('single');

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const input = useMemo(() => makeArray(size, preset), [size, preset, seed]);
  const frames = useMemo(() => recordSort(algo, input), [algo, input]);
  const race = useMemo(() => (mode === 'race' ? KEYS.map((k) => ({ k, frames: recordSort(k, input) })) : []), [mode, input]);
  const raceTotal = race.length ? Math.max(...race.map((r) => r.frames.length)) : 1;

  const player = usePlayer(mode === 'race' ? raceTotal : frames.length, mode === 'race' ? race : frames);
  usePlayerKeys(player);

  const frame = frames[Math.min(player.index, frames.length - 1)];
  const info = SORT_INFO[algo];

  const finishOrder = race
    .map((r) => ({ k: r.k, len: r.frames.length }))
    .sort((a, b) => a.len - b.len)
    .map((r) => r.k);

  return (
    <div className="lab-grid">
      <div className="lab-main">
        <div className="card lab-stage">
          <div className="stage-head">
            <div className="seg">
              <button className={mode === 'single' ? 'on' : ''} onClick={() => setMode('single')}>
                Single
              </button>
              <button className={mode === 'race' ? 'on' : ''} onClick={() => setMode('race')}>
                Race all 6
              </button>
            </div>
            {mode === 'single' ? (
              <span className="stage-note mono">{frame.note}</span>
            ) : (
              <span className="stage-note mono">Same input, same clock: who finishes first?</span>
            )}
          </div>

          {mode === 'single' ? (
            <Bars frame={frame} />
          ) : (
            <div className="race-grid">
              {race.map((r) => {
                const f = r.frames[Math.min(player.index, r.frames.length - 1)];
                const finished = player.index >= r.frames.length - 1;
                const place = finishOrder.indexOf(r.k) + 1;
                return (
                  <div key={r.k} className={`race-cell ${finished ? 'finished' : ''}`}>
                    <div className="race-head">
                      <strong>{SORT_INFO[r.k].name}</strong>
                      <span className="mono">{finished ? `#${place} · ${r.frames.length} steps` : `${f.comparisons} cmp`}</span>
                    </div>
                    <Bars frame={f} compact />
                  </div>
                );
              })}
            </div>
          )}

          <Legend
            items={[
              ['#3b82f6', 'Unsorted'],
              ['#fbbf24', 'Comparing'],
              ['#f472b6', 'Swapping'],
              ['#a78bfa', 'Writing'],
              ['#67e8f9', 'Pivot'],
              ['#14b8a6', 'Final position'],
            ]}
          />
        </div>
        <PlayerBar p={player} onReset={() => setSeed((s) => s + 1)} resetLabel="New array" />
      </div>

      <aside className="lab-side">
        <div className="card lab-controls">
          {mode === 'single' && (
            <label className="field">
              <span>Algorithm</span>
              <div className="algo-pills">
                {KEYS.map((k) => (
                  <button key={k} className={`filter ${algo === k ? 'active' : ''}`} onClick={() => setAlgo(k)}>
                    {SORT_INFO[k].name.replace(' Sort', '')}
                  </button>
                ))}
              </div>
            </label>
          )}
          <label className="field">
            <span>
              Array size <b className="mono">{size}</b>
            </span>
            <input type="range" min={8} max={120} value={size} onChange={(e) => setSize(+e.target.value)} />
          </label>
          <label className="field">
            <span>Input shape</span>
            <select value={preset} onChange={(e) => setPreset(e.target.value as Preset)}>
              <option value="random">Random</option>
              <option value="nearly">Nearly sorted</option>
              <option value="reversed">Reversed</option>
              <option value="few">Few unique values</option>
            </select>
          </label>
          <button className="btn btn-sm" onClick={() => setSeed((s) => s + 1)}>
            <ShuffleIcon size={14} /> Shuffle
          </button>
          {mode === 'single' && (
            <div className="lab-stats">
              <Stat label="Comparisons" value={frame.comparisons} tone="#fbbf24" />
              <Stat label="Swaps" value={frame.swaps} tone="#f472b6" />
              <Stat label="Writes" value={frame.writes} tone="#a78bfa" />
            </div>
          )}
        </div>
        {mode === 'single' && <InfoPanel info={info} />}
      </aside>
    </div>
  );
}
