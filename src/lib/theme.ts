import { useSyncExternalStore } from "react";

export type Theme = "dark" | "light";
const KEY = "samas-theme";
const listeners = new Set<() => void>();

function read(): Theme {
  return document.documentElement.classList.contains("theme-light") ? "light" : "dark";
}

export function setTheme(t: Theme) {
  const root = document.documentElement;
  root.classList.toggle("theme-light", t === "light");
  root.classList.toggle("dark", t === "dark");
  try {
    localStorage.setItem(KEY, t);
  } catch {
    /* private mode or blocked storage: the switch still works for this visit */
  }
  listeners.forEach((l) => l());
}

export function useTheme(): [Theme, (t: Theme) => void] {
  const theme = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => "dark" as Theme
  );
  return [theme, setTheme];
}
