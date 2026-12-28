import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { profile, projects } from '../data/profile';
import { CodeIcon, CopyIcon, DownloadIcon, FileIcon, GitHubIcon, LinkedInIcon, ArrowRight, CpuIcon } from './Icons';
import { NAV_ITEMS, useGoTo } from './Nav';
import { useCopy } from './ui';

interface Cmd {
  id: string;
  label: string;
  group: string;
  icon: ReactNode;
  run: () => void;
}

/** ⌘K / Ctrl+K menu: jump to any page, section, project or algorithm, or copy the email. */
export default function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const goTo = useGoTo();
  const navigate = useNavigate();
  const copy = useCopy();

  const commands: Cmd[] = useMemo(
    () => [
      ...NAV_ITEMS.map((n) => ({ id: `nav-${n.label}`, label: n.label, group: 'Navigate', icon: <ArrowRight size={16} />, run: () => goTo(n) })),
      ...projects.map((p) => ({
        id: `p-${p.slug}`,
        label: p.title,
        group: 'Project',
        icon: <CodeIcon size={16} />,
        run: () => navigate(`/projects?open=${p.slug}`),
      })),
      ...['Sorting', 'Stack & Queue', 'Dynamic Programming', 'Graphs'].map((tab) => ({
        id: `lab-${tab}`,
        label: `Lab: ${tab}`,
        group: 'Algorithms',
        icon: <CpuIcon size={16} />,
        run: () => navigate(`/lab?tab=${encodeURIComponent(tab)}`),
      })),
      { id: 'copy', label: 'Copy email address', group: 'Action', icon: <CopyIcon size={16} />, run: () => copy(profile.email, 'Email copied') },
      { id: 'cv', label: 'Download résumé (PDF)', group: 'Action', icon: <DownloadIcon size={16} />, run: () => window.open(profile.resume, '_blank') },
      { id: 'gh', label: 'Open GitHub', group: 'Link', icon: <GitHubIcon size={16} />, run: () => window.open(profile.github, '_blank') },
      { id: 'li', label: 'Open LinkedIn', group: 'Link', icon: <LinkedInIcon size={16} />, run: () => window.open(profile.linkedin, '_blank') },
      { id: 'mail', label: 'Send an email', group: 'Link', icon: <FileIcon size={16} />, run: () => (window.location.href = `mailto:${profile.email}`) },
    ],
    [goTo, navigate, copy],
  );

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return commands;
    return commands.filter((c) => `${c.label} ${c.group}`.toLowerCase().includes(s));
  }, [q, commands]);

  useEffect(() => {
    if (open) {
      setQ('');
      setSel(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  useEffect(() => setSel(0), [q]);

  if (!open) return null;

  const run = (c?: Cmd) => {
    if (!c) return;
    onClose();
    c.run();
  };

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="card palette" role="dialog" aria-label="Command menu" onMouseDown={(e) => e.stopPropagation()}>
        <input
          ref={inputRef}
          autoFocus
          value={q}
          placeholder="Search pages, projects, algorithms…"
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setSel((v) => Math.min(v + 1, filtered.length - 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setSel((v) => Math.max(v - 1, 0));
            } else if (e.key === 'Enter') run(filtered[sel]);
            else if (e.key === 'Escape') onClose();
          }}
        />
        <ul>
          {filtered.length === 0 && <li>No results for “{q}”</li>}
          {filtered.map((c, i) => (
            <li key={c.id} className={i === sel ? 'sel' : ''} onMouseEnter={() => setSel(i)} onClick={() => run(c)}>
              {c.icon}
              {c.label}
              <span className="group">{c.group}</span>
            </li>
          ))}
        </ul>
        <div className="palette-foot">
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> move
          </span>
          <span>
            <kbd>↵</kbd> open
          </span>
          <span>
            <kbd>esc</kbd> close
          </span>
        </div>
      </div>
    </div>
  );
}
