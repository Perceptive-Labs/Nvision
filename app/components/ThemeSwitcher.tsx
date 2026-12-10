"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  DEFAULT_THEME_ID,
  NVISION_THEME_EVENT,
  THEME_OPTIONS,
  THEME_STORAGE_KEY,
  ThemeId,
  loadTheme,
  saveTheme,
} from "../utils/theme";

export function ThemeSwitcher() {
  const [activeTheme, setActiveTheme] = useState<ThemeId>(DEFAULT_THEME_ID);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setActiveTheme(loadTheme());
    }, 0);

    const handleSync = () => setActiveTheme(loadTheme());
    const handleStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY) handleSync();
    };

    window.addEventListener(NVISION_THEME_EVENT, handleSync);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(NVISION_THEME_EVENT, handleSync);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const current =
    THEME_OPTIONS.find((t) => t.id === activeTheme) ?? THEME_OPTIONS[0];

  const handleSelect = (id: ThemeId) => {
    setActiveTheme(id);
    saveTheme(id);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        title="Switch studio & quotation theme"
        className="inline-flex items-center gap-2 rounded-md border border-nv-border bg-nv-surface px-2.5 py-1.5 text-xs font-medium text-nv-ink-2 hover:border-nv-border-input hover:text-nv-ink transition-colors cursor-pointer"
      >
        <span className="flex items-center -space-x-1">
          {current.swatches.map((hex, i) => (
            <span
              key={`${hex}-${i}`}
              className="w-2.5 h-2.5 rounded-full border border-black/15"
              style={{ backgroundColor: hex }}
            />
          ))}
        </span>
        <span className="hidden sm:inline">{current.name}</span>
        <svg
          className="w-3 h-3 text-nv-ink-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Choose theme"
          className="absolute right-0 mt-1.5 w-60 rounded-lg border border-nv-border bg-nv-surface shadow-lg p-1.5 z-50"
        >
          <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-nv-ink-4">
            Palette
          </div>
          <div className="space-y-0.5">
            {THEME_OPTIONS.map((theme) => {
              const isSelected = theme.id === activeTheme;
              return (
                <button
                  key={theme.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(theme.id)}
                  className={`w-full flex items-center justify-between gap-2.5 rounded-md px-2.5 py-1.5 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-nv-tint text-nv-ink"
                      : "hover:bg-nv-surface-alt text-nv-ink-2"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex items-center -space-x-1 shrink-0">
                      {theme.swatches.map((hex, i) => (
                        <span
                          key={`${hex}-${i}`}
                          className="w-3 h-3 rounded-full border border-black/20"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-nv-ink truncate">
                        {theme.name}
                      </div>
                      <div className="text-[10px] text-nv-ink-3 truncate">
                        {theme.tagline}
                      </div>
                    </div>
                  </div>
                  {isSelected && (
                    <span className="w-1.5 h-1.5 rounded-full bg-nv-accent shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
