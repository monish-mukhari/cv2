"use client";
import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { projects, type Project } from "@/lib/projects";
import "./projects.css";
import ViewAllButton from "./ViewAllButton";

const technologyIcons: Record<string, string> = {
  "NEXT.JS": "nextdotjs",
  REACT: "react",
  TYPESCRIPT: "typescript",
  KAFKA: "apachekafka",
  POSTGRESQL: "postgresql",
  DOCKER: "docker",
  TAURI: "tauri",
  SOLANA: "solana",
  CLOUDFLARE: "cloudflare",
  PRISMA: "prisma",
  TAILWIND: "tailwindcss",
};

export function ProjectTechnologies({ tags }: { tags: string[] }) {
  return (
    <div className="project-technologies">
      {tags.map((tag) => (
        <span
          className="project-technology"
          key={tag}
          tabIndex={0}
          aria-label={tag}
        >
          {technologyIcons[tag] ? (
            <img src={`/assets/tech/${technologyIcons[tag]}.svg`} alt="" />
          ) : (
            <span className="project-tech-label">{tag}</span>
          )}
          <span className="project-tech-tooltip" role="tooltip">
            {tag}
          </span>
        </span>
      ))}
    </div>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  const reduceMotion = useReducedMotion();
  const [focused, setFocused] = useState(false);
  return (
    <motion.article
      className="reference-project-card"
      initial={false}
      animate={focused ? "hover" : "rest"}
      whileHover="hover"
      onFocusCapture={(event) =>
        setFocused(event.target.matches(":focus-visible"))
      }
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false);
      }}
    >
      <div className="project-art">
        <div
          className="project-art-background"
          data-project={project.slug}
          aria-hidden="true"
        />
        <motion.div
          className="project-preview-window"
          variants={{
            rest: { height: "78%", y: 0, x: "-50%" },
            hover: {
              height: reduceMotion ? "78%" : "72%",
              y: reduceMotion ? 0 : 4,
              x: "-50%",
            },
          }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 260, damping: 20 }
          }
        >
          <img src={`/${project.image}`} alt={project.alt} loading="lazy" />
        </motion.div>
      </div>
      <div className="reference-project-content">
        <div className="reference-project-heading">
          <h3>
            <Link
              href={`/projects/${project.slug}/`}
              className="project-stretched-link"
            >
              {project.name}
            </Link>
          </h3>
          <span className="project-live">
            <i />
            {project.slug === "coauthor" ? "Windows" : "Live"}
          </span>
        </div>
        <p>{project.description}</p>
        <div className="reference-project-bottom">
          <ProjectTechnologies tags={project.tags} />
          <a
            className="project-external-link"
            href={project.links[0].href}
            target="_blank"
            rel="noreferrer"
          >
            View Project <ArrowUpRight />
          </a>
        </div>
        <a
          className="project-source-link"
          href={project.links[1].href}
          target="_blank"
          rel="noreferrer"
        >
          {project.slug === "coauthor" ? "Releases" : "Source code"}
        </a>
      </div>
    </motion.article>
  );
}

export default function Projects({ all = false }: { all?: boolean }) {
  return (
    <section id="projects" className="reference-projects">
      {!all && (
        <div className="section-title">
          <h2>Projects</h2>
        </div>
      )}
      <div className="reference-project-grid">
        {projects.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
      {!all && <ViewAllButton href="/projects/" />}
    </section>
  );
}
