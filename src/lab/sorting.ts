import type { AlgoInfo } from './Player';

export type Mark = 'cmp' | 'swap' | 'pivot' | 'write';

export interface SortFrame {
  arr: number[];
  marks: [number, Mark][];
  sorted: number[]; // indices known to be in final position
  range?: [number, number]; // active sub-array
  comparisons: number;
  swaps: number;
  writes: number;
  note: string;
}

export type SortKey = 'bubble' | 'selection' | 'insertion' | 'merge' | 'quick' | 'heap';

class Recorder {
  frames: SortFrame[] = [];
  comparisons = 0;
  swaps = 0;
  writes = 0;
  sorted = new Set<number>();
  constructor(public a: number[]) {
    this.snap([], 'Start');
  }
  snap(marks: [number, Mark][], note: string, range?: [number, number]) {
    this.frames.push({
      arr: this.a.slice(),
      marks,
      sorted: Array.from(this.sorted),
      range,
      comparisons: this.comparisons,
      swaps: this.swaps,
      writes: this.writes,
      note,
    });
  }
  cmp(i: number, j: number, range?: [number, number]) {
    this.comparisons++;
    this.snap(
      [
        [i, 'cmp'],
        [j, 'cmp'],
      ],
      `Compare a[${i}]=${this.a[i]} with a[${j}]=${this.a[j]}`,
      range,
    );
    return this.a[i] - this.a[j];
  }
  swap(i: number, j: number, range?: [number, number]) {
    if (i === j) return;
    [this.a[i], this.a[j]] = [this.a[j], this.a[i]];
    this.swaps++;
    this.snap(
      [
        [i, 'swap'],
        [j, 'swap'],
      ],
      `Swap positions ${i} and ${j}`,
      range,
    );
  }
  write(i: number, v: number, range?: [number, number]) {
    this.a[i] = v;
    this.writes++;
    this.snap([[i, 'write']], `Write ${v} into position ${i}`, range);
  }
  done() {
    this.a.forEach((_, i) => this.sorted.add(i));
    this.snap([], 'Sorted!');
    return this.frames;
  }
}

function bubble(r: Recorder) {
  const a = r.a;
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j++) {
      if (r.cmp(j, j + 1) > 0) {
        r.swap(j, j + 1);
        swapped = true;
      }
    }
    r.sorted.add(n - 1 - i);
    if (!swapped) break; // early exit: already sorted
  }
}

function selection(r: Recorder) {
  const n = r.a.length;
  for (let i = 0; i < n - 1; i++) {
    let min = i;
    for (let j = i + 1; j < n; j++) if (r.cmp(j, min) < 0) min = j;
    r.swap(i, min);
    r.sorted.add(i);
  }
}

function insertion(r: Recorder) {
  const a = r.a;
  for (let i = 1; i < a.length; i++) {
    let j = i;
    while (j > 0 && r.cmp(j - 1, j) > 0) {
      r.swap(j - 1, j);
      j--;
    }
  }
}

function merge(r: Recorder) {
  const a = r.a;
  const sort = (lo: number, hi: number) => {
    if (hi - lo < 1) return;
    const mid = (lo + hi) >> 1;
    sort(lo, mid);
    sort(mid + 1, hi);
    const left = a.slice(lo, mid + 1);
    const right = a.slice(mid + 1, hi + 1);
    let i = 0;
    let j = 0;
    let k = lo;
    while (i < left.length && j < right.length) {
      r.comparisons++;
      if (left[i] <= right[j]) r.write(k++, left[i++], [lo, hi]);
      else r.write(k++, right[j++], [lo, hi]);
    }
    while (i < left.length) r.write(k++, left[i++], [lo, hi]);
    while (j < right.length) r.write(k++, right[j++], [lo, hi]);
  };
  sort(0, a.length - 1);
}

function quick(r: Recorder) {
  const a = r.a;
  const sort = (lo: number, hi: number) => {
    if (lo > hi) return;
    if (lo === hi) {
      r.sorted.add(lo);
      return;
    }
    // Median-of-three pivot keeps already-sorted input from going quadratic.
    const mid = (lo + hi) >> 1;
    const trio = [lo, mid, hi].sort((x, y) => a[x] - a[y]);
    r.swap(trio[1], hi, [lo, hi]);
    const pivot = a[hi];
    let i = lo;
    for (let j = lo; j < hi; j++) {
      r.comparisons++;
      r.snap(
        [
          [j, 'cmp'],
          [hi, 'pivot'],
        ],
        `Is ${a[j]} < pivot ${pivot}?`,
        [lo, hi],
      );
      if (a[j] < pivot) r.swap(i++, j, [lo, hi]);
    }
    r.swap(i, hi, [lo, hi]);
    r.sorted.add(i);
    r.snap([[i, 'pivot']], `Pivot ${pivot} is in its final place`, [lo, hi]);
    sort(lo, i - 1);
    sort(i + 1, hi);
  };
  sort(0, a.length - 1);
}

function heap(r: Recorder) {
  const a = r.a;
  const n = a.length;
  const sift = (start: number, end: number) => {
    let root = start;
    while (2 * root + 1 <= end) {
      const child = 2 * root + 1;
      let target = root;
      if (r.cmp(target, child) < 0) target = child;
      if (child + 1 <= end && r.cmp(target, child + 1) < 0) target = child + 1;
      if (target === root) return;
      r.swap(root, target, [0, end]);
      root = target;
    }
  };
  for (let s = (n >> 1) - 1; s >= 0; s--) sift(s, n - 1);
  r.snap([], 'Max-heap built');
  for (let end = n - 1; end > 0; end--) {
    r.swap(0, end, [0, end]);
    r.sorted.add(end);
    sift(0, end - 1);
  }
}

const IMPL: Record<SortKey, (r: Recorder) => void> = { bubble, selection, insertion, merge, quick, heap };

export function recordSort(key: SortKey, input: number[]): SortFrame[] {
  const r = new Recorder(input.slice());
  IMPL[key](r);
  return r.done();
}

export type Preset = 'random' | 'nearly' | 'reversed' | 'few';

export function makeArray(n: number, preset: Preset): number[] {
  const a = Array.from({ length: n }, (_, i) => Math.round(((i + 1) / n) * 100));
  if (preset === 'reversed') return a.reverse();
  if (preset === 'few') return a.map(() => [20, 45, 70, 95][(Math.random() * 4) | 0]);
  // Fisher–Yates shuffle
  for (let i = n - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  if (preset === 'nearly') {
    a.sort((x, y) => x - y);
    for (let k = 0; k < Math.max(1, n / 12); k++) {
      const i = (Math.random() * n) | 0;
      const j = Math.min(n - 1, i + 1 + ((Math.random() * 3) | 0));
      [a[i], a[j]] = [a[j], a[i]];
    }
  }
  return a;
}

export const SORT_INFO: Record<SortKey, AlgoInfo> = {
  bubble: {
    name: 'Bubble Sort',
    summary: 'Repeatedly walks the array swapping adjacent out-of-order pairs, so the largest remaining value “bubbles” to the end each pass.',
    time: { best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)' },
    space: 'O(1)',
    notes: ['Stable and in-place', 'Exits early when a pass makes no swaps'],
    pseudo: `for i in 0..n-1:
  swapped = false
  for j in 0..n-2-i:
    if a[j] > a[j+1]:
      swap(a[j], a[j+1]); swapped = true
  if not swapped: break`,
  },
  selection: {
    name: 'Selection Sort',
    summary: 'Finds the minimum of the unsorted part and swaps it to the front, growing the sorted prefix by one each pass.',
    time: { best: 'O(n²)', avg: 'O(n²)', worst: 'O(n²)' },
    space: 'O(1)',
    notes: ['At most n − 1 swaps', 'Not stable'],
    pseudo: `for i in 0..n-2:
  m = argmin(a[i..n-1])
  swap(a[i], a[m])`,
  },
  insertion: {
    name: 'Insertion Sort',
    summary: 'Builds the sorted list one item at a time, sliding each new element left until it sits in the right place.',
    time: { best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)' },
    space: 'O(1)',
    notes: ['Stable and in-place', 'Excellent on small or nearly sorted data'],
    pseudo: `for i in 1..n-1:
  j = i
  while j > 0 and a[j-1] > a[j]:
    swap(a[j-1], a[j]); j -= 1`,
  },
  merge: {
    name: 'Merge Sort',
    summary: 'Divide and conquer: split the array in half, sort each half recursively, then merge the two sorted halves.',
    time: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)' },
    space: 'O(n)',
    notes: ['Stable', 'Predictable time — great for large data'],
    pseudo: `sort(lo, hi):
  if lo >= hi: return
  mid = (lo + hi) / 2
  sort(lo, mid); sort(mid+1, hi)
  merge(a[lo..mid], a[mid+1..hi])`,
  },
  quick: {
    name: 'Quick Sort',
    summary: 'Picks a pivot (median of three here), partitions smaller values to its left and larger to its right, then recurses on both sides.',
    time: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n²)' },
    space: 'O(log n)',
    notes: ['In-place and very fast in practice', 'Not stable'],
    pseudo: `sort(lo, hi):
  p = partition(lo, hi)   # pivot to final spot
  sort(lo, p-1); sort(p+1, hi)`,
  },
  heap: {
    name: 'Heap Sort',
    summary: 'Builds a max-heap, then repeatedly swaps the root (the maximum) to the end and sifts the new root down.',
    time: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)' },
    space: 'O(1)',
    notes: ['In-place with guaranteed n log n', 'Not stable'],
    pseudo: `build_max_heap(a)
for end in n-1..1:
  swap(a[0], a[end])
  sift_down(0, end-1)`,
  },
};
