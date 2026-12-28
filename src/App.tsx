import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import TideBackground from './components/TideBackground';
import Nav from './components/Nav';
import Footer from './components/Footer';
import CommandPalette from './components/CommandPalette';
import { ToastProvider } from './components/ui';
import Home from './pages/Home';
import ProjectsPage from './pages/ProjectsPage';
import ResumePage from './pages/ResumePage';

// The lab is the heaviest page, so it loads only when visited.
const LabPage = lazy(() => import('./lab/LabPage'));

const TITLES: Record<string, string> = {
  '/': 'Viraj Binod Kumar — Software Engineer',
  '/projects': 'Projects · Viraj Binod Kumar',
  '/lab': 'Algorithms Lab · Viraj Binod Kumar',
  '/resume': 'Résumé · Viraj Binod Kumar',
};

function NotFound() {
  return (
    <div className="container page-head" style={{ textAlign: 'center', minHeight: '60vh' }}>
      <div className="eyebrow" style={{ justifyContent: 'center' }}>
        404
      </div>
      <h1>Lost at sea</h1>
      <p style={{ margin: '14px auto 28px' }}>This page drifted away with the tide.</p>
      <Link to="/" className="btn btn-primary">
        Back home
      </Link>
    </div>
  );
}

export default function App() {
  const [palette, setPalette] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = TITLES[pathname] ?? TITLES['/'];
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPalette((v) => !v);
      } else if (e.key === '/' && !(e.target as HTMLElement).closest('input, textarea, select')) {
        e.preventDefault();
        setPalette(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <ToastProvider>
      <TideBackground />
      <div className="app">
        <a
          href="#/"
          className="sr-only"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById('main')?.focus();
          }}
        >
          Skip to content
        </a>
        <Nav onOpenPalette={() => setPalette(true)} />
        <main id="main" tabIndex={-1} style={{ outline: 'none' }}>
          <Suspense fallback={<div className="container page-head">Loading…</div>}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/lab" element={<LabPage />} />
              <Route path="/resume" element={<ResumePage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
      <CommandPalette open={palette} onClose={() => setPalette(false)} />
    </ToastProvider>
  );
}
