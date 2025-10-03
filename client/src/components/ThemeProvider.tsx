import { useEffect } from "react";
import { useStore } from "@/lib/store";
import type { ThemePreset } from "@shared/schema";

const themePresets: Record<ThemePreset, {
  light: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    foreground: string;
  };
  dark: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    foreground: string;
  };
}> = {
  default: {
    light: {
      primary: "hsl(217, 91%, 60%)",
      secondary: "hsl(215, 20%, 65%)",
      accent: "hsl(173, 80%, 40%)",
      background: "hsl(220, 14%, 96%)",
      foreground: "hsl(220, 10%, 10%)",
    },
    dark: {
      primary: "hsl(217, 91%, 65%)",
      secondary: "hsl(215, 20%, 70%)",
      accent: "hsl(173, 80%, 50%)",
      background: "hsl(220, 15%, 10%)",
      foreground: "hsl(220, 10%, 95%)",
    },
  },
  ocean: {
    light: {
      primary: "hsl(200, 90%, 50%)",
      secondary: "hsl(195, 75%, 60%)",
      accent: "hsl(185, 85%, 45%)",
      background: "hsl(210, 20%, 96%)",
      foreground: "hsl(210, 15%, 15%)",
    },
    dark: {
      primary: "hsl(200, 90%, 55%)",
      secondary: "hsl(195, 75%, 65%)",
      accent: "hsl(185, 85%, 50%)",
      background: "hsl(210, 25%, 12%)",
      foreground: "hsl(210, 15%, 90%)",
    },
  },
  forest: {
    light: {
      primary: "hsl(142, 70%, 45%)",
      secondary: "hsl(135, 60%, 55%)",
      accent: "hsl(160, 80%, 40%)",
      background: "hsl(140, 15%, 95%)",
      foreground: "hsl(140, 20%, 10%)",
    },
    dark: {
      primary: "hsl(142, 70%, 50%)",
      secondary: "hsl(135, 60%, 60%)",
      accent: "hsl(160, 80%, 45%)",
      background: "hsl(140, 20%, 10%)",
      foreground: "hsl(140, 20%, 90%)",
    },
  },
  sunset: {
    light: {
      primary: "hsl(25, 95%, 55%)",
      secondary: "hsl(40, 85%, 60%)",
      accent: "hsl(350, 90%, 60%)",
      background: "hsl(30, 20%, 96%)",
      foreground: "hsl(30, 15%, 12%)",
    },
    dark: {
      primary: "hsl(25, 95%, 60%)",
      secondary: "hsl(40, 85%, 65%)",
      accent: "hsl(350, 90%, 65%)",
      background: "hsl(30, 20%, 10%)",
      foreground: "hsl(30, 15%, 90%)",
    },
  },
  lavender: {
    light: {
      primary: "hsl(270, 75%, 60%)",
      secondary: "hsl(280, 65%, 65%)",
      accent: "hsl(290, 80%, 55%)",
      background: "hsl(270, 20%, 96%)",
      foreground: "hsl(270, 15%, 15%)",
    },
    dark: {
      primary: "hsl(270, 75%, 65%)",
      secondary: "hsl(280, 65%, 70%)",
      accent: "hsl(290, 80%, 60%)",
      background: "hsl(270, 20%, 10%)",
      foreground: "hsl(270, 15%, 90%)",
    },
  },
  custom: {
    light: {
      primary: "hsl(217, 91%, 60%)",
      secondary: "hsl(215, 20%, 65%)",
      accent: "hsl(173, 80%, 40%)",
      background: "hsl(220, 14%, 96%)",
      foreground: "hsl(220, 10%, 10%)",
    },
    dark: {
      primary: "hsl(217, 91%, 65%)",
      secondary: "hsl(215, 20%, 70%)",
      accent: "hsl(173, 80%, 50%)",
      background: "hsl(220, 15%, 10%)",
      foreground: "hsl(220, 10%, 95%)",
    },
  },
};

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const profile = useStore((s) => s.profile);

  useEffect(() => {
    const root = document.documentElement;
    const preset = themePresets[profile.themePreset];
    const mode = profile.darkMode ? "dark" : "light";
    
    if (profile.darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    
    if (profile.themePreset === "custom" && profile.customColors) {
      if (profile.customColors.primary) root.style.setProperty("--primary", profile.customColors.primary);
      if (profile.customColors.secondary) root.style.setProperty("--secondary", profile.customColors.secondary);
      if (profile.customColors.accent) root.style.setProperty("--accent", profile.customColors.accent);
      if (profile.customColors.background) root.style.setProperty("--background", profile.customColors.background);
      if (profile.customColors.foreground) root.style.setProperty("--foreground", profile.customColors.foreground);
    } else {
      const colors = preset[mode];
      root.style.setProperty("--primary", colors.primary);
      root.style.setProperty("--secondary", colors.secondary);
      root.style.setProperty("--accent", colors.accent);
      root.style.setProperty("--background", colors.background);
      root.style.setProperty("--foreground", colors.foreground);
    }

    if (profile.layoutDensity === "compact") {
      root.style.setProperty("--spacing", "0.125rem");
      root.style.setProperty("--radius", "0.25rem");
    } else if (profile.layoutDensity === "comfortable") {
      root.style.setProperty("--spacing", "0.25rem");
      root.style.setProperty("--radius", "0.5rem");
    } else if (profile.layoutDensity === "spacious") {
      root.style.setProperty("--spacing", "0.375rem");
      root.style.setProperty("--radius", "0.75rem");
    }
  }, [profile]);

  return <>{children}</>;
}
