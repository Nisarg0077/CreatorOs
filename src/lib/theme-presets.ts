export interface ThemePreset {
  id: string;
  name: string;
  dark: {
    primary: string;
    secondary: string;
  };
  light: {
    primary: string;
    secondary: string;
  };
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "classic",
    name: "Creator Indigo",
    dark: { primary: "#6366f1", secondary: "#020204" },
    light: { primary: "#4f46e5", secondary: "#f8fafc" },
  },
  {
    id: "amethyst",
    name: "Amethyst Violet",
    dark: { primary: "#a855f7", secondary: "#080710" },
    light: { primary: "#9333ea", secondary: "#faf5ff" },
  },
  {
    id: "emerald",
    name: "Emerald Tech",
    dark: { primary: "#10b981", secondary: "#040b08" },
    light: { primary: "#059669", secondary: "#f0fdf4" },
  },
  {
    id: "aurora",
    name: "Aurora Cyan",
    dark: { primary: "#06b6d4", secondary: "#02080c" },
    light: { primary: "#0891b2", secondary: "#f0fdfa" },
  },
  {
    id: "rose",
    name: "Luminous Rose",
    dark: { primary: "#f43f5e", secondary: "#0c0205" },
    light: { primary: "#e11d48", secondary: "#fff1f2" },
  },
  {
    id: "amber",
    name: "Sunlit Amber",
    dark: { primary: "#f59e0b", secondary: "#0d0a02" },
    light: { primary: "#d97706", secondary: "#fffbeb" },
  },
];

/**
 * Calculates perceived luminance to determine if a hex color is dark.
 * Follows ITU-R BT.709 perceived luminance formula.
 */
export function isColorDark(hex?: string | null): boolean {
  if (!hex || typeof hex !== "string" || !hex.startsWith("#")) return true;
  const clean = hex.replace("#", "");
  if (clean.length < 6) return true;
  const r = parseInt(clean.substring(0, 2), 16) || 0;
  const g = parseInt(clean.substring(2, 4), 16) || 0;
  const b = parseInt(clean.substring(4, 6), 16) || 0;
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return luminance < 0.45;
}

/**
 * Resolves the primary and secondary canvas colors for the given theme,
 * guaranteeing luminance integrity (no white backgrounds in dark mode, no black in light mode).
 */
export function getResolvedPalette(
  paletteId?: string | null,
  customPrimary?: string | null,
  customSecondary?: string | null,
  isLight: boolean = false
): { primary: string; secondary: string } {
  // Check if a recognized preset is chosen (and not custom)
  const preset =
    paletteId && paletteId !== "custom"
      ? THEME_PRESETS.find((p) => p.id === paletteId)
      : paletteId !== "custom"
      ? THEME_PRESETS.find(
          (p) =>
            p.dark.primary.toLowerCase() === customPrimary?.toLowerCase() ||
            p.light.primary.toLowerCase() === customPrimary?.toLowerCase()
        )
      : undefined;

  if (preset) {
    return isLight ? preset.light : preset.dark;
  }

  let primary = customPrimary || (isLight ? "#4f46e5" : "#6366f1");
  let secondary = customSecondary || (isLight ? "#f8fafc" : "#020204");

  // Safeguard: strictly guarantee theme luminance consistency
  if (isLight) {
    if (isColorDark(secondary)) {
      secondary = "#f8fafc";
    }
  } else {
    if (!isColorDark(secondary)) {
      secondary = "#020204";
    }
  }

  return { primary, secondary };
}

export interface AuroraNodeClasses {
  node1: string;
  node2: string;
  node3: string;
  node4: string;
}

/**
 * Returns dynamic ambient aurora gradient stops that closely follow the active color palette.
 */
export function getThemeAuroraNodes(paletteId?: string | null, isLight: boolean = false): AuroraNodeClasses {
  const pId = paletteId || "classic";

  if (pId === "emerald") {
    return isLight ? {
      node1: "bg-gradient-to-br from-emerald-400 via-teal-300 to-green-300",
      node2: "bg-gradient-to-bl from-teal-400 via-emerald-300 to-cyan-300",
      node3: "bg-gradient-to-tr from-green-300 via-emerald-400 to-teal-300",
      node4: "bg-gradient-to-tl from-teal-300 via-emerald-300 to-cyan-400",
    } : {
      node1: "bg-gradient-to-br from-emerald-600 via-teal-700 to-green-600",
      node2: "bg-gradient-to-bl from-teal-600 via-emerald-500 to-cyan-500",
      node3: "bg-gradient-to-tr from-green-500 via-emerald-600 to-teal-400",
      node4: "bg-gradient-to-tl from-teal-500 via-emerald-700 to-green-600",
    };
  }

  if (pId === "rose") {
    return isLight ? {
      node1: "bg-gradient-to-br from-rose-400 via-pink-300 to-red-300",
      node2: "bg-gradient-to-bl from-pink-400 via-rose-300 to-orange-300",
      node3: "bg-gradient-to-tr from-red-300 via-rose-400 to-pink-300",
      node4: "bg-gradient-to-tl from-rose-300 via-pink-400 to-red-300",
    } : {
      node1: "bg-gradient-to-br from-rose-600 via-red-700 to-pink-600",
      node2: "bg-gradient-to-bl from-pink-600 via-rose-500 to-orange-600",
      node3: "bg-gradient-to-tr from-red-600 via-rose-600 to-pink-400",
      node4: "bg-gradient-to-tl from-rose-700 via-red-600 to-pink-700",
    };
  }

  if (pId === "amber") {
    return isLight ? {
      node1: "bg-gradient-to-br from-amber-400 via-yellow-300 to-orange-300",
      node2: "bg-gradient-to-bl from-orange-300 via-amber-400 to-yellow-300",
      node3: "bg-gradient-to-tr from-yellow-300 via-amber-400 to-orange-300",
      node4: "bg-gradient-to-tl from-amber-300 via-orange-300 to-yellow-400",
    } : {
      node1: "bg-gradient-to-br from-amber-600 via-yellow-600 to-orange-700",
      node2: "bg-gradient-to-bl from-orange-600 via-amber-500 to-yellow-500",
      node3: "bg-gradient-to-tr from-yellow-600 via-amber-600 to-orange-500",
      node4: "bg-gradient-to-tl from-amber-500 via-orange-600 to-yellow-600",
    };
  }

  if (pId === "amethyst") {
    return isLight ? {
      node1: "bg-gradient-to-br from-purple-400 via-violet-300 to-fuchsia-300",
      node2: "bg-gradient-to-bl from-violet-400 via-purple-300 to-indigo-300",
      node3: "bg-gradient-to-tr from-fuchsia-300 via-violet-400 to-purple-300",
      node4: "bg-gradient-to-tl from-purple-300 via-violet-300 to-indigo-300",
    } : {
      node1: "bg-gradient-to-br from-purple-600 via-violet-700 to-fuchsia-600",
      node2: "bg-gradient-to-bl from-violet-600 via-purple-500 to-indigo-500",
      node3: "bg-gradient-to-tr from-fuchsia-600 via-violet-600 to-purple-400",
      node4: "bg-gradient-to-tl from-purple-700 via-violet-600 to-indigo-700",
    };
  }

  if (pId === "aurora") {
    return isLight ? {
      node1: "bg-gradient-to-br from-cyan-400 via-sky-300 to-teal-300",
      node2: "bg-gradient-to-bl from-sky-400 via-cyan-300 to-blue-300",
      node3: "bg-gradient-to-tr from-teal-300 via-cyan-400 to-sky-300",
      node4: "bg-gradient-to-tl from-cyan-300 via-sky-300 to-teal-400",
    } : {
      node1: "bg-gradient-to-br from-cyan-600 via-sky-700 to-teal-600",
      node2: "bg-gradient-to-bl from-blue-600 via-cyan-500 to-teal-400",
      node3: "bg-gradient-to-tr from-sky-500 via-cyan-500 to-blue-400",
      node4: "bg-gradient-to-tl from-teal-600 via-cyan-600 to-sky-600",
    };
  }

  // Classic Indigo default
  return isLight ? {
    node1: "bg-gradient-to-br from-indigo-500 via-sky-400 to-violet-400",
    node2: "bg-gradient-to-bl from-teal-400 via-sky-400 to-indigo-400",
    node3: "bg-gradient-to-tr from-violet-400 via-fuchsia-400 to-rose-300",
    node4: "bg-gradient-to-tl from-amber-300 via-rose-300 to-indigo-300",
  } : {
    node1: "bg-gradient-to-br from-indigo-600 via-purple-700 to-pink-600",
    node2: "bg-gradient-to-bl from-blue-600 via-cyan-500 to-teal-400",
    node3: "bg-gradient-to-tr from-violet-600 via-fuchsia-500 to-rose-400",
    node4: "bg-gradient-to-tl from-amber-500 via-rose-500 to-purple-600",
  };
}
