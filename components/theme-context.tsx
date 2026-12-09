"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { themeConfig, themePresets, ThemeConfig } from "@/lib/theme/config";

interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => void;
  isPaletteModalOpen: boolean;
  openPaletteModal: () => void;
  closePaletteModal: () => void;
  isWriteModalOpen: boolean;
  openWriteModal: () => void;
  closeWriteModal: () => void;
  currentTheme: ThemeConfig;
  setThemePreset: (presetKey: string) => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

type ColorScheme = "light" | "dark" | "light dark";

function getSystemDark(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function getStoredScheme(): ColorScheme {
  if (typeof window === "undefined") return "light dark";
  const value = localStorage.getItem("color-scheme");
  return value === "light" || value === "dark" ? value : "light dark";
}

function applyDocumentColorScheme(scheme: ColorScheme, dark: boolean) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.classList.toggle("light", !dark);
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute("content", scheme);
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(false);
  const [isPaletteModalOpen, setIsPaletteModalOpen] = useState(false);
  const [isWriteModalOpen, setIsWriteModalOpen] = useState(false);
  const [currentTheme, setCurrentTheme] = useState<ThemeConfig>(themeConfig);

  useEffect(() => {
    const syncTheme = () => {
      const scheme = getStoredScheme();
      const nextDark =
        scheme === "dark" ? true : scheme === "light" ? false : getSystemDark();
      setIsDark(nextDark);
      applyDocumentColorScheme(scheme, nextDark);
    };

    syncTheme();

    const savedPreset = localStorage.getItem("onnesha-preset");
    if (savedPreset && themePresets[savedPreset]) {
      applyPreset(themePresets[savedPreset]);
    }

    const mediaQuery = window.matchMedia?.("(prefers-color-scheme: dark)");
    const handleMediaChange = () => syncTheme();
    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === "color-scheme") {
        syncTheme();
      }
    };

    mediaQuery?.addEventListener("change", handleMediaChange);
    window.addEventListener("storage", handleStorage);

    return () => {
      mediaQuery?.removeEventListener("change", handleMediaChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    const systemDark = getSystemDark();
    const scheme: ColorScheme =
      nextDark === systemDark ? "light dark" : nextDark ? "dark" : "light";

    if (scheme === "light dark") {
      localStorage.removeItem("color-scheme");
    } else {
      localStorage.setItem("color-scheme", scheme);
    }

    setIsDark(nextDark);
    applyDocumentColorScheme(scheme, nextDark);
  };

  const applyPreset = (theme: ThemeConfig) => {
    setCurrentTheme(theme);
    const root = document.documentElement;
    // Dynamically apply primary tokens
    root.style.setProperty("--color-primary", theme.primary.DEFAULT);
    root.style.setProperty("--color-primary-hover", theme.primary.hover);
    root.style.setProperty("--color-primary-active", theme.primary.active);
    root.style.setProperty("--color-primary-gradient-start", theme.primary.gradientStart);
    root.style.setProperty("--color-primary-gradient-end", theme.primary.gradientEnd);
    root.style.setProperty("--shadow-primary-glow", theme.primary.glow);
    root.style.setProperty("--shadow-primary-glow-lg", theme.primary.glowLg);
    root.style.setProperty("--shadow-primary-pill", theme.primary.pill);
    root.style.setProperty("--color-primary-border-subtle", theme.primary.borderSubtle);
    root.style.setProperty("--color-primary-border-medium", theme.primary.borderMedium);
    root.style.setProperty("--color-primary-border-hover", theme.primary.borderHover);
    root.style.setProperty("--color-primary-bg-subtle", theme.primary.bgSubtle);
    root.style.setProperty("--color-primary-bg-medium", theme.primary.bgMedium);
  };

  const setThemePreset = (presetKey: string) => {
    if (themePresets[presetKey]) {
      applyPreset(themePresets[presetKey]);
      localStorage.setItem("onnesha-preset", presetKey);
    }
  };

  return (
    <ThemeContext.Provider
      value={{
        isDark,
        toggleTheme,
        isPaletteModalOpen,
        openPaletteModal: () => setIsPaletteModalOpen(true),
        closePaletteModal: () => setIsPaletteModalOpen(false),
        isWriteModalOpen,
        openWriteModal: () => setIsWriteModalOpen(true),
        closeWriteModal: () => setIsWriteModalOpen(false),
        currentTheme,
        setThemePreset,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
