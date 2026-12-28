import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { projects, type Project } from '../data/profile';
import { ProjectCard, ProjectModal, useProjectFilter } from '../components/Projects';
import { Reveal } from '../components/ui';

export default function ProjectsPage() {
  const { filtered, controls, reset } = useProjectFilter(projects);
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState<Project | null>(null);

  // Deep link: /projects?open=toralizer opens that project (used by the ⌘K menu).
  useEffect(() => {
    const slug = params.get('open');
    if (slug) setOpen(projects.find((p) => p.slug === slug) ?? null);
  }, [params]);

  const close = () => {
    setOpen(null);
    if (params.get('open')) setParams({}, { replace: true });
  };

  return (
    <div className="container" style={{ paddingBottom: 96 }}>
      <header className="page-head">
        <Reveal>
          <div className="eyebrow">Projects</div>
          <h1>
            Things I’ve <span className="grad">built</span>
          </h1>
          <p>From secure full-stack web apps to computer vision and socket-level C. Filter by area, search by technology, and open any card for the details.</p>
        </Reveal>
      </header>
      <Reveal>
        <div style={{ marginBottom: 28 }}>{controls}</div>
      </Reveal>
      {filtered.length ? (
        <div className="project-grid">
          {filtered.map((p) => (
            <ProjectCard key={p.slug} p={p} onOpen={setOpen} />
          ))}
        </div>
      ) : (
        <div className="card empty">
          No projects match that search.{' '}
          <button className="btn btn-sm" onClick={reset} style={{ marginLeft: 8 }}>
            Clear filters
          </button>
        </div>
      )}
      <ProjectModal p={open} onClose={close} />
    </div>
  );
}
