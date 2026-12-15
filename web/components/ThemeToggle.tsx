"use client";

import { Moon, Sun } from "@phosphor-icons/react";
import { useEffect, useState } from "react";

type Theme = "dark" | "light";

// The inline script in layout.tsx already set data-theme before React loaded
// (saved choice first, then the OS setting). Here we just read it back.
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const current = document.documentElement.dataset.theme;
    setTheme(current === "light" ? "light" : "dark");
  }, []);

  const nextTheme = theme === "dark" ? "light" : "dark";

  function toggle() {
    document.documentElement.dataset.theme = nextTheme;
    try {
      localStorage.setItem("docflow-theme", nextTheme);
    } catch {
      // Storage can be blocked (private mode); the toggle still works for this visit.
    }
    setTheme(nextTheme);
  }

  return (
    <button
      className="icon-button"
      type="button"
      aria-label={`Switch to ${nextTheme} mode`}
      onClick={toggle}
    >
      {theme === "dark" ? <Sun size={17} weight="regular" /> : <Moon size={17} weight="regular" />}
    </button>
  );
}
