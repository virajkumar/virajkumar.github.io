import { useMemo, useState } from 'react';
import { InfoPanel, Legend, PlayerBar, Stat, usePlayer, usePlayerKeys, type AlgoInfo } from './Player';
import { ShuffleIcon } from '../components/Icons';

type Dir = '↖' | '↑' | '←' | '';

interface LcsFrame {
  filled: number; // how many cells (row-major, excluding the zero row/col) are revealed
  cur?: [number, number];
  deps: [number, number][];
  path: [number, number][];
  result: string;
  note: string;
}

const INFO: AlgoInfo = {
  name: 'Longest Common Subsequence',
  summary:
    'Dynamic programming: c[i][j] is the LCS length of the first i letters of X and the first j letters of Y. Each cell reuses answers to smaller subproblems, then a traceback recovers the subsequence itself.',
  time: { best: 'O(m·n)', avg: 'O(m·n)', worst: 'O(m·n)' },
  space: 'O(m·n)',
  notes: ['Exponential brute force → polynomial with memoisation', 'Space can drop to O(min(m, n)) if only the length is needed'],
  pseudo: `if X[i] == Y[j]:
  c[i][j] = c[i-1][j-1] + 1   ↖
else:
  c[i][j] = max(c[i-1][j], c[i][j-1])  ↑ / ←`,
};

function solve(X: string, Y: string) {
  const m = X.length;
  const n = Y.length;
  const c = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0) as number[]);
  const b = Array.from({ length: m + 1 }, () => Array(n + 1).fill('') as Dir[]);
  const frames: LcsFrame[] = [{ filled: 0, deps: [], path: [], result: '', note: 'Row 0 and column 0 are 0: an empty string has no common subsequence.' }];
  let k = 0;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      k++;
      if (X[i - 1] === Y[j - 1]) {
        c[i][j] = c[i - 1][j - 1] + 1;
        b[i][j] = '↖';
        frames.push({ filled: k, cur: [i, j], deps: [[i - 1, j - 1]], path: [], result: '', note: `X[${i}]=Y[${j}]='${X[i - 1]}' → diagonal + 1 = ${c[i][j]}` });
      } else {
        const up = c[i - 1][j] >= c[i][j - 1];
        c[i][j] = up ? c[i - 1][j] : c[i][j - 1];
        b[i][j] = up ? '↑' : '←';
        frames.push({
          filled: k,
          cur: [i, j],
          deps: [
            [i - 1, j],
            [i, j - 1],
          ],
          path: [],
          result: '',
          note: `'${X[i - 1]}' ≠ '${Y[j - 1]}' → max(up ${c[i - 1][j]}, left ${c[i][j - 1]}) = ${c[i][j]}`,
        });
      }
    }
  }
  // Traceback
  const path: [number, number][] = [];
  let res = '';
  let i = m;
  let j = n;
  while (i > 0 && j > 0) {
    path.push([i, j]);
    if (b[i][j] === '↖') {
      res = X[i - 1] + res;
      frames.push({ filled: k, deps: [], path: path.slice(), result: res, note: `Match '${X[i - 1]}' → take it, move diagonally` });
      i--;
      j--;
    } else {
      frames.push({ filled: k, deps: [], path: path.slice(), result: res, note: `Follow ${b[i][j]} to the larger neighbour` });
      if (b[i][j] === '↑') i--;
      else j--;
    }
  }
  frames.push({ filled: k, deps: [], path: path.slice(), result: res, note: `Done — LCS = "${res}" (length ${res.length})` });
  return { c, b, frames };
}

const LETTERS = 'ABCDEFG';
const rand = (n: number) => Array.from({ length: n }, () => LETTERS[(Math.random() * LETTERS.length) | 0]).join('');

export default function LcsLab() {
  const [rawX, setX] = useState('ABCBDAB');
  const [rawY, setY] = useState('BDCABA');
  const clean = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
  const X = clean(rawX) || 'A';
  const Y = clean(rawY) || 'A';
  const { c, b, frames } = useMemo(() => solve(X, Y), [X, Y]);
  const player = usePlayer(frames.length, frames);
  usePlayerKeys(player);
  const f = frames[Math.min(player.index, frames.length - 1)];
  const n = Y.length;

  const revealed = (i: number, j: number) => i === 0 || j === 0 || (i - 1) * n + j <= f.filled;
  const isCur = (i: number, j: number) => f.cur?.[0] === i && f.cur?.[1] === j;
  const isDep = (i: number, j: number) => f.deps.some(([a, d]) => a === i && d === j);
  const onPath = (i: number, j: number) => f.path.some(([a, d]) => a === i && d === j);

  return (
    <div className="lab-grid">
      <div className="lab-main">
        <div className="card lab-stage">
          <div className="stage-head">
            <span className="stage-note mono">{f.note}</span>
          </div>
          <div className="dp-scroll">
            <table className="dp">
              <thead>
                <tr>
                  <th />
                  <th className="dim">∅</th>
                  {Y.split('').map((ch, j) => (
                    <th key={j} className={f.cur?.[1] === j + 1 ? 'hl' : ''}>
                      {ch}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {c.map((row, i) => (
                  <tr key={i}>
                    <th className={i === 0 ? 'dim' : f.cur?.[0] === i ? 'hl' : ''}>{i === 0 ? '∅' : X[i - 1]}</th>
                    {row.map((v, j) => {
                      const show = revealed(i, j);
                      const cls = [show ? 'on' : '', isCur(i, j) ? 'cur' : '', isDep(i, j) ? 'dep' : '', onPath(i, j) ? 'path' : '', onPath(i, j) && b[i][j] === '↖' ? 'match' : '']
                        .filter(Boolean)
                        .join(' ');
                      return (
                        <td key={j} className={cls}>
                          {show && (
                            <>
                              <span className="dp-v">{v}</span>
                              {b[i][j] && <span className="dp-arrow">{b[i][j]}</span>}
                            </>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Legend
            items={[
              ['#fbbf24', 'Current cell'],
              ['#a78bfa', 'Depends on'],
              ['#3b82f6', 'Traceback'],
              ['#5eead4', 'Matched letter'],
            ]}
          />
        </div>
        <PlayerBar p={player} />
      </div>
      <aside className="lab-side">
        <div className="card lab-controls">
          <label className="field">
            <span>String X</span>
            <input value={rawX} maxLength={12} onChange={(e) => setX(e.target.value.toUpperCase())} />
          </label>
          <label className="field">
            <span>String Y</span>
            <input value={rawY} maxLength={12} onChange={(e) => setY(e.target.value.toUpperCase())} />
          </label>
          <button className="btn btn-sm" onClick={() => (setX(rand(6 + ((Math.random() * 5) | 0))), setY(rand(6 + ((Math.random() * 5) | 0))))}>
            <ShuffleIcon size={14} /> Random strings
          </button>
          <div className="lab-stats">
            <Stat label="Table cells" value={(X.length + 1) * (Y.length + 1)} />
            <Stat label="LCS so far" value={f.result || '—'} tone="#5eead4" />
            <Stat label="Final length" value={player.done ? c[X.length][Y.length] : '?'} tone="#93c5fd" />
          </div>
        </div>
        <InfoPanel info={INFO} />
      </aside>
    </div>
  );
}
