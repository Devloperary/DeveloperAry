export const THEMES = [
  { id: "dusk", name: "Dusk", top: "#070b1c", mid: "#2a1c42", horizon: "#e0592c", fog: "#4a2435", text: "#fbf1e4", accent: "#ffb52e" },
  { id: "midnight", name: "Midnight", top: "#02050d", mid: "#0a1838", horizon: "#2767ad", fog: "#0e2344", text: "#eaf3ff", accent: "#7fd0ff" },
  { id: "forest", name: "Forest", top: "#03100d", mid: "#0b2f29", horizon: "#3aa583", fog: "#103a31", text: "#eefaf2", accent: "#ffd97a" },
  { id: "plum", name: "Plum", top: "#0f0614", mid: "#3a1440", horizon: "#d9477f", fog: "#431a3c", text: "#fbeaf4", accent: "#ff9ec4" },
] as const;

export type Theme = (typeof THEMES)[number];
export type ThemeId = Theme["id"];
export const DEFAULT_THEME: ThemeId = "dusk";
