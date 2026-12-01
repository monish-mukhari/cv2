"use client";
import { useState, useEffect } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Sun,
  Moon,
  Mail,
  CalendarDays,
  FilePenLine,
  ChevronDown,
} from "lucide-react";
import data from "@/lib/portfolio.json";
import Socials from "./Socials";
import Writing, { useWriting, WritingRails } from "./Writing";
import Resume from "./Resume";
import Projects, { ProjectTechnologies } from "./Projects";
import type { Project } from "@/lib/projects";
import ViewAllButton from "./ViewAllButton";
import { usePortfolioTheme } from "./usePortfolioTheme";
import CommandMenu from "./CommandMenu";
import { Activity, Contributions } from "./GitHubSections";
function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="section-title">
      <h2>{children}</h2>
    </div>
  );
}
function Experience({ all = false }: { all?: boolean }) {
  const [opened, setOpened] = useState<Record<number, boolean>>({});
  return (
    <section id="experience">
      {!all && <SectionTitle>Experiences</SectionTitle>}
      {data.jobs.map((job, i) => {
        const [date, place] = job.meta.split("\n");
        return (
          <article
            className={"job " + (opened[i] ? "expanded" : "")}
            key={job.company}
          >
            <button
              className="job-trigger"
              aria-expanded={!!opened[i]}
              aria-controls={"job-" + i}
              onClick={() => setOpened({ ...opened, [i]: !opened[i] })}
            >
              <span className="company-icon">
                <img
                  src={"/assets/" + (i ? "digitrix.webp" : "acies.png")}
                  alt={i ? "Digitrix Agency logo" : "Acies logo"}
                />
              </span>
              <span className="job-heading">
                <strong>{i ? "Digitrix Agency" : "Acies LLP"}</strong>
                <span>{job.role}</span>
              </span>
              <span className="job-meta">
                <span>
                  {date
                    .replace("NOW", "Present")
                    .replace("JUL", "Jul")
                    .replace("AUG", "Aug")
                    .replace("NOV", "Nov")}
                  <ChevronDown />
                </span>
                <small>
                  {place
                    .replace("GOA, INDIA", "Goa, India")
                    .replace("MUMBAI, INDIA", "Mumbai, India")}
                </small>
              </span>
            </button>
            <div className="job-expansion" id={"job-" + i} inert={!opened[i]}>
              <div>
                <div className="job-body">
                  <div className="facts">
                    <div>
                      <b>{i ? "Frontend" : "Full-stack"}</b>
                      <span>Stack</span>
                    </div>
                    <div>
                      <b>{i ? "Product" : "Systems"}</b>
                      <span>Focus</span>
                    </div>
                    <div>
                      <b>{i ? "Mumbai" : "Goa"}</b>
                      <span>Location</span>
                    </div>
                    <div>
                      <b>{i ? "Intern" : "Engineer"}</b>
                      <span>Role</span>
                    </div>
                  </div>
                  <ul>
                    {job.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <div className="tags">
                    {job.tags.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </article>
        );
      })}
      {!all && <ViewAllButton href="/experience/" />}
    </section>
  );
}
function Skills() {
  const icons: Record<string, string> = {
    React: "react",
    "Next.js": "nextdotjs",
    Django: "django",
    FastAPI: "fastapi",
    "Node.js": "nodedotjs",
    PostgreSQL: "postgresql",
    MongoDB: "mongodb",
    Redis: "redis",
    AWS: "/assets/aws.svg",
    Tailwind: "tailwindcss",
    Docker: "docker",
    JavaScript: "javascript",
    TypeScript: "typescript",
    Python: "python",
    Git: "git",
    Cloudflare: "cloudflare",
    Prisma: "prisma",
    Kafka: "apachekafka",
  };
  return (
    <section id="stack">
      <SectionTitle>Skills &amp; Technologies</SectionTitle>
      <div className="tech-grid">
        {Object.entries(icons).map(([name, slug]) => (
          <span className="tech" key={name}>
            <img
              src={slug.startsWith("/") ? slug : `/assets/tech/${slug}.svg`}
              alt=""
            />
            {name}
          </span>
        ))}
      </div>
      <details className="full-stack">
        <summary>View full stack</summary>
        {data.skills.map((s) => (
          <p key={s.title}>
            <strong>{s.title}</strong> {s.text}
          </p>
        ))}
      </details>
    </section>
  );
}
function Contact() {
  const [status, setStatus] = useState("");
  const [introRequest, setIntroRequest] = useState(false);
  useEffect(() => {
    setIntroRequest(
      new URLSearchParams(window.location.search).get("intent") === "intro",
    );
  }, []);
  return (
    <>
      <form
        className="contact-form"
        onSubmit={(e) => {
          e.preventDefault();
          const d = new FormData(e.currentTarget);
          location.href =
            "mailto:monishmukhari@gmail.com?subject=" +
            encodeURIComponent(
              (introRequest
                ? "Intro call request from "
                : "Portfolio enquiry from ") + d.get("name"),
            ) +
            "&body=" +
            encodeURIComponent(
              d.get("message") + "\n\n" + d.get("name") + "\n" + d.get("email"),
            );
          setStatus("Draft prepared. Send it from your email app.");
        }}
      >
        <label>
          FULL NAME
          <input
            name="name"
            placeholder="Your name"
            autoComplete="name"
            required
            maxLength={120}
          />
        </label>
        <label>
          EMAIL ADDRESS
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            required
          />
        </label>
        <label>
          MESSAGE
          <textarea
            name="message"
            placeholder={
              introRequest
                ? "Tell me what you'd like to discuss and when you're free."
                : "Tell me about the role, project, or collaboration."
            }
            required
            minLength={10}
            maxLength={5000}
          />
        </label>
        <div className="form-action">
          <button className="view-all" type="submit">
            <FilePenLine aria-hidden="true" />
            {introRequest ? "Prepare call request" : "Prepare Message"}
          </button>
          <p role="status">
            {status || "Opens your email app with your message ready to send."}
          </p>
        </div>
      </form>
      <div className="contact-socials">
        <p>
          Find me on my <strong>socials</strong>
        </p>
        <Socials />
      </div>
    </>
  );
}
function Profile() {
  return (
    <section id="profile">
      <SectionTitle>Education &amp; Certifications</SectionTitle>
      <div className="profile-content">
        <h3>B.E. in Information Technology · CGPA 9.72</h3>
        <p>Rajiv Gandhi Institute of Technology, Mumbai · 2021–2025</p>
        <h3>Higher Secondary Schooling</h3>
        <p>St. Peter College of Science, Vasai · 2019–2021</p>
        <details>
          <summary>Certifications</summary>
          {[
            "AWS Cloud Technical Essentials",
            "Foundations of Cybersecurity",
            "Postman API Fundamentals — Student Expert",
            "Play It Safe: Manage Security Risks",
            "The Complete 2024 Web Development Bootcamp",
          ].map((t) => (
            <p key={t}>{t}</p>
          ))}
        </details>
      </div>
    </section>
  );
}
export default function Portfolio({
  route = "",
  project,
}: {
  route?: string;
  project?: Project;
}) {
  const { dark, setTheme } = usePortfolioTheme();
  const stories = useWriting(!route);
  const [menu, setMenu] = useState(false);
  const [clock, setClock] = useState("");
  useEffect(() => {
    const tick = () =>
      setClock(
        new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
          .format(new Date())
          .replaceAll(":", "."),
      );
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMenu((m) => !m);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
  const names: Record<string, [string, string]> = {
    experience: ["All Experiences", "Engineering, platforms, and product work"],
    projects: ["All Projects", "Full Project Archive"],
    "pull-requests": ["Pull Requests", "Open Source Contributions"],
    resume: ["Resume", "Monish Mukhari"],
    contact: ["Contact", "Goa-based, open for meaningful work."],
  };
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {!route && <WritingRails stories={stories} />}
      <div className={"page " + (route ? "archive" : "")}>
        <div className="banner">
          {!route && (
            <>
              <img
                src="/assets/coastal-meadow.webp"
                alt="Illustrated blue wildflower meadow overlooking the sea"
              />
              <div className="petals" aria-hidden="true">
                {Array.from({ length: 12 }, (_, i) => (
                  <i key={i} style={{ "--n": i } as React.CSSProperties} />
                ))}
              </div>
            </>
          )}
          <time>{clock}</time>
        </div>
        <header className="identity">
          {route ? (
            <a
              className="back-button"
              href={project ? "/projects/" : "/"}
              aria-label={project ? "Back to projects" : "Back to home"}
            >
              <ArrowLeft />
            </a>
          ) : (
            <div className="avatar">
              <img src="/assets/github-avatar.jpg" alt="Monish Mukhari" />
            </div>
          )}
          <div className="name">
            <h1>
              {project?.name ?? (route ? names[route]?.[0] : "Monish Mukhari")}
            </h1>
            <p>
              {project
                ? project.title.split(" \u2014 ")[1]
                : route
                  ? names[route]?.[1]
                  : "Goa, India"}
            </p>
          </div>
          <div className="tools">
            <button
              className="key-button"
              aria-label="Open navigation menu"
              onClick={() => setMenu(true)}
            >
              ⌘ K
            </button>
            <button
              className="theme-button"
              aria-pressed={dark}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              onClick={() => setTheme(dark ? "light" : "dark")}
            >
              <Sun className="theme-sun" aria-hidden="true" />
              <Moon className="theme-moon" aria-hidden="true" />
            </button>
          </div>
        </header>
        <main id="main">
          {!route ? (
            <>
              <div className="intro">
                <p>
                  I am a <strong>Software Engineer</strong> building secure,
                  reliable software for complex workflows, from multi-tenant
                  enterprise platforms to event-driven automation products.
                </p>
                <p>
                  Currently at <strong>Acies</strong> in Goa, working across
                  React, Django, FastAPI, PostgreSQL and CouchDB. I care about
                  clean architecture, thoughtful interfaces and security that
                  holds up in production. My interests span{" "}
                  <strong>
                    backend systems, full-stack products, and developer tooling.
                  </strong>
                </p>
                <div className="actions">
                  <a className="button primary" href="/contact/?intent=intro">
                    <CalendarDays aria-hidden="true" />
                    Book an intro call
                  </a>
                  <a className="button" href="/contact/">
                    <Mail aria-hidden="true" />
                    Send an email
                  </a>
                </div>
                <p className="social-label">
                  Here are my <strong>socials</strong>
                </p>
                <Socials />
              </div>
              <Experience />
              <Projects />
              <Activity />
              <Contributions />
              <Skills />
              <Profile />
              <Writing stories={stories} />
              <blockquote>
                <p>
                  “Do so much work that it would be unreasonable
                  <br />
                  for you to not be successful.”
                </p>
                <cite>Alex Hormozi</cite>
              </blockquote>
              <footer className="page-footer">
                © {new Date().getFullYear()} Monish Mukhari
              </footer>
            </>
          ) : route === "experience" ? (
            <Experience all />
          ) : project ? (
            <section className="project-detail">
              <img
                className="project-detail-image"
                src={`/${project.image}`}
                alt={project.alt}
              />
              <h2>About the project</h2>
              <p>{project.description}</p>
              <ProjectTechnologies tags={project.tags} />
              <div className="project-detail-actions">
                {project.links.map((link) => (
                  <a
                    key={link.href}
                    className="button"
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {link.text.replace(/\u2197/g, "").trim()} <ArrowUpRight />
                  </a>
                ))}
              </div>
            </section>
          ) : route === "projects" ? (
            <Projects all />
          ) : route === "pull-requests" ? (
            <Contributions all />
          ) : route === "resume" ? (
            <Resume />
          ) : (
            <Contact />
          )}
        </main>
      </div>
      <CommandMenu
        open={menu}
        onClose={() => setMenu(false)}
        setTheme={setTheme}
        route={route}
      />
    </>
  );
}
