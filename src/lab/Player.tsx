import { useCallback, useEffect, useRef, useState } from 'react';
import { PauseIcon, PlayIcon, ResetIcon, StepIcon } from '../components/Icons';

/**
 * Every algorithm in the lab is recorded up front as a list of frames.
 * That makes the player trivial and powerful: play, pause, step forward,
 * step BACK, and scrub anywhere on the timeline.
 */
export function usePlayer(total: number, source?: unknown) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(60); // 1..100
  const indexRef = useRef(0);
  indexRef.current = index;

  // New recording -> rewind. `source` is the frames array, so a new run rewinds even if its length is unchanged.
  useEffect(() => {
    setIndex(0);
    setPlaying(false);
  }, [total, source]);

  useEffect(() => {
    if (!playing) return;
    // Map the 1..100 slider to a delay; at high speeds advance several frames per tick.
    const delay = Math.max(16, 600 * Math.pow(0.94, speed));
    const jump = speed > 85 ? Math.ceil((speed - 85) / 3) + 1 : 1;
    const id = window.setInterval(() => {
      setIndex((i) => {
        const next = Math.min(i + jump, total - 1);
        if (next >= total - 1) setPlaying(false);
        return next;
      });
    }, delay);
    return () => window.clearInterval(id);
  }, [playing, speed, total]);

  const toggle = useCallback(() => {
    if (indexRef.current >= total - 1) setIndex(0);
    setPlaying((p) => !p);
  }, [total]);

  const step = useCallback(
    (d: number) => {
      setPlaying(false);
      setIndex((i) => Math.max(0, Math.min(total - 1, i + d)));
    },
    [total],
  );

  const seek = useCallback((i: number) => {
    setPlaying(false);
    setIndex(i);
  }, []);

  return { index, playing, speed, setSpeed, toggle, step, seek, total, done: index >= total - 1 };
}

export type PlayerState = ReturnType<typeof usePlayer>;

/** Keyboard: Space = play/pause, ← / → = step. */
export function usePlayerKeys(p: PlayerState, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select, [contenteditable]')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        p.toggle();
      } else if (e.key === 'ArrowRight') p.step(1);
      else if (e.key === 'ArrowLeft') p.step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [p, enabled]);
}

export function PlayerBar({ p, onReset, resetLabel = 'Reset' }: { p: PlayerState; onReset?: () => void; resetLabel?: string }) {
  return (
    <div className="player">
      <div className="player-buttons">
        <button className="icon-btn" onClick={() => p.step(-1)} disabled={p.index === 0} aria-label="Step back" title="Step back (←)">
          <StepIcon size={16} style={{ transform: 'scaleX(-1)' }} />
        </button>
        <button className="play-btn" onClick={p.toggle} aria-label={p.playing ? 'Pause' : 'Play'} title="Play / pause (Space)">
          {p.playing ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
        </button>
        <button className="icon-btn" onClick={() => p.step(1)} disabled={p.done} aria-label="Step forward" title="Step forward (→)">
          <StepIcon size={16} />
        </button>
        {onReset && (
          <button className="btn btn-sm" onClick={onReset} title={resetLabel}>
            <ResetIcon size={14} /> {resetLabel}
          </button>
        )}
      </div>
      <label className="timeline-scrub">
        <span className="mono">
          {p.index + 1}/{p.total}
        </span>
        <input type="range" min={0} max={Math.max(0, p.total - 1)} value={p.index} onChange={(e) => p.seek(+e.target.value)} aria-label="Timeline" />
      </label>
      <label className="speed">
        <span>Speed</span>
        <input type="range" min={1} max={100} value={p.speed} onChange={(e) => p.setSpeed(+e.target.value)} aria-label="Speed" />
      </label>
    </div>
  );
}

export function Stat({ label, value, tone }: { label: string; value: string | number; tone?: string }) {
  return (
    <div className="lab-stat">
      <span className="lab-stat-v" style={tone ? { color: tone } : undefined}>
        {value}
      </span>
      <span className="lab-stat-l">{label}</span>
    </div>
  );
}

export interface AlgoInfo {
  name: string;
  summary: string;
  time: { best: string; avg: string; worst: string };
  space: string;
  notes?: string[];
  pseudo: string;
}

export function InfoPanel({ info }: { info: AlgoInfo }) {
  return (
    <div className="card lab-info">
      <h3>{info.name}</h3>
      <p>{info.summary}</p>
      <div className="complexity">
        <div>
          <span>Best</span>
          <code>{info.time.best}</code>
        </div>
        <div>
          <span>Average</span>
          <code>{info.time.avg}</code>
        </div>
        <div>
          <span>Worst</span>
          <code>{info.time.worst}</code>
        </div>
        <div>
          <span>Space</span>
          <code>{info.space}</code>
        </div>
      </div>
      {info.notes && (
        <ul>
          {info.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      )}
      <pre className="pseudo">{info.pseudo}</pre>
    </div>
  );
}

export function Legend({ items }: { items: [string, string][] }) {
  return (
    <div className="legend">
      {items.map(([color, label]) => (
        <span key={label}>
          <i style={{ background: color }} />
          {label}
        </span>
      ))}
    </div>
  );
}
