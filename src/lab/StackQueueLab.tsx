import { useState } from 'react';
import { InfoPanel, type AlgoInfo } from './Player';
import { ResetIcon } from '../components/Icons';

const CAP = 8;
let uid = 0;

interface Item {
  id: number;
  v: string;
}

interface LogLine {
  id: number;
  text: string;
  tone: 'ok' | 'err';
}

const STACK_INFO: AlgoInfo = {
  name: 'Stack (LIFO)',
  summary: 'Last in, first out: the most recently pushed item is the first one popped. Used for function calls, undo, and expression parsing.',
  time: { best: 'O(1)', avg: 'O(1)', worst: 'O(1)' },
  space: 'O(n)',
  notes: ['push / pop / peek all touch only the top', 'Overflow when full, underflow when empty'],
  pseudo: `push(x): if top == cap: overflow
         a[top++] = x
pop():   if top == 0: underflow
         return a[--top]`,
};

const QUEUE_INFO: AlgoInfo = {
  name: 'Queue (FIFO)',
  summary: 'First in, first out: items leave in the order they arrived. Used for scheduling, buffers and breadth-first search.',
  time: { best: 'O(1)', avg: 'O(1)', worst: 'O(1)' },
  space: 'O(n)',
  notes: ['A circular buffer gives O(1) enqueue and dequeue', 'Enqueue at the rear, dequeue from the front'],
  pseudo: `enqueue(x): if size == cap: overflow
            a[rear] = x; rear = (rear+1) % cap
dequeue():  if size == 0: underflow
            x = a[front]; front = (front+1) % cap`,
};

export default function StackQueueLab() {
  const [kind, setKind] = useState<'stack' | 'queue'>('stack');
  const [items, setItems] = useState<Item[]>([]);
  const [value, setValue] = useState('');
  const [log, setLog] = useState<LogLine[]>([]);
  const [flash, setFlash] = useState<number | null>(null);
  const [error, setError] = useState(false);

  const nextLetter = () => String.fromCharCode(65 + ((items.length + log.length) % 26));

  const say = (text: string, tone: 'ok' | 'err' = 'ok') => {
    setLog((l) => [{ id: uid++, text, tone }, ...l].slice(0, 8));
    if (tone === 'err') {
      setError(true);
      setTimeout(() => setError(false), 500);
    }
  };

  const add = () => {
    const v = (value.trim() || nextLetter()).slice(0, 4);
    if (items.length >= CAP) return say(`${kind === 'stack' ? 'push' : 'enqueue'}(${v}) → overflow! capacity is ${CAP}`, 'err');
    const it = { id: uid++, v };
    setItems((s) => [...s, it]);
    setFlash(it.id);
    setTimeout(() => setFlash((f) => (f === it.id ? null : f)), 700);
    setValue('');
    say(`${kind === 'stack' ? 'push' : 'enqueue'}(${v})  ·  size ${items.length + 1}`);
  };

  const remove = () => {
    if (!items.length) return say(`${kind === 'stack' ? 'pop' : 'dequeue'}() → underflow! it is empty`, 'err');
    const out = kind === 'stack' ? items[items.length - 1] : items[0];
    setItems((s) => (kind === 'stack' ? s.slice(0, -1) : s.slice(1)));
    say(`${kind === 'stack' ? 'pop' : 'dequeue'}() → ${out.v}  ·  size ${items.length - 1}`);
  };

  const peek = () => {
    if (!items.length) return say('peek() → empty', 'err');
    const it = kind === 'stack' ? items[items.length - 1] : items[0];
    setFlash(it.id);
    setTimeout(() => setFlash(null), 700);
    say(`peek() → ${it.v}`);
  };

  const switchKind = (k: 'stack' | 'queue') => {
    setKind(k);
    setItems([]);
    setLog([]);
  };

  const fill = () => {
    const n = CAP - items.length;
    const extra = Array.from({ length: n }, (_, i) => ({ id: uid++, v: String.fromCharCode(65 + ((items.length + i) % 26)) }));
    setItems((s) => [...s, ...extra]);
    say(`filled with ${n} item${n === 1 ? '' : 's'}`);
  };

  return (
    <div className="lab-grid">
      <div className="lab-main">
        <div className={`card lab-stage ds-stage ${error ? 'shake' : ''}`}>
          <div className="stage-head">
            <div className="seg">
              <button className={kind === 'stack' ? 'on' : ''} onClick={() => switchKind('stack')}>
                Stack
              </button>
              <button className={kind === 'queue' ? 'on' : ''} onClick={() => switchKind('queue')}>
                Queue
              </button>
            </div>
            <span className="stage-note mono">
              size {items.length} / {CAP}
            </span>
          </div>

          {kind === 'stack' ? (
            <div className="stack-wrap">
              <div className="stack">
                {Array.from({ length: CAP }, (_, slot) => {
                  const it = items[slot];
                  const top = slot === items.length - 1;
                  return (
                    <div key={slot} className={`slot ${it ? 'filled' : ''} ${it && flash === it.id ? 'flash' : ''}`}>
                      {it && <span className="ds-item">{it.v}</span>}
                      {top && <span className="pointer">← top</span>}
                      <span className="slot-idx mono">{slot}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="queue-wrap">
              <div className="queue">
                {Array.from({ length: CAP }, (_, slot) => {
                  const it = items[slot];
                  return (
                    <div key={slot} className={`slot ${it ? 'filled' : ''} ${it && flash === it.id ? 'flash' : ''}`}>
                      {it && <span className="ds-item">{it.v}</span>}
                      {it && slot === 0 && <span className="pointer below">front</span>}
                      {it && slot === items.length - 1 && <span className="pointer above">rear</span>}
                    </div>
                  );
                })}
              </div>
              <div className="queue-arrows mono">
                <span>← dequeue</span>
                <span>enqueue ←</span>
              </div>
            </div>
          )}

          <div className="ds-controls">
            <input
              value={value}
              maxLength={4}
              placeholder={`value (auto: ${nextLetter()})`}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && add()}
              aria-label="Value"
            />
            <button className="btn btn-primary btn-sm" onClick={add}>
              {kind === 'stack' ? 'Push' : 'Enqueue'}
            </button>
            <button className="btn btn-sm" onClick={remove}>
              {kind === 'stack' ? 'Pop' : 'Dequeue'}
            </button>
            <button className="btn btn-sm" onClick={peek}>
              Peek
            </button>
            <button className="btn btn-sm" onClick={fill}>
              Fill
            </button>
            <button className="btn btn-sm" onClick={() => (setItems([]), say('cleared'))}>
              <ResetIcon size={14} /> Clear
            </button>
          </div>
        </div>
      </div>

      <aside className="lab-side">
        <div className="card lab-controls">
          <span className="field">
            <span>Operation log</span>
          </span>
          <ol className="op-log mono">
            {log.length === 0 && <li className="muted">Try pushing past {CAP} or popping an empty {kind}.</li>}
            {log.map((l) => (
              <li key={l.id} className={l.tone}>
                {l.text}
              </li>
            ))}
          </ol>
        </div>
        <InfoPanel info={kind === 'stack' ? STACK_INFO : QUEUE_INFO} />
      </aside>
    </div>
  );
}
