import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { profile, type Project, type ProjectCategory } from '../data/profile';
import { ArrowRight, ChartIcon, CloseIcon, CodeIcon, CpuIcon, ExternalIcon, EyeIcon, GameIcon, GitHubIcon, SearchIcon, StarIcon } from './Icons';

const catIcon: Record<ProjectCategory, JSX.Element> = {
  'Full-Stack': <CodeIcon />,
  'AI / ML': <EyeIcon />,
  Systems: <CpuIcon />,
  'Data & Algorithms': <ChartIcon />,
  Games: <GameIcon />,
};

export function ProjectCard({ p, onOpen }: { p: Project; onOpen: (p: Project) => void }) {
  return (
    <button
      className="card card-hover project-card"
      onClick={() => onOpen(p)}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
      }}
    >
      <div className="project-top">
        <span className="project-icon">{catIcon[p.category]}</span>
        <span className="project-cat">{p.category}</span>
      </div>
      <h3>{p.title}</h3>
      <p>{p.blurb}</p>
      <div className="chips">
        {p.stack.slice(0, 5).map((s) => (
          <span className="chip" key={s}>
            {s}
          </span>
        ))}
        {p.stack.length > 5 && <span className="chip">+{p.stack.length - 5}</span>}
      </div>
      <div className="project-foot">
        <span className="mono" style={{ color: 'var(--faint)' }}>
          {p.period}
        </span>
        <span>
          Details <ArrowRight size={14} className="arrow" style={{ verticalAlign: '-2px' }} />
        </span>
      </div>
    </button>
  );
}

export function ProjectModal({ p, onClose }: { p: Project | null; onClose: () => void }) {
  useEffect(() => {
    if (!p) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [p, onClose]);

  if (!p) return null;
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="card modal" role="dialog" aria-modal="true" aria-label={p.title} onMouseDown={(e) => e.stopPropagation()}>
        <button className="icon-btn modal-close" onClick={onClose} aria-label="Close">
          <CloseIcon />
        </button>
        <div className="eyebrow">
          {p.category} · {p.period}
        </div>
        <h2>{p.title}</h2>
        <p style={{ color: 'var(--muted)', fontSize: '1.05rem', margin: 0 }}>{p.blurb}</p>
        <ul>
          {p.points.map((pt) => (
            <li key={pt}>{pt}</li>
          ))}
        </ul>
        <div className="chips">
          {p.stack.map((s) => (
            <span className="chip" key={s}>
              {s}
            </span>
          ))}
        </div>
        <div className="modal-actions">
          {p.internal && (
            <Link className="btn btn-primary" to={p.internal} onClick={onClose}>
              Try it live <ArrowRight size={16} />
            </Link>
          )}
          {p.repo && (
            <a className={`btn ${p.internal ? '' : 'btn-primary'}`} href={p.repo} target="_blank" rel="noreferrer">
              <GitHubIcon size={16} /> View source
            </a>
          )}
          {p.live && (
            <a className="btn" href={p.live} target="_blank" rel="noreferrer">
              <ExternalIcon size={16} /> Live demo
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

/** Filter chips + search over a list of projects. */
export function useProjectFilter(list: Project[]) {
  const [cat, setCat] = useState<'All' | ProjectCategory>('All');
  const [q, setQ] = useState('');
  const cats = useMemo(() => ['All', ...Array.from(new Set(list.map((p) => p.category)))] as ('All' | ProjectCategory)[], [list]);
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return list.filter(
      (p) => (cat === 'All' || p.category === cat) && (!s || `${p.title} ${p.blurb} ${p.stack.join(' ')}`.toLowerCase().includes(s)),
    );
  }, [list, cat, q]);

  const controls = (
    <div className="filters">
      {cats.map((c) => (
        <button key={c} className={`filter ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>
          {c}
          <span className="count">{c === 'All' ? list.length : list.filter((p) => p.category === c).length}</span>
        </button>
      ))}
      <label className="search">
        <SearchIcon size={16} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or tech…" aria-label="Search projects" />
      </label>
    </div>
  );

  return { filtered, controls, reset: () => (setCat('All'), setQ('')) };
}

/* ---------------- Live GitHub activity ---------------- */

interface Repo {
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  pushed_at: string;
  fork: boolean;
}

const LANG_COLORS: Record<string, string> = {
  TypeScript: '#3b82f6',
  JavaScript: '#93c5fd',
  C: '#60a5fa',
  Python: '#67e8f9',
  Shell: '#1d4ed8',
  HTML: '#bfdbfe',
};

function timeAgo(iso: string) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  const units: [number, string][] = [
    [31536000, 'year'],
    [2592000, 'month'],
    [86400, 'day'],
    [3600, 'hour'],
  ];
  for (const [sec, name] of units) {
    const v = Math.floor(s / sec);
    if (v >= 1) return `${v} ${name}${v > 1 ? 's' : ''} ago`;
  }
  return 'just now';
}

/** Pulls the latest public repos from the GitHub API, cached for an hour in localStorage. */
export function GitHubActivity({ limit = 6 }: { limit?: number }) {
  const [repos, setRepos] = useState<Repo[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const KEY = 'gh-repos-v1';
    const cached = localStorage.getItem(KEY);
    if (cached) {
      const { at, data } = JSON.parse(cached);
      if (Date.now() - at < 3600_000) {
        setRepos(data);
        return;
      }
    }
    fetch(`https://api.github.com/users/${profile.githubUser}/repos?sort=pushed&per_page=30`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data: Repo[]) => {
        const clean = data.filter((r) => !r.fork);
        localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data: clean }));
        setRepos(clean);
      })
      .catch(() => setFailed(true));
  }, []);

  if (failed)
    return (
      <div className="card empty">
        Couldn’t reach GitHub right now.{' '}
        <a href={profile.github} target="_blank" rel="noreferrer">
          Browse the repositories directly →
        </a>
      </div>
    );

  if (!repos)
    return (
      <div className="activity">
        {Array.from({ length: limit }, (_, i) => (
          <div className="skeleton" key={i} />
        ))}
      </div>
    );

  return (
    <div className="activity">
      {repos.slice(0, limit).map((r) => (
        <a className="card card-hover repo" href={r.html_url} target="_blank" rel="noreferrer" key={r.name}>
          <span className="repo-name">{r.name}</span>
          <span className="repo-desc">{r.description || 'No description yet.'}</span>
          <span className="repo-meta">
            {r.language && (
              <span>
                <span className="lang-dot" style={{ background: LANG_COLORS[r.language] ?? 'var(--blue-400)' }} />
                {r.language}
              </span>
            )}
            <span>
              <StarIcon size={12} style={{ verticalAlign: '-1px' }} /> {r.stargazers_count}
            </span>
            <span>{timeAgo(r.pushed_at)}</span>
          </span>
        </a>
      ))}
    </div>
  );
}
