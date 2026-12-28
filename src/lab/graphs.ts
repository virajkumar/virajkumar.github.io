import { Delaunay } from 'd3-delaunay';
import type { AlgoInfo } from './Player';

export interface GNode {
  id: number;
  x: number;
  y: number;
}

export interface GEdge {
  id: number;
  a: number;
  b: number;
  w: number;
}

export interface Graph {
  nodes: GNode[];
  edges: GEdge[];
  adj: { to: number; e: number }[][];
}

export type NodeState = 0 | 1 | 2 | 3; // unseen, frontier, visited, current
export type EdgeState = 0 | 1 | 2 | 3; // idle, considering, tree, rejected

export interface GFrame {
  nodes: NodeState[];
  edges: EdgeState[];
  dist?: (number | null)[];
  order: number[]; // visit order
  structure: number[]; // queue / stack / heap contents
  total?: number; // MST weight
  note: string;
}

export type GraphAlgo = 'bfs' | 'dfs' | 'dijkstra' | 'kruskal';

export const W = 100;
export const H = 62;

/** Spread-out random points (Mitchell's best-candidate) joined by a Delaunay triangulation. */
export function makeGraph(count: number): Graph {
  const pts: GNode[] = [];
  const pad = 4;
  for (let i = 0; i < count; i++) {
    let best: [number, number] = [0, 0];
    let bestD = -1;
    for (let k = 0; k < 14; k++) {
      const x = pad + Math.random() * (W - 2 * pad);
      const y = pad + Math.random() * (H - 2 * pad);
      let d = Infinity;
      for (const p of pts) d = Math.min(d, (p.x - x) ** 2 + (p.y - y) ** 2);
      if (d > bestD) {
        bestD = d;
        best = [x, y];
      }
    }
    pts.push({ id: i, x: best[0], y: best[1] });
  }

  const del = Delaunay.from(pts.map((p) => [p.x, p.y] as [number, number]));
  const seen = new Set<string>();
  const edges: GEdge[] = [];
  const { triangles } = del;
  for (let t = 0; t < triangles.length; t += 3) {
    for (const [a, b] of [
      [triangles[t], triangles[t + 1]],
      [triangles[t + 1], triangles[t + 2]],
      [triangles[t + 2], triangles[t]],
    ]) {
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      if (seen.has(key)) continue;
      const len = Math.hypot(pts[a].x - pts[b].x, pts[a].y - pts[b].y);
      // Drop the very long hull edges so the graph looks like a network, not a fan.
      if (len > 26) continue;
      seen.add(key);
      edges.push({ id: edges.length, a, b, w: Math.max(1, Math.round(len)) });
    }
  }
  const adj: Graph['adj'] = pts.map(() => []);
  for (const e of edges) {
    adj[e.a].push({ to: e.b, e: e.id });
    adj[e.b].push({ to: e.a, e: e.id });
  }
  // Deterministic neighbour order makes traversals easy to follow.
  adj.forEach((list) => list.sort((p, q) => pts[p.to].x - pts[q.to].x || pts[p.to].y - pts[q.to].y));
  return { nodes: pts, edges, adj };
}

class Rec {
  frames: GFrame[] = [];
  nodes: NodeState[];
  edges: EdgeState[];
  order: number[] = [];
  dist?: (number | null)[];
  total?: number;
  constructor(g: Graph) {
    this.nodes = g.nodes.map(() => 0);
    this.edges = g.edges.map(() => 0);
  }
  snap(structure: number[], note: string) {
    this.frames.push({
      nodes: this.nodes.slice(),
      edges: this.edges.slice(),
      dist: this.dist?.slice(),
      order: this.order.slice(),
      structure: structure.slice(),
      total: this.total,
      note,
    });
  }
}

function bfs(g: Graph, s: number) {
  const r = new Rec(g);
  const q = [s];
  r.nodes[s] = 1;
  r.snap(q, `Start at node ${s}: put it in the queue`);
  while (q.length) {
    const u = q.shift()!;
    r.nodes[u] = 3;
    r.order.push(u);
    r.snap(q, `Dequeue ${u} and explore its neighbours`);
    for (const { to, e } of g.adj[u]) {
      if (r.nodes[to] === 0) {
        r.nodes[to] = 1;
        r.edges[e] = 2;
        q.push(to);
        r.snap(q, `Discover ${to} via ${u} → enqueue`);
      }
    }
    r.nodes[u] = 2;
  }
  r.snap([], `Done: visited ${r.order.length} nodes layer by layer`);
  return r.frames;
}

function dfs(g: Graph, s: number) {
  const r = new Rec(g);
  const stack: { u: number; via: number }[] = [{ u: s, via: -1 }];
  r.nodes[s] = 1;
  r.snap([s], `Start at node ${s}: push it on the stack`);
  while (stack.length) {
    const { u, via } = stack.pop()!;
    if (r.nodes[u] === 2) continue;
    r.nodes[u] = 3;
    if (via >= 0) r.edges[via] = 2;
    r.order.push(u);
    r.snap(
      stack.map((x) => x.u),
      `Pop ${u} and go deeper`,
    );
    // Push in reverse so the first neighbour is explored first.
    for (const { to, e } of [...g.adj[u]].reverse()) {
      if (r.nodes[to] !== 2) {
        if (r.nodes[to] === 0) r.nodes[to] = 1;
        stack.push({ u: to, via: e });
      }
    }
    r.nodes[u] = 2;
  }
  r.snap([], `Done: visited ${r.order.length} nodes, branch by branch`);
  return r.frames;
}

function dijkstra(g: Graph, s: number) {
  const r = new Rec(g);
  const dist: (number | null)[] = g.nodes.map(() => null);
  const parentEdge: number[] = g.nodes.map(() => -1);
  dist[s] = 0;
  r.dist = dist;
  r.nodes[s] = 1;
  const open = new Set([s]);
  r.snap([s], `Distance to ${s} is 0; every other node is ∞`);
  while (open.size) {
    let u = -1;
    for (const v of open) if (u < 0 || dist[v]! < dist[u]!) u = v;
    open.delete(u);
    r.nodes[u] = 3;
    if (parentEdge[u] >= 0) r.edges[parentEdge[u]] = 2;
    r.order.push(u);
    r.snap([...open], `Settle ${u} at distance ${dist[u]}`);
    for (const { to, e } of g.adj[u]) {
      if (r.nodes[to] === 2) continue;
      const nd = dist[u]! + g.edges[e].w;
      if (dist[to] === null || nd < dist[to]!) {
        if (parentEdge[to] >= 0 && r.edges[parentEdge[to]] === 1) r.edges[parentEdge[to]] = 0;
        dist[to] = nd;
        parentEdge[to] = e;
        r.edges[e] = 1;
        r.nodes[to] = 1;
        open.add(to);
        r.snap([...open], `Relax ${u}→${to}: distance becomes ${nd}`);
      }
    }
    r.nodes[u] = 2;
  }
  r.snap([], `Done: shortest-path tree from ${s}`);
  return r.frames;
}

function kruskal(g: Graph) {
  const r = new Rec(g);
  r.total = 0;
  const parent = g.nodes.map((n) => n.id);
  const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  const sorted = [...g.edges].sort((a, b) => a.w - b.w);
  let taken = 0;
  r.snap([], `Sort all ${g.edges.length} edges by weight`);
  for (const e of sorted) {
    if (taken === g.nodes.length - 1) break;
    r.edges[e.id] = 1;
    r.snap([], `Consider edge ${e.a}–${e.b} (w=${e.w})`);
    const ra = find(e.a);
    const rb = find(e.b);
    if (ra !== rb) {
      parent[ra] = rb;
      r.edges[e.id] = 2;
      r.nodes[e.a] = 2;
      r.nodes[e.b] = 2;
      r.total += e.w;
      taken++;
      r.snap([], `Different components → add it. MST weight ${r.total}`);
    } else {
      r.edges[e.id] = 3;
      r.snap([], `Would form a cycle → reject`);
    }
  }
  r.snap([], `Done: ${taken} edges, total weight ${r.total}`);
  return r.frames;
}

export function recordGraph(algo: GraphAlgo, g: Graph, source: number): GFrame[] {
  if (algo === 'bfs') return bfs(g, source);
  if (algo === 'dfs') return dfs(g, source);
  if (algo === 'dijkstra') return dijkstra(g, source);
  return kruskal(g);
}

export const GRAPH_INFO: Record<GraphAlgo, AlgoInfo> = {
  bfs: {
    name: 'Breadth-First Search',
    summary: 'Explores the graph layer by layer from the source using a queue. In an unweighted graph it finds shortest paths by number of edges.',
    time: { best: 'O(V + E)', avg: 'O(V + E)', worst: 'O(V + E)' },
    space: 'O(V)',
    notes: ['Queue = FIFO frontier', 'Used for shortest hops, connected components, level order'],
    pseudo: `queue = [s]; mark s
while queue:
  u = queue.pop_front()
  for v in adj[u]:
    if v unmarked: mark v; queue.push(v)`,
  },
  dfs: {
    name: 'Depth-First Search',
    summary: 'Follows one branch as deep as possible before backtracking, using a stack (here explicit instead of recursion).',
    time: { best: 'O(V + E)', avg: 'O(V + E)', worst: 'O(V + E)' },
    space: 'O(V)',
    notes: ['Stack = LIFO frontier', 'Used for cycle detection, topological sort, maze solving'],
    pseudo: `stack = [s]
while stack:
  u = stack.pop()
  if visited[u]: continue
  visited[u] = true
  for v in adj[u]: stack.push(v)`,
  },
  dijkstra: {
    name: 'Dijkstra’s Shortest Paths',
    summary: 'Repeatedly settles the closest unsettled node and relaxes its edges. Edge weights here are the distances between points.',
    time: { best: 'O(E log V)', avg: 'O(E log V)', worst: 'O(E log V)' },
    space: 'O(V)',
    notes: ['Needs non-negative weights', 'Blue edges = tentative, solid = final shortest-path tree'],
    pseudo: `dist[s] = 0; pq = {s}
while pq:
  u = pq.pop_min()
  for (v, w) in adj[u]:
    if dist[u] + w < dist[v]:
      dist[v] = dist[u] + w; pq.push(v)`,
  },
  kruskal: {
    name: 'Kruskal’s Minimum Spanning Tree',
    summary: 'Greedy: take edges from lightest to heaviest, skipping any that would close a cycle. Union-Find tracks the components.',
    time: { best: 'O(E log E)', avg: 'O(E log E)', worst: 'O(E log E)' },
    space: 'O(V)',
    notes: ['Union-Find with path compression', 'Used in network design: roads, cables, power grids'],
    pseudo: `sort edges by weight
for (u, v, w) in edges:
  if find(u) != find(v):
    union(u, v); mst.add(u, v)`,
  },
};
