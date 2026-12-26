export type CardColorTheme = {
  id: string;
  name: string;
  /** [primary, secondary, accent] */
  colors: [string, string, string];
  background: string;
  surface: string;
  text: string;
  muted: string;
  border: string;
  /** True for themes with a dark background — used by CardRenderer for icon tinting etc. */
  dark?: boolean;
};

export const CARD_COLOR_THEMES: CardColorTheme[] = [
  // ── Light themes ─────────────────────────────────────────
  {
    id: "coral-luxe",
    name: "Coral Luxe",
    colors: ["#FF5A4F", "#FF8A7F", "#171717"],
    background: "#FFF9F5",
    surface: "#FFFFFF",
    text: "#171717",
    muted: "#6B5A54",
    border: "#F3E8DF",
  },
  {
    id: "deep-ocean",
    name: "Deep Ocean",
    colors: ["#0c4a92", "#163E63", "#38BDF8"],
    background: "#F8FAFC",
    surface: "#FFFFFF",
    text: "#0F172A",
    muted: "#475569",
    border: "#D8E4EE",
  },
  {
    id: "emerald-elite",
    name: "Emerald Elite",
    colors: ["#075E54", "#0F766E", "#34D399"],
    background: "#F7FAF8",
    surface: "#FFFFFF",
    text: "#10201C",
    muted: "#527066",
    border: "#DCEBE4",
  },
  {
    id: "rose-gold",
    name: "Rose Gold",
    colors: ["#be185d", "#db2777", "#f9a8d4"],
    background: "#fff1f2",
    surface: "#FFFFFF",
    text: "#1c0010",
    muted: "#6b3a4d",
    border: "#fce7f3",
  },
  {
    id: "slate-pro",
    name: "Slate Pro",
    colors: ["#334155", "#475569", "#94a3b8"],
    background: "#f8fafc",
    surface: "#FFFFFF",
    text: "#0f172a",
    muted: "#64748b",
    border: "#e2e8f0",
  },
  {
    id: "amber-warm",
    name: "Amber Warm",
    colors: ["#b45309", "#d97706", "#fbbf24"],
    background: "#fffbeb",
    surface: "#FFFFFF",
    text: "#1c1003",
    muted: "#78640a",
    border: "#fde68a",
  },
  // ── Dark themes ───────────────────────────────────────────
  {
    id: "midnight-pro",
    name: "Midnight Pro",
    colors: ["#3B82F6", "#60A5FA", "#FFFFFF"],
    background: "#090D14",
    surface: "#111827",
    text: "#FFFFFF",
    muted: "#94A3B8",
    border: "#1e2d40",
    dark: true,
  },
  {
    id: "obsidian",
    name: "Obsidian",
    colors: ["#a78bfa", "#7c3aed", "#ede9fe"],
    background: "#0a0a0f",
    surface: "#13131f",
    text: "#f5f3ff",
    muted: "#8b8ba0",
    border: "#2a2a42",
    dark: true,
  },
  {
    id: "dark-forest",
    name: "Dark Forest",
    colors: ["#34d399", "#059669", "#d1fae5"],
    background: "#071410",
    surface: "#0f2118",
    text: "#ecfdf5",
    muted: "#6b9e85",
    border: "#1c3d2b",
    dark: true,
  },
  {
    id: "charcoal",
    name: "Charcoal",
    colors: ["#f97316", "#ea580c", "#fed7aa"],
    background: "#0f0f0f",
    surface: "#1c1c1c",
    text: "#fafaf9",
    muted: "#a3a3a3",
    border: "#2a2a2a",
    dark: true,
  },
];

export const DEFAULT_CARD_COLOR_THEME = CARD_COLOR_THEMES[0];

export function getCardColorTheme(id?: string): CardColorTheme {
  return CARD_COLOR_THEMES.find((theme) => theme.id === id) ?? DEFAULT_CARD_COLOR_THEME;
}

/** Returns true if the theme uses a dark background. */
export function isThemeDark(id?: string): boolean {
  return Boolean(getCardColorTheme(id).dark);
}
