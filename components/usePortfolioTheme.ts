"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { DARK_MODE_QUERY, THEME_STORAGE_KEY } from "@/lib/portfolio-theme";

export type Theme = "light" | "dark" | "system";

export function usePortfolioTheme() {
  const [mode, setMode] = useState<Theme>("light");
  const [dark, setDark] = useState(false);
  const currentTransition = useRef<ViewTransition | null>(null);

  const apply = useCallback((theme: Theme) => {
    const resolved =
      theme === "system"
        ? window.matchMedia(DARK_MODE_QUERY).matches
        : theme === "dark";
    document.documentElement.dataset.theme = resolved ? "dark" : "light";
    setDark(resolved);
  }, []);

  useEffect(() => {
    let initial: Theme = "light";
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === "light" || stored === "dark" || stored === "system")
        initial = stored;
    } catch {}
    setMode(initial);
    apply(initial);
  }, [apply]);

  useEffect(() => {
    if (mode !== "system") return;
    const preference = window.matchMedia(DARK_MODE_QUERY);
    const update = () => apply("system");
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, [apply, mode]);

  const setTheme = useCallback(
    (theme: Theme) => {
      if (theme === mode) return;
      const update = () => {
        setMode(theme);
        apply(theme);
        try {
          localStorage.setItem(THEME_STORAGE_KEY, theme);
        } catch {}
      };
      if (
        !document.startViewTransition ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        update();
        return;
      }
      currentTransition.current?.skipTransition();
      const root = document.documentElement;
      root.classList.add("theme-transition");
      const transition = document.startViewTransition(() => flushSync(update));
      currentTransition.current = transition;
      void transition.ready.catch(() => {});
      const finish = () => {
        if (currentTransition.current !== transition) return;
        currentTransition.current = null;
        root.classList.remove("theme-transition");
      };
      void transition.finished.then(finish, finish);
    },
    [apply, mode],
  );

  return { dark, setTheme };
}
