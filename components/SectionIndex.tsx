"use client";

import { useEffect, useRef, useState } from "react";

const sections = [
  ["experience", "Experience"],
  ["projects", "Projects"],
  ["opensource", "Open Source"],
  ["stack", "Skills"],
  ["writing", "Blog"],
] as const;

export default function SectionIndex() {
  const [current, setCurrent] = useState<string | null>(null);
  const anchor = useRef<string | null>(null);

  useEffect(() => {
    const targets = sections.flatMap(([id]) => {
      const element = document.getElementById(id);
      return element ? [{ id, element }] : [];
    });
    let frame = 0;
    function update() {
      frame = 0;
      // The reading line stays below the anchor offset even on a short display.
      const readingLine = Math.max(205, window.innerHeight * 0.25);
      let next: string | null = null;
      for (const { id, element } of targets) {
        if (element.getBoundingClientRect().top > readingLine) break;
        next = id;
      }
      setCurrent(next);
    }
    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }
    function followHash() {
      const id = window.location.hash.slice(1);
      anchor.current = targets.some((target) => target.id === id) ? id : null;
      schedule();
    }
    function releaseAnchor() {
      anchor.current = null;
    }
    function releaseOnKeyboard(event: KeyboardEvent) {
      if (
        [
          "ArrowDown",
          "ArrowUp",
          "PageDown",
          "PageUp",
          "Home",
          "End",
          " ",
        ].includes(event.key)
      )
        releaseAnchor();
    }
    // Async content above a destination can shift it after the browser has scrolled.
    const observer = new ResizeObserver(() => {
      targets
        .find(({ id }) => id === anchor.current)
        ?.element.scrollIntoView({ behavior: "instant" });
      schedule();
    });
    const main = document.getElementById("main");
    if (main) observer.observe(main);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", followHash);
    window.addEventListener("wheel", releaseAnchor, { passive: true });
    window.addEventListener("touchstart", releaseAnchor, { passive: true });
    window.addEventListener("pointerdown", releaseAnchor, { passive: true });
    window.addEventListener("keydown", releaseOnKeyboard);
    followHash();
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", followHash);
      window.removeEventListener("wheel", releaseAnchor);
      window.removeEventListener("touchstart", releaseAnchor);
      window.removeEventListener("pointerdown", releaseAnchor);
      window.removeEventListener("keydown", releaseOnKeyboard);
    };
  }, []);

  return (
    <nav className="index" aria-label="Section index">
      <p className="rail-label">Index</p>
      {sections.map(([id, label]) => (
        <a
          key={id}
          href={`#${id}`}
          onClick={(event) => {
            if (
              event.button !== 0 ||
              event.altKey ||
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey
            )
              return;
            const section = document.getElementById(id);
            if (!section) return;
            event.preventDefault();
            anchor.current = id;
            if (window.location.hash !== `#${id}`)
              window.history.pushState(null, "", `#${id}`);
            section.scrollIntoView({ behavior: "auto" });
          }}
          aria-current={current === id ? "location" : undefined}
        >
          <span className="index-marker" aria-hidden="true" />
          {label}
        </a>
      ))}
    </nav>
  );
}
