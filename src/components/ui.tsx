import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { CheckIcon } from './Icons';

/* ---------------- Reveal on scroll ---------------- */

export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal ${inView ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/* ---------------- Section heading ---------------- */

export function SectionHead({ eyebrow, title, sub, children }: { eyebrow: string; title: ReactNode; sub?: string; children?: ReactNode }) {
  return (
    <Reveal>
      <div className="section-head">
        <div>
          <div className="eyebrow">{eyebrow}</div>
          <h2 className="section-title">{title}</h2>
          {sub && <p className="section-sub">{sub}</p>}
        </div>
        {children}
      </div>
    </Reveal>
  );
}

/* ---------------- Toasts ---------------- */

const ToastCtx = createContext<(msg: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null);
  const timer = useRef<number>();

  const show = useCallback((m: string) => {
    setMsg(m);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMsg(null), 2400);
  }, []);

  return (
    <ToastCtx.Provider value={show}>
      {children}
      {msg && (
        <div className="toast" role="status">
          <CheckIcon size={16} style={{ color: 'var(--good)' }} />
          {msg}
        </div>
      )}
    </ToastCtx.Provider>
  );
}

/* ---------------- Copy email helper ---------------- */

export function useCopy() {
  const toast = useToast();
  return useCallback(
    async (text: string, label = 'Copied to clipboard') => {
      try {
        await navigator.clipboard.writeText(text);
        toast(label);
      } catch {
        toast(text);
      }
    },
    [toast],
  );
}

/* ---------------- Typewriter ---------------- */

export function useTypewriter(words: string[], speed = 70, pause = 1600) {
  const [text, setText] = useState('');
  const [i, setI] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setText(words[0]);
      return;
    }
    const word = words[i % words.length];
    let t: number;
    if (!deleting && text === word) t = window.setTimeout(() => setDeleting(true), pause);
    else if (deleting && text === '') {
      setDeleting(false);
      setI((v) => v + 1);
    } else {
      t = window.setTimeout(
        () => setText(deleting ? word.slice(0, text.length - 1) : word.slice(0, text.length + 1)),
        deleting ? speed / 2 : speed,
      );
    }
    return () => window.clearTimeout(t);
  }, [text, deleting, i, words, speed, pause]);

  return text;
}

/* ---------------- Count-up number ---------------- */

export function CountUp({ value }: { value: string }) {
  const num = parseInt(value, 10);
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(Number.isNaN(num) ? value : '0');

  useEffect(() => {
    if (Number.isNaN(num) || !ref.current) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / 1200);
        setShown(String(Math.round(num * (1 - (1 - p) ** 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [num]);

  return <span ref={ref}>{shown}</span>;
}
