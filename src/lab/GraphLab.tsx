import { useMemo, useState } from 'react';
import { GRAPH_INFO, H, makeGraph, recordGraph, W, type GraphAlgo } from './graphs';
import { InfoPanel, Legend, PlayerBar, Stat, usePlayer, usePlayerKeys } from './Player';
import { ShuffleIcon } from '../components/Icons';

const ALGOS = Object.keys(GRAPH_INFO) as GraphAlgo[];
const LABEL: Record<GraphAlgo, string> = { bfs: 'BFS', dfs: 'DFS', dijkstra: 'Dijkstra', kruskal: 'Kruskal MST' };

const NODE_FILL = ['#1e3a6e', '#fbbf24', '#3b82f6', '#5eead4'];
const EDGE_STROKE = ['rgba(147,197,253,0.22)', '#fbbf24', '#60a5fa', 'rgba(248,113,113,0.6)'];

export default function GraphLab() {
  const [algo, setAlgo] = useState<GraphAlgo>('bfs');
  const [count, setCount] = useState(36);
  const [seed, setSeed] = useState(0);
  const [source, setSource] = useState(0);
  const [weights, setWeights] = useState(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const graph = useMemo(() => makeGraph(count), [count, seed]);
  const src = Math.min(source, graph.nodes.length - 1);
  const frames = useMemo(() => recordGraph(algo, graph, src), [algo, graph, src]);
  const player = usePlayer(frames.length, frames);
  usePlayerKeys(player);
  const f = frames[Math.min(player.index, frames.length - 1)];

  const structLabel = algo === 'bfs' ? 'Queue' : algo === 'dfs' ? 'Stack' : algo === 'dijkstra' ? 'Open set' : '';
  const showWeights = weights || algo === 'kruskal';

  return (
    <div className="lab-grid">
      <div className="lab-main">
        <div className="card lab-stage">
          <div className="stage-head">
            <span className="stage-note mono">{f.note}</span>
          </div>
          <svg className="graph-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${GRAPH_INFO[algo].name} on a random graph`}>
            {graph.edges.map((e) => {
              const a = graph.nodes[e.a];
              const b = graph.nodes[e.b];
              const st = f.edges[e.id];
              return (
                <g key={e.id}>
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={EDGE_STROKE[st]}
                    strokeWidth={st === 2 ? 0.75 : st === 1 ? 0.6 : 0.28}
                    strokeDasharray={st === 1 && algo === 'dijkstra' ? '1.2 0.8' : undefined}
                    style={{ transition: 'stroke .25s, stroke-width .25s' }}
                  />
                  {showWeights && (
                    <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2} className="w-label">
                      {e.w}
                    </text>
                  )}
                </g>
              );
            })}
            {graph.nodes.map((n) => {
              const st = f.nodes[n.id];
              const isSrc = n.id === src && algo !== 'kruskal';
              const d = f.dist?.[n.id];
              return (
                <g
                  key={n.id}
                  className="g-node"
                  onClick={() => algo !== 'kruskal' && setSource(n.id)}
                  style={{ cursor: algo === 'kruskal' ? 'default' : 'pointer' }}
                >
                  {st === 3 && <circle cx={n.x} cy={n.y} r={3.2} fill="none" stroke="#5eead4" strokeWidth={0.4} className="pulse-ring" />}
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={isSrc ? 2.1 : st ? 1.6 : 1.25}
                    fill={NODE_FILL[st]}
                    stroke={isSrc ? '#e0f2fe' : 'rgba(147,197,253,0.55)'}
                    strokeWidth={isSrc ? 0.5 : 0.25}
                    style={{ transition: 'fill .25s, r .25s' }}
                  />
                  {algo === 'dijkstra' && d != null && (
                    <text x={n.x} y={n.y - 2.6} className="d-label">
                      {d}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
          <Legend
            items={[
              ['#1e3a6e', 'Unvisited'],
              ['#fbbf24', algo === 'kruskal' ? 'Considering' : 'Frontier'],
              ['#5eead4', 'Current'],
              ['#3b82f6', algo === 'kruskal' ? 'In MST' : 'Visited / tree'],
              ...(algo === 'kruskal' ? ([['#f87171', 'Rejected (cycle)']] as [string, string][]) : []),
            ]}
          />
        </div>
        <PlayerBar p={player} onReset={() => setSeed((s) => s + 1)} resetLabel="New graph" />
      </div>

      <aside className="lab-side">
        <div className="card lab-controls">
          <label className="field">
            <span>Algorithm</span>
            <div className="algo-pills">
              {ALGOS.map((k) => (
                <button key={k} className={`filter ${algo === k ? 'active' : ''}`} onClick={() => setAlgo(k)}>
                  {LABEL[k]}
                </button>
              ))}
            </div>
          </label>
          <label className="field">
            <span>
              Nodes <b className="mono">{count}</b>
            </span>
            <input type="range" min={10} max={80} value={count} onChange={(e) => setCount(+e.target.value)} />
          </label>
          <label className="check">
            <input type="checkbox" checked={showWeights} disabled={algo === 'kruskal'} onChange={(e) => setWeights(e.target.checked)} /> Show edge
            weights
          </label>
          <button className="btn btn-sm" onClick={() => setSeed((s) => s + 1)}>
            <ShuffleIcon size={14} /> New random graph
          </button>
          {algo !== 'kruskal' && <p className="hint">Tip: click any node to make it the source.</p>}
          <div className="lab-stats">
            <Stat label="Nodes / edges" value={`${graph.nodes.length} / ${graph.edges.length}`} />
            {algo === 'kruskal' ? <Stat label="MST weight" value={f.total ?? 0} tone="#93c5fd" /> : <Stat label="Visited" value={f.order.length} tone="#5eead4" />}
          </div>
          {structLabel && (
            <div className="field">
              <span>{structLabel}</span>
              <div className="struct mono">
                {f.structure.length ? f.structure.slice(0, 18).map((v, i) => <span key={`${v}-${i}`}>{v}</span>) : <em>empty</em>}
                {f.structure.length > 18 && <em>+{f.structure.length - 18}</em>}
              </div>
            </div>
          )}
        </div>
        <InfoPanel info={GRAPH_INFO[algo]} />
      </aside>
    </div>
  );
}
