"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "im-theme";

export function ThemeToggle() {
  const [mode, setMode] = useState<"light" | "dark">("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem(STORAGE_KEY);
    const next = saved === "light" ? "light" : "dark";
    setMode(next);
    document.documentElement.setAttribute("data-mode", next);
  }, []);

  function toggleTheme() {
    const next = mode === "dark" ? "light" : "dark";
    setMode(next);
    document.documentElement.setAttribute("data-mode", next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore private storage failure
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      title={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-[10px] border border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-ink-2)] hover:text-[var(--color-ink)] hover:border-[var(--color-rule-2)] text-xs font-medium cursor-pointer transition-colors"
    >
      {mounted && mode === "light" ? <Moon size={15} /> : <Sun size={15} />}
      <span className="hidden md:inline">{mounted && mode === "light" ? "Dark" : "Light"}</span>
    </button>
  );
}
