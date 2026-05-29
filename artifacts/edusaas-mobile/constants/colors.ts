/**
 * Semantic design tokens for the EduSaaS mobile app.
 *
 * Synced from the sibling web artifact (artifacts/edusaas/src/index.css) so
 * both artifacts share one visual identity. HSL values converted to hex.
 *
 * useColors() automatically switches between `light` and `dark`.
 */

const colors = {
  light: {
    // Legacy aliases (kept for backward compatibility)
    text: "#0F172A",
    tint: "#4F46E5",

    background: "#F8FAFC",
    foreground: "#0F172A",

    card: "#FFFFFF",
    cardForeground: "#0F172A",

    primary: "#4F46E5",
    primaryForeground: "#F8FAFC",

    secondary: "#29A3A3",
    secondaryForeground: "#F8FAFC",

    muted: "#F1F5F9",
    mutedForeground: "#64748B",

    accent: "#EEF2FF",
    accentForeground: "#0F172A",

    destructive: "#EF4444",
    destructiveForeground: "#F8FAFC",

    success: "#16A34A",
    warning: "#F59E0B",

    border: "#E2E8F0",
    input: "#E2E8F0",
  },

  dark: {
    text: "#F8FAFC",
    tint: "#6366F1",

    background: "#0F172A",
    foreground: "#F8FAFC",

    card: "#1E293B",
    cardForeground: "#F8FAFC",

    primary: "#6366F1",
    primaryForeground: "#0F172A",

    secondary: "#29A3A3",
    secondaryForeground: "#F8FAFC",

    muted: "#1E293B",
    mutedForeground: "#94A3B8",

    accent: "#283447",
    accentForeground: "#F8FAFC",

    destructive: "#EF4444",
    destructiveForeground: "#F8FAFC",

    success: "#22C55E",
    warning: "#FBBF24",

    border: "#334155",
    input: "#334155",
  },

  // Border radius (px). Synced from web --radius: 0.75rem.
  radius: 12,
};

export default colors;
