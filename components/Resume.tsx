import { Download, ExternalLink, FileText } from "lucide-react";

export const resumePath = "/Monish_Mukhari_Resume.pdf";

export default function Resume() {
  return (
    <section className="resume-document" aria-label="Resume document">
      <header className="resume-toolbar">
        <div className="resume-file">
          <span className="resume-icon">
            <FileText aria-hidden="true" />
          </span>
          <div>
            <h2>Monish Mukhari Resume</h2>
            <p>PDF document</p>
          </div>
        </div>
        <div className="resume-actions">
          <a
            className="resume-icon"
            href={resumePath}
            target="_blank"
            rel="noreferrer"
            aria-label="Open resume in a new tab"
            title="Open in new tab"
          >
            <ExternalLink aria-hidden="true" />
          </a>
          <a className="button primary" href={resumePath} download>
            <Download aria-hidden="true" />
            Download
          </a>
        </div>
      </header>
      <a
        className="resume-preview"
        href={resumePath}
        target="_blank"
        rel="noreferrer"
        aria-label="Open the full resume PDF"
      >
        {[1, 2].map((page) => (
          <img
            key={page}
            src={`/assets/resume-page-${page}.png`}
            width={1687}
            height={2184}
            loading={page === 1 ? "eager" : "lazy"}
            alt={`Monish Mukhari's resume, page ${page} of 2`}
          />
        ))}
      </a>
    </section>
  );
}
