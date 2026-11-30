import { useEffect, useState, useSyncExternalStore } from "react";

const query = "(prefers-color-scheme: dark)";
const subscribe = (notify) => {
  const media = window.matchMedia(query);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
};
const getSystemDark = () => window.matchMedia(query).matches;

export function useTheme() {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem("theme");
      return saved === "dark" || saved === "light" ? saved : "system";
    } catch {
      return "system";
    }
  });
  const systemDark = useSyncExternalStore(subscribe, getSystemDark, () => false);
  const resolvedTheme = theme === "system" ? (systemDark ? "dark" : "light") : theme;
  useEffect(() => {
    document.documentElement.classList.toggle("light-mode", resolvedTheme === "light");
    document.documentElement.style.colorScheme = resolvedTheme;
    try {
      if (theme !== "system") localStorage.setItem("theme", theme);
    } catch {
      /* Theme remains usable without storage. */
    }
  }, [theme, resolvedTheme]);
  const toggleTheme = () => setTheme(resolvedTheme === "dark" ? "light" : "dark");
  return { theme, resolvedTheme, toggleTheme };
}
