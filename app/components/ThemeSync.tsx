"use client";

import { useEffect } from "react";
import {
  NVISION_THEME_EVENT,
  THEME_STORAGE_KEY,
  applyThemeToDocument,
  loadTheme,
} from "../utils/theme";

export function ThemeSync() {
  useEffect(() => {
    const sync = () => applyThemeToDocument(loadTheme());
    sync();

    const handleStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY) {
        sync();
      }
    };

    window.addEventListener(NVISION_THEME_EVENT, sync);
    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", sync);
    return () => {
      window.removeEventListener(NVISION_THEME_EVENT, sync);
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", sync);
    };
  }, []);

  return null;
}
