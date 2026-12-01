"use client";
import { Github } from "./BrandIcons";

import { useState, useEffect, useRef } from "react";
import {
  BriefcaseBusiness,
  Code,
  FileText,
  BookOpen,
  Link,
  Sun,
  Moon,
  Monitor,
  Search,
  X,
  PanelsTopLeft,
  ArrowUp,
  ArrowDown,
  CornerDownLeft,
} from "lucide-react";
import type { Theme } from "./usePortfolioTheme";
const sections = [
  ["Experience", "experience", "E", BriefcaseBusiness],
  ["Projects", "projects", "P", Code],
  ["Blogs", "writing", "B", FileText],
  ["Open Source", "opensource", "O", Github],
  ["Skills", "stack", "S", BookOpen],
] as const;
export default function CommandMenu({
  open,
  onClose,
  setTheme,
  route,
}: {
  open: boolean;
  onClose: () => void;
  setTheme: (t: Theme) => void;
  route: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const [notice, setNotice] = useState("");
  const actions = [
    ...sections.map(([label, id, key, icon]) => ({
      label,
      key,
      icon,
      group: "Sections",
      run: () => {
        if (route) location.href = "/#" + id;
        else
          document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      },
    })),
    {
      label: "Copy Link",
      key: "C",
      icon: Link,
      group: "General",
      run: async () => {
        try {
          await navigator.clipboard.writeText(location.href);
          setNotice("Link copied");
        } catch {
          setNotice("Could not copy link");
        }
      },
    },
    ...(["light", "dark", "system"] as Theme[]).map((t, i) => ({
      label: ["Light Mode", "Dark Mode", "System"][i],
      key: ["T", "D", "Y"][i],
      icon: [Sun, Moon, Monitor][i],
      group: "Theme",
      run: () => setTheme(t),
    })),
  ];
  const filtered = actions.filter((a) =>
    a.label.toLowerCase().includes(query.toLowerCase()),
  );
  useEffect(() => {
    if (open) {
      dialog.current?.querySelector(".command-results")?.scrollTo(0, 0);
      setQuery("");
      setIndex(0);
      dialog.current?.showModal();
      input.current?.focus();
      document.body.style.overflow = "hidden";
    } else dialog.current?.close();
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (
        e.shiftKey &&
        !e.ctrlKey &&
        !e.metaKey &&
        !(e.target as HTMLElement).closest("input,textarea")
      ) {
        const a = actions.find((a) => a.key === e.key.toUpperCase());
        if (a) {
          e.preventDefault();
          onClose();
          a.run();
        }
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  });
  useEffect(() => {
    dialog.current
      ?.querySelector("[data-selected=true]")
      ?.scrollIntoView({ block: "nearest" });
  }, [index]);
  return (
    <>
      <dialog
        className="command-dialog"
        ref={dialog}
        onCancel={onClose}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            const r = e.currentTarget.getBoundingClientRect();
            if (
              e.clientX < r.left ||
              e.clientX > r.right ||
              e.clientY < r.top ||
              e.clientY > r.bottom
            )
              onClose();
          }
        }}
        aria-labelledby="menu-title"
      >
        <header>
          <span className="menu-mark">
            <PanelsTopLeft />
          </span>
          <div>
            <h2 id="menu-title">Navigation Menu</h2>
            <p>Quickly jump to sections or actions</p>
          </div>
          <button aria-label="Close navigation menu" onClick={onClose}>
            <X />
          </button>
        </header>
        <div className="command-search">
          <Search />
          <input
            ref={input}
            placeholder="Search for actions..."
            aria-label="Search commands"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
            }}
            onKeyDown={(e) => {
              if (["ArrowDown", "ArrowUp"].includes(e.key)) {
                e.preventDefault();
                setIndex(
                  (i) =>
                    (i + (e.key === "ArrowDown" ? 1 : -1) + filtered.length) %
                    Math.max(1, filtered.length),
                );
              }
              if (e.key === "Enter" && filtered[index]) {
                e.preventDefault();
                onClose();
                filtered[index].run();
              }
            }}
          />
        </div>
        <div className="command-results">
          {filtered.map((a, i) => (
            <div key={a.label}>
              {(i === 0 || filtered[i - 1].group !== a.group) && (
                <p className="command-group">{a.group}</p>
              )}
              <button
                data-selected={i === index}
                onMouseMove={() => setIndex(i)}
                onClick={() => {
                  onClose();
                  a.run();
                }}
              >
                <a.icon />
                <span>{a.label}</span>
                <kbd>shift + {a.key}</kbd>
              </button>
            </div>
          ))}
          {!filtered.length && <p className="empty">No results found.</p>}
        </div>
        <footer>
          <span>
            <ArrowUp />
            <ArrowDown /> to navigate
          </span>
          <span>
            <CornerDownLeft /> to select
          </span>
          <span>esc to close</span>
        </footer>
      </dialog>
      {notice && (
        <div role="status" className="toast" onClick={() => setNotice("")}>
          {notice}
        </div>
      )}
    </>
  );
}
