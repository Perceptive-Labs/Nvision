export type ThemeId =
  | "champagne-gold"
  | "royal-emerald"
  | "rose-blush"
  | "platinum-pearl"
  | "midnight-sapphire";

export interface ThemeOption {
  id: ThemeId;
  name: string;
  tagline: string;
  swatches: [string, string, string]; // [background, dark/ink, accent]
}

export const THEME_STORAGE_KEY = "nvision_theme_v1";
export const NVISION_THEME_EVENT = "nvision-theme-updated";
export const DEFAULT_THEME_ID: ThemeId = "champagne-gold";

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: "champagne-gold",
    name: "Champagne Gold",
    tagline: "Warm ivory & antique gold",
    swatches: ["#FAF8F5", "#18181B", "#9A722A"],
  },
  {
    id: "royal-emerald",
    name: "Royal Emerald",
    tagline: "Sage ivory & deep emerald",
    swatches: ["#F3F7F5", "#0F3D2E", "#B0842A"],
  },
  {
    id: "rose-blush",
    name: "Rose Gold Blush",
    tagline: "Soft blush & plum copper",
    swatches: ["#FCF6F6", "#2E1A22", "#B55D63"],
  },
  {
    id: "platinum-pearl",
    name: "Platinum & Pearl",
    tagline: "Crisp pearl & slate steel",
    swatches: ["#F6F8FB", "#0F172A", "#475569"],
  },
  {
    id: "midnight-sapphire",
    name: "Midnight Sapphire",
    tagline: "Dark navy & champagne gold",
    swatches: ["#0B1120", "#131C31", "#D4A853"],
  },
];

export function isValidThemeId(val: string | null): val is ThemeId {
  return THEME_OPTIONS.some((t) => t.id === val);
}

export function loadTheme(): ThemeId {
  if (typeof window === "undefined") return DEFAULT_THEME_ID;
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isValidThemeId(stored) ? stored : DEFAULT_THEME_ID;
  } catch {
    return DEFAULT_THEME_ID;
  }
}

export function applyThemeToDocument(themeId: ThemeId): void {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-theme", themeId);
}

export function saveTheme(themeId: ThemeId): void {
  if (typeof window === "undefined") return;
  applyThemeToDocument(themeId);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, themeId);
    window.dispatchEvent(new Event(NVISION_THEME_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}
