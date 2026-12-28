import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { achievements, education, experience, profile, projects, skills, stats, type Project } from '../data/profile';
import { ArrowRight, CopyIcon, DownloadIcon, GitHubIcon, LinkedInIcon, MailIcon, TrophyIcon } from '../components/Icons';
import { GitHubActivity, ProjectCard, ProjectModal } from '../components/Projects';
import { CountUp, Reveal, SectionHead, useCopy, useTypewriter } from '../components/ui';

export default function Home() {
  const role = useTypewriter(profile.roles);
  const copy = useCopy();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState<Project | null>(null);

  // Arriving from another page with "scroll to section" intent.
  useEffect(() => {
    const target = (location.state as { scrollTo?: string } | null)?.scrollTo;
    if (target) {
      setTimeout(() => document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' }), 60);
      navigate('/', { replace: true, state: null });
    }
  }, [location.state, navigate]);

  const featured = projects.filter((p) => p.featured);

  return (
    <>
      {/* ---------------- Hero ---------------- */}
      <section className="hero" style={{ position: 'relative' }}>
        <div className="container hero-grid">
          <div>
            <Reveal>
              <div className="status-pill">
                <span className="status-dot" /> Open to full-stack &amp; software engineering roles
              </div>
            </Reveal>
            <Reveal delay={80}>
              <h1>
                Hi, I’m <span className="grad">{profile.shortName}</span>.
                <br />I build things
                <br />
                that <span className="grad">ship</span>.
              </h1>
            </Reveal>
            <Reveal delay={160}>
              <div className="hero-role">
                &gt; {role}
                <span className="caret" />
              </div>
              <p className="hero-tagline">{profile.tagline}</p>
            </Reveal>
            <Reveal delay={240}>
              <div className="hero-ctas">
                <Link to="/projects" className="btn btn-primary">
                  View projects <ArrowRight size={16} />
                </Link>
                <Link to="/lab" className="btn">
                  Open the Algorithms Lab
                </Link>
                <a className="btn" href={profile.resume} target="_blank" rel="noreferrer">
                  <DownloadIcon size={16} /> Résumé
                </a>
              </div>
              <div className="hero-socials">
                <a className="icon-btn" href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub">
                  <GitHubIcon />
                </a>
                <a className="icon-btn" href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                  <LinkedInIcon />
                </a>
                <a className="icon-btn" href={`mailto:${profile.email}`} aria-label="Email">
                  <MailIcon />
                </a>
                <button className="icon-btn" onClick={() => copy(profile.email, 'Email copied')} aria-label="Copy email" title="Copy email">
                  <CopyIcon />
                </button>
              </div>
            </Reveal>
          </div>

          <Reveal delay={300}>
            <div className="card hero-card">
              <div className="terminal-head">
                <span />
                <span />
                <span />
              </div>
              <pre className="terminal">
                <span className="c">// whoami</span>
                {'\n'}
                <span className="k">const</span> viraj = {'{'}
                {'\n'}  location: <span className="s">'{profile.location}'</span>,{'\n'}  stack: [<span className="s">'React'</span>, <span className="s">'Node'</span>,{' '}
                <span className="s">'FastAPI'</span>],{'\n'}  ml: [<span className="s">'PyTorch'</span>, <span className="s">'YOLOv8'</span>],{'\n'}  shipping: <span className="s">'Docker → Cloud Run'</span>,{'\n'}  lowLevel: <span className="s">'LD_PRELOAD, sockets'</span>,
                {'\n'}  robotics: <span className="s">'WRO 2015, Team Qatar'</span>,{'\n'}  status: <span className="s">'available'</span>,{'\n'}
                {'}'};
              </pre>
            </div>
          </Reveal>
        </div>
        <div className="scroll-cue" aria-hidden="true" />
      </section>

      {/* ---------------- Stats ---------------- */}
      <section className="container">
        <div className="stats">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 80}>
              <div className="card stat">
                <div className="stat-value grad">
                  <CountUp value={s.value} />
                </div>
                <div className="stat-label">{s.label}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------- About ---------------- */}
      <section className="section" id="about">
        <div className="container">
          <SectionHead eyebrow="About" title={<>Engineer across the <span className="grad">whole stack</span></>} />
          <div className="about-grid">
            <Reveal>
              <div className="about-text">
                {profile.about.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="card edu-list">
                {education.map((e) => (
                  <div className="edu-item" key={e.school}>
                    <h4>{e.school}</h4>
                    <span className="edu-period">{e.period}</span>
                    <p>{e.detail}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------------- Experience ---------------- */}
      <section className="section" id="experience" style={{ paddingTop: 0 }}>
        <div className="container">
          <SectionHead eyebrow="Experience" title="Where I’ve worked" />
          <div className="timeline">
            {experience.map((x, i) => (
              <Reveal key={x.company} delay={i * 100}>
                <article className="card card-hover tl-item">
                  <div className="tl-top">
                    <h3>
                      {x.role} ·{' '}
                      {x.url ? (
                        <a className="tl-company" href={x.url} target="_blank" rel="noreferrer">
                          {x.company}
                        </a>
                      ) : (
                        <span className="tl-company">{x.company}</span>
                      )}
                    </h3>
                    <span className="tl-meta">{x.period}</span>
                  </div>
                  <div className="tl-meta">{x.location}</div>
                  <ul>
                    {x.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                  <div className="chips">
                    {x.stack.map((s) => (
                      <span className="chip" key={s}>
                        {s}
                      </span>
                    ))}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Featured projects ---------------- */}
      <section className="section" id="projects" style={{ paddingTop: 0 }}>
        <div className="container">
          <SectionHead eyebrow="Selected work" title="Featured projects" sub="A few favourites. Click any card for details, or browse everything.">
            <Link to="/projects" className="btn">
              All {projects.length} projects <ArrowRight size={16} />
            </Link>
          </SectionHead>
          <div className="project-grid two">
            {featured.map((p, i) => (
              <Reveal key={p.slug} delay={i * 80}>
                <ProjectCard p={p} onOpen={setOpen} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Live GitHub ---------------- */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <SectionHead eyebrow="Live from GitHub" title="Recently pushed" sub="Pulled straight from the GitHub API, so this is always up to date.">
            <a className="btn" href={profile.github} target="_blank" rel="noreferrer">
              <GitHubIcon size={16} /> @{profile.githubUser}
            </a>
          </SectionHead>
          <Reveal>
            <GitHubActivity limit={8} />
          </Reveal>
        </div>
      </section>

      {/* ---------------- Achievements ---------------- */}
      <section className="section" id="achievements" style={{ paddingTop: 0 }}>
        <div className="container">
          <SectionHead eyebrow="Achievements" title={<>Olympiads, awards & <span className="grad">firsts</span></>} />
          <div className="ach-grid">
            {achievements.map((a, i) => (
              <Reveal key={a.title} delay={(i % 3) * 80}>
                <div className="card card-hover ach">
                  <span className="ach-icon">
                    <TrophyIcon size={18} />
                  </span>
                  <div>
                    <h4>{a.title}</h4>
                    <p>{a.detail}</p>
                    {a.year && <span className="ach-year">{a.year}</span>}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Skills ---------------- */}
      <section className="section" id="skills" style={{ paddingTop: 0 }}>
        <div className="container">
          <SectionHead eyebrow="Toolbox" title="Skills & technologies" />
          <div className="skills-grid">
            {skills.map((s, i) => (
              <Reveal key={s.group} delay={(i % 3) * 80}>
                <div className="card skill-card">
                  <h4>{s.group}</h4>
                  <div className="chips">
                    {s.items.map((it) => (
                      <span className="chip" key={it}>
                        {it}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Contact ---------------- */}
      <section className="section" id="contact" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal>
            <div className="card contact">
              <div className="eyebrow" style={{ justifyContent: 'center' }}>
                Contact
              </div>
              <h2>
                Let’s build something <span className="grad">together</span>.
              </h2>
              <p>I’m looking for full-stack and software engineering roles, and I’m open to AI/ML engineering. Whether it’s a job, a project or just a question, my inbox is open.</p>
              <div className="contact-actions">
                <a className="btn btn-primary" href={`mailto:${profile.email}`}>
                  <MailIcon size={16} /> Say hello
                </a>
                <button className="btn" onClick={() => copy(profile.email, 'Email copied')}>
                  <CopyIcon size={16} /> {profile.email}
                </button>
                <a className="btn" href={profile.linkedin} target="_blank" rel="noreferrer">
                  <LinkedInIcon size={16} /> LinkedIn
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <ProjectModal p={open} onClose={() => setOpen(null)} />
    </>
  );
}
