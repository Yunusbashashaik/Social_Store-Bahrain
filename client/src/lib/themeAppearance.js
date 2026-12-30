import { CARD_THEMES, DEFAULT_CARD_THEME, normalizeCardTheme, normalizeFooterTheme, isOriginalTheme } from "@shared/themeCustomization.js";

const geometry = new Set(["layout","sizeMode","width","height"]);
// The saved whole-site selection is authoritative. Matching keeps only the
// independently adjustable geometry; visual controls display current defaults.
export function cardFollowsWebsite(value, websiteTheme) {
  // Legacy no-op saves could leave an Original override enabled with nothing
  // but default visual values. Render the new Original look in that case,
  // without erasing the saved flag, geometry or actual customized selections.
  if (!websiteTheme?.cardOverride) return true;
  const theme = normalizeCardTheme(value);
  return (!websiteTheme.theme || websiteTheme.theme==="original") &&
    Object.keys(DEFAULT_CARD_THEME).every(key=>geometry.has(key)||theme[key]===DEFAULT_CARD_THEME[key]);
}
export function effectiveCardTheme(value, matching) {
  const theme = normalizeCardTheme(value);
  return matching ? {...DEFAULT_CARD_THEME, ...Object.fromEntries([...geometry].map(key=>[key,theme[key]]))} : theme;
}
export function cardAppearance(value, matching = false) {
  const theme = effectiveCardTheme(value, matching);
  const palette = CARD_THEMES.find(item => item.id === theme.theme).colors;
  const accent = theme.color === "theme" ? theme.colorValue : "var(--brand)";
  const p1 = theme.theme === "original" ? `color-mix(in srgb,${accent} 22%,#f6c77e)` : palette[0];
  const p2 = theme.theme === "original" ? `color-mix(in srgb,${accent} 22%,#79b9ff)` : palette[1];
  return {
    "data-card-match": String(matching), "data-card-custom": String(!matching), "data-card-theme": theme.theme,
    "data-card-layout": theme.layout, "data-card-size": theme.sizeMode,
    "data-card-motion": String(theme.animation), "data-card-glow": String(theme.glow),
    "data-card-hover": String(theme.hover), "data-card-button": theme.button,
    style: {
      "--custom-card-width": theme.width + "px", "--custom-card-height": theme.height + "px",
      "--theme-card-accent": accent, "--theme-card-primary": p1, "--theme-card-secondary": p2,
      "--theme-card-duration": { slow: "24s", normal: "13s", fast: "6s" }[theme.speed],
      "--theme-card-intensity": Math.min(1, theme.intensity / 100) * (0.35 + theme.brightness / 150),
      "--theme-card-brightness": Math.round(8 + theme.brightness * 0.33) + "%",
      "--theme-card-blur": theme.blur + "px",
      "--theme-card-glow": theme.glowStrength / 100,
      "--theme-card-glow-radius": 3 + theme.glowStrength * 0.22 + "px",
      "--theme-card-coverage": (22 + (100-theme.transparency) * .40) + "%",
    },
  };
}
export function cardGridAppearance(value) {
  const theme = normalizeCardTheme(value);
  return {
    "data-card-layout": theme.layout, "data-card-size": theme.sizeMode,
    style: { "--custom-card-width": theme.width + "px", "--custom-card-height": theme.height + "px" },
  };
}
export function footerAppearance(value) {
  const theme = normalizeFooterTheme(value);
  return {
    "data-footer-custom": String(!isOriginalTheme("footerTheme", theme)),
    "data-footer-theme": theme.theme, "data-footer-motion": String(theme.animation),
    "data-footer-density": theme.density, "data-footer-developer": String(theme.developer),
    style: {
      "--footer-theme-primary": theme.primary, "--footer-theme-secondary": theme.secondary,
      "--footer-theme-duration": { slow: "22s", normal: "11s", fast: "6s" }[theme.speed],
      "--footer-theme-intensity": theme.intensity / 100,
      "--footer-theme-glow": theme.glow / 10 + "px",
      "--footer-theme-brightness": 8 + theme.brightness * 0.36 + "%",
      "--footer-theme-size": { small: .76, medium: 1, large: 1.25 }[theme.size],
    },
  };
}
