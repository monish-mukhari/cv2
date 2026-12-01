"use client";
import { Github, Linkedin } from "./BrandIcons";
import { useState, useEffect, useLayoutEffect, useRef, useId } from "react";
import { createPortal } from "react-dom";
import { Mail, FileText, MapPin, ExternalLink } from "lucide-react";
const socials = [
  {
    name: "GitHub",
    url: "https://github.com/monish-mukhari",
    icon: Github,
    handle: "monish-mukhari",
    description:
      "Software engineer building backend systems, full-stack products and developer tools.",
    detail: "Explore projects and open-source contributions.",
  },
  {
    name: "LinkedIn",
    url: "https://linkedin.com/in/monish-mukhari",
    icon: Linkedin,
    handle: "Software Engineer at Acies",
    description:
      "Building multi-tenant platforms, APIs and secure enterprise software.",
    detail: "Connect with me on LinkedIn.",
  },
  {
    name: "Email",
    url: "mailto:monishmukhari@gmail.com",
    icon: Mail,
    handle: "monishmukhari@gmail.com",
    description:
      "Open to software engineering opportunities and conversations about building useful products.",
    detail: "Send me an email.",
  },
];
function SocialCard({ social }: { social: (typeof socials)[number] }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ left: number; top: number }>();
  const anchor = useRef<HTMLAnchorElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const id = useId();
  function show() {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(true), 180);
  }
  function hide() {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), 220);
  }
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  useLayoutEffect(() => {
    if (!open) return;
    function place() {
      const r = anchor.current?.getBoundingClientRect();
      if (!r) return;
      const h = card.current?.offsetHeight || 230;
      const w = card.current?.offsetWidth || 250;
      const gap = 8;
      const above = r.top - h - gap;
      const below = r.bottom + gap;
      setPos({
        left: Math.max(
          12,
          Math.min(innerWidth - w - 12, r.left + (r.width - w) / 2),
        ),
        top: Math.max(
          12,
          Math.min(innerHeight - h - 12, above >= 12 ? above : below),
        ),
      });
    }
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (timer.current) clearTimeout(timer.current);
        setOpen(false);
      }
    };
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("keydown", escape);
    };
  }, [open]);
  const Icon = social.icon;
  return (
    <>
      <a
        className="button social-button"
        ref={anchor}
        href={social.url}
        target={social.url.startsWith("mailto:") ? undefined : "_blank"}
        rel="noreferrer"
        onPointerEnter={(event) => {
          if (event.pointerType !== "touch") show();
        }}
        onPointerLeave={hide}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) show();
        }}
        onBlur={hide}
        aria-describedby={open ? id : undefined}
      >
        <Icon />
        {social.name}
      </a>
      {open &&
        createPortal(
          <div
            id={id}
            role="tooltip"
            ref={card}
            className="hover-card"
            style={pos ?? { visibility: "hidden" }}
            onPointerEnter={() => {
              if (timer.current) clearTimeout(timer.current);
            }}
            onPointerLeave={hide}
          >
            <div className="hover-identity">
              <img src="/assets/github-avatar.jpg" alt="" />
              <div>
                <strong>
                  {social.name === "Email" ? "Let's talk" : "Monish Mukhari"}
                </strong>
                <span>{social.handle}</span>
              </div>
            </div>
            <p>{social.description}</p>
            <div className="hover-location">
              <MapPin />
              Goa, India (UTC +05:30)
            </div>
            <div className="hover-footer">
              {social.detail}
              <ExternalLink />
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
export default function Socials() {
  return (
    <div className="socials">
      {socials.map((s) => (
        <SocialCard key={s.name} social={s} />
      ))}
      <a href="/resume/" className="button social-button">
        <FileText aria-hidden="true" />
        Resume
      </a>
    </div>
  );
}
