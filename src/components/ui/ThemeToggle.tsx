"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "im-theme";

export function ThemeToggle() {
  const [mode, setMode] = useState<"light" | "dark">("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "dark" || saved === "light") {
      setMode(saved);
      document.documentElement.setAttribute("data-mode", saved);
      return;
    }
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setMode(prefersDark ? "dark" : "light");
  }, []);

  function toggleTheme() {
    const next = mode === "dark" ? "light" : "dark";
    setMode(next);
    document.documentElement.setAttribute("data-mode", next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore private browsing storage error
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      title={mode === "dark" ? "Switch to light theme" : "Switch to dark theme"}
      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[10px] border border-[var(--color-rule-2)] bg-[var(--color-plate-solid)] text-[var(--color-ink)] text-xs font-medium hover:bg-[var(--color-paper-2)] cursor-pointer transition-colors"
    >
      {mounted && mode === "dark" ? <Sun size={15} /> : <Moon size={15} />}
      <span className="hidden sm:inline">{mounted && mode === "dark" ? "Light" : "Dark"}</span>
    </button>
  );
}
