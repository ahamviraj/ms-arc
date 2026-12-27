"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { playClick, playHover, preloadSfx } from "@/lib/sfx";

interface AppContextValue {
  theme: "light" | "dark";
  toggleTheme: () => void;
  sfxOn: boolean;
  toggleSfx: () => void;
  cmdOpen: boolean;
  setCmdOpen: (v: boolean | ((prev: boolean) => boolean)) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [sfxOn, setSfxOn] = useState(true);
  const [cmdOpen, setCmdOpen] = useState(false);

  useEffect(() => {
    const saved = (localStorage.getItem("zyron-theme") as "light" | "dark") || "light";
    setTheme(saved);
    document.documentElement.setAttribute("data-theme", saved);

    const savedSfx = localStorage.getItem("zyron-sfx") !== "off";
    setSfxOn(savedSfx);
    preloadSfx();
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("button, a, [role='button']")) {
        playClick();
      }
    };
    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest(".swiss-card, .swiss-btn, .swiss-tile")) {
        playHover();
      }
    };
    document.addEventListener("click", onClick);
    document.addEventListener("mouseover", onMouseOver);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("mouseover", onMouseOver);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.setItem("zyron-theme", next);
    document.documentElement.setAttribute("data-theme", next);
  };

  const toggleSfx = () => {
    const next = !sfxOn;
    setSfxOn(next);
    localStorage.setItem("zyron-sfx", next ? "on" : "off");
  };

  return (
    <AppContext.Provider value={{ theme, toggleTheme, sfxOn, toggleSfx, cmdOpen, setCmdOpen }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside ThemeProvider");
  return ctx;
}
