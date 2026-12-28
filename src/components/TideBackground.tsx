import { useEffect, useRef } from 'react';

/**
 * A network of blue circles that rises and falls like a tide.
 *
 * Each node sits on a loose, jittered lattice and is displaced by a few
 * overlapping travelling sine waves, so the whole field swells and recedes
 * together. Nearby nodes are joined by lines whose opacity fades with
 * distance. The cursor gently pushes nodes away, and a click sends out a
 * ripple ring that shoves the network as it passes.
 *
 * The canvas itself is drawn at 50% opacity (see .tide-canvas in global.css)
 * so text on top always stays readable.
 */

interface Node {
  bx: number; // base position
  by: number;
  x: number; // rendered position
  y: number;
  r: number;
  phase: number;
  hue: string;
  ring: boolean;
}

interface Ripple {
  x: number;
  y: number;
  t0: number;
}

const COLORS = ['#93c5fd', '#60a5fa', '#3b82f6', '#2563eb', '#bfdbfe'];
const LINK_DIST = 140;

export default function TideBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let nodes: Node[] = [];
    const ripples: Ripple[] = [];
    const mouse = { x: -9999, y: -9999, active: false };
    let raf = 0;
    let running = true;

    const build = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Lattice spacing scales with screen size: fewer nodes on phones.
      const spacing = w < 700 ? 92 : 78;
      const cols = Math.ceil(w / spacing) + 2;
      const rows = Math.ceil(h / spacing) + 2;
      nodes = [];
      for (let j = -1; j < rows; j++) {
        for (let i = -1; i < cols; i++) {
          const offset = j % 2 ? spacing / 2 : 0; // hex-like stagger
          const bx = i * spacing + offset + (Math.random() - 0.5) * spacing * 0.7;
          const by = j * spacing + (Math.random() - 0.5) * spacing * 0.7;
          const big = Math.random() < 0.08;
          nodes.push({
            bx,
            by,
            x: bx,
            y: by,
            r: big ? 3.2 + Math.random() * 2.5 : 1.2 + Math.random() * 1.8,
            phase: Math.random() * Math.PI * 2,
            hue: COLORS[(Math.random() * COLORS.length) | 0],
            ring: big && Math.random() < 0.6,
          });
        }
      }
    };

    const step = (now: number) => {
      const t = now / 1000;
      ctx.clearRect(0, 0, w, h);

      // --- move nodes with the tide ---
      for (const n of nodes) {
        // Two long swells travelling diagonally + a slow vertical breath.
        const swell1 = Math.sin(n.bx * 0.006 + n.by * 0.002 - t * 0.55 + n.phase * 0.15);
        const swell2 = Math.sin(n.bx * 0.0025 - n.by * 0.005 + t * 0.35);
        const breath = Math.sin(t * 0.25 + n.bx * 0.001);
        let x = n.bx + swell1 * 22 + Math.cos(t * 0.4 + n.phase) * 6;
        let y = n.by + swell2 * 26 + breath * 14 + Math.sin(t * 0.6 + n.phase) * 5;

        // Cursor: soft push outward.
        if (mouse.active) {
          const dx = x - mouse.x;
          const dy = y - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 180 * 180) {
            const d = Math.sqrt(d2) || 1;
            const f = (1 - d / 180) ** 2 * 38;
            x += (dx / d) * f;
            y += (dy / d) * f;
          }
        }

        // Click ripples: a ring that pushes nodes as it sweeps past.
        for (const rp of ripples) {
          const age = t - rp.t0;
          const radius = age * 420;
          const dx = x - rp.x;
          const dy = y - rp.y;
          const d = Math.sqrt(dx * dx + dy * dy) || 1;
          const band = Math.exp(-((d - radius) ** 2) / (2 * 40 * 40));
          const fade = Math.max(0, 1 - age / 2.2);
          x += (dx / d) * band * fade * 30;
          y += (dy / d) * band * fade * 30;
        }

        n.x = x;
        n.y = y;
      }

      // Expire old ripples.
      for (let i = ripples.length - 1; i >= 0; i--) if (t - ripples[i].t0 > 2.2) ripples.splice(i, 1);

      // --- links (spatial hash keeps this O(n)) ---
      const cell = LINK_DIST;
      const grid = new Map<string, Node[]>();
      for (const n of nodes) {
        const key = `${Math.floor(n.x / cell)},${Math.floor(n.y / cell)}`;
        const list = grid.get(key);
        if (list) list.push(n);
        else grid.set(key, [n]);
      }
      ctx.lineWidth = 1;
      for (const n of nodes) {
        const cx = Math.floor(n.x / cell);
        const cy = Math.floor(n.y / cell);
        for (let gx = cx - 1; gx <= cx + 1; gx++) {
          for (let gy = cy - 1; gy <= cy + 1; gy++) {
            const list = grid.get(`${gx},${gy}`);
            if (!list) continue;
            for (const m of list) {
              if (m === n || m.bx < n.bx) continue; // draw each pair once
              const dx = n.x - m.x;
              const dy = n.y - m.y;
              const d = Math.sqrt(dx * dx + dy * dy);
              if (d > LINK_DIST) continue;
              const a = (1 - d / LINK_DIST) * 0.55;
              ctx.strokeStyle = `rgba(96, 165, 250, ${a.toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(m.x, m.y);
              ctx.stroke();
            }
          }
        }
      }

      // Lines from the cursor to the nodes around it.
      if (mouse.active) {
        for (const n of nodes) {
          const dx = n.x - mouse.x;
          const dy = n.y - mouse.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 200) {
            ctx.strokeStyle = `rgba(147, 197, 253, ${((1 - d / 200) * 0.6).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(mouse.x, mouse.y);
            ctx.lineTo(n.x, n.y);
            ctx.stroke();
          }
        }
      }

      // --- circles ---
      for (const n of nodes) {
        const pulse = 1 + Math.sin(t * 1.4 + n.phase) * 0.18;
        if (n.ring) {
          ctx.strokeStyle = n.hue;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r * 2.2 * pulse, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = n.hue;
        ctx.shadowColor = n.hue;
        ctx.shadowBlur = n.r > 3 ? 12 : 0;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * pulse, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // Visible ripple rings.
      for (const rp of ripples) {
        const age = t - rp.t0;
        ctx.strokeStyle = `rgba(147, 197, 253, ${Math.max(0, 0.5 - age / 4.4).toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, age * 420, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (running && !reduceMotion) raf = requestAnimationFrame(step);
    };

    const onResize = () => {
      build();
      if (reduceMotion) step(0);
    };
    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };
    const onLeave = () => (mouse.active = false);
    const onClick = (e: MouseEvent) => {
      // Do not ripple when the user is clicking a control.
      const target = e.target as HTMLElement;
      if (target.closest('a, button, input, select, textarea, label')) return;
      ripples.push({ x: e.clientX, y: e.clientY, t0: performance.now() / 1000 });
    };
    const onVisibility = () => {
      running = !document.hidden;
      cancelAnimationFrame(raf);
      if (running && !reduceMotion) raf = requestAnimationFrame(step);
    };

    build();
    if (reduceMotion) step(0);
    else raf = requestAnimationFrame(step);

    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('click', onClick);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('click', onClick);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <>
      <div className="tide-glow" aria-hidden="true" />
      <canvas ref={canvasRef} className="tide-canvas" aria-hidden="true" />
    </>
  );
}
