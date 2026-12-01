export const THEME_STORAGE_KEY = "theme";
export const DARK_MODE_QUERY = "(prefers-color-scheme: dark)";

// Keep this inline in the initial document so the palette is set before paint.
export const themeBootstrap = `(() => {
  try {
    const theme = localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});
    const dark = theme === "dark" || (theme === "system" && matchMedia(${JSON.stringify(DARK_MODE_QUERY)}).matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  } catch {}
})();`;
