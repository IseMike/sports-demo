// Semantic color roles. Components ask for a role ("surface", "textMuted"),
// never a raw hex, so light/dark just swap which palette is active.
export interface Palette {
  background: string; // screen background
  surface: string; // cards, sheets, tab bar
  surfaceAlt: string; // raised/inset areas inside a card
  border: string;
  text: string;
  textMuted: string;
  primary: string; // active tab, buttons, links
  onPrimary: string; // text/icons drawn on top of primary
  accent: string; // live, picks, highlights
  success: string;
  danger: string;
  overlay: string; // modal backdrop
  shadow: string;
  chart: {
    series: string[];
    grid: string;
    axis: string;
  };
}

export const lightPalette: Palette = {
  background: "#EEF2F8",
  surface: "#FFFFFF",
  surfaceAlt: "#E3EAF5",
  border: "#D5DEEC",
  text: "#0F172A",
  textMuted: "#5B6B85",
  primary: "#2563EB",
  onPrimary: "#FFFFFF",
  accent: "#F59E0B",
  success: "#16A34A",
  danger: "#DC2626",
  overlay: "rgba(15, 23, 42, 0.5)",
  shadow: "#0F172A",
  chart: {
    series: ["#2563EB", "#F47230", "#00B894", "#F2A600", "#EE7FAC", "#008A17"],
    grid: "#D5DEEC",
    axis: "#5B6B85",
  },
};

export const darkPalette: Palette = {
  background: "#0B1220",
  surface: "#131C2E",
  surfaceAlt: "#1B2740",
  border: "#263349",
  text: "#E6EBF5",
  textMuted: "#94A3B8",
  primary: "#60A5FA",
  onPrimary: "#0B1220",
  accent: "#FBBF24",
  success: "#4ADE80",
  danger: "#F87171",
  overlay: "rgba(0, 0, 0, 0.65)",
  shadow: "#000000",
  chart: {
    series: ["#338CED", "#E76624", "#00A888", "#D28E05", "#E24D8B", "#0AAC23"],
    grid: "#263349",
    axis: "#94A3B8",
  },
};
