import { Link } from 'react-router-dom';
import { profile } from '../data/profile';
import { DownloadIcon, ExternalIcon } from '../components/Icons';
import { Reveal } from '../components/ui';

export default function ResumePage() {
  return (
    <div className="container" style={{ paddingBottom: 96 }}>
      <header className="page-head section-head" style={{ marginBottom: 0 }}>
        <Reveal>
          <div className="eyebrow">Résumé</div>
          <h1>
            The <span className="grad">one-page</span> version
          </h1>
          <p>
            Prefer reading it here? Everything is also on the <Link to="/">home page</Link>.
          </p>
        </Reveal>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <a className="btn btn-primary" href={profile.resume} download>
            <DownloadIcon size={16} /> Download PDF
          </a>
          <a className="btn" href={profile.resume} target="_blank" rel="noreferrer">
            <ExternalIcon size={16} /> Open in new tab
          </a>
        </div>
      </header>
      <Reveal>
        <div className="card" style={{ padding: 12 }}>
          <iframe className="resume-frame" src={`${profile.resume}#view=FitH`} title="Résumé PDF" />
        </div>
      </Reveal>
    </div>
  );
}
