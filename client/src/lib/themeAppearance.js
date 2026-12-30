import { CARD_THEMES, DEFAULT_CARD_THEME, CARD_MATCH_INDEPENDENT_FIELDS, normalizeCardTheme, normalizeFooterTheme, isOriginalTheme } from "@shared/themeCustomization.js";

const independent = new Set(CARD_MATCH_INDEPENDENT_FIELDS);
// The saved whole-site selection is authoritative. Matching keeps only the
// independently adjustable geometry and rounded border glow; background controls display current defaults.
export function cardFollowsWebsite(value, websiteTheme) {
  // Legacy no-op saves could leave an Original override enabled with nothing
  // but default visual values. Render the new Original look in that case,
  // without erasing the saved flag, geometry or actual customized selections.
  if (!websiteTheme?.cardOverride) return true;
  const theme = normalizeCardTheme(value);
  return (!websiteTheme.theme || websiteTheme.theme==="original") &&
    Object.keys(DEFAULT_CARD_THEME).every(key=>independent.has(key)||theme[key]===DEFAULT_CARD_THEME[key]);
}
export function effectiveCardTheme(value, matching) {
  const theme = normalizeCardTheme(value);
  return matching ? {...DEFAULT_CARD_THEME, ...Object.fromEntries([...independent].map(key=>[key,theme[key]]))} : theme;
}
const dimensions = [
  ["cardRadius","radius"],["cardBorderWidth","border-width"],["cardPadding","padding"],
  ["imageSize","image-size"],["imageRadius","image-radius"],["titleSize","title-size"],
  ["descriptionSize","description-size"],["priceSize","price-size"],["buttonRadius","button-radius"],
  ["buttonHeight","button-height"],["buttonFontSize","button-font-size"],["badgeRadius","badge-radius"],["badgeFontSize","badge-font-size"],
];
function contrastInk(hex) {
  const channels=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  const luminance=channels[0]*.2126+channels[1]*.7152+channels[2]*.0722;
  return luminance>.179?"#0a1425":"#ffffff";
}
function cardDetails(theme) {
  const attrs={}, style={};
  for(const [key,css] of dimensions)if(theme[key]>0){attrs[`data-card-custom-${css}`]="true";style[`--detail-${css}`]=theme[key]+"px";}
  if(theme.cardShadowStrength>0){attrs["data-card-custom-shadow"]="true";style["--detail-shadow"]=theme.cardShadowStrength/100;}
  if(theme.imageBackgroundOpacity>0){attrs["data-card-custom-image-background"]="true";style["--detail-image-background"]=theme.imageBackgroundOpacity+"%";}
  if(theme.imageFit!=="theme")attrs["data-card-image-fit"]=theme.imageFit;
  if(theme.textAlign!=="theme")attrs["data-card-text-align"]=theme.textAlign;
  for(const key of ["text","price","button"]){
    if(theme[key+"ColorMode"]==="custom"){attrs[`data-card-custom-${key}-color`]="true";style[`--detail-${key}-color`]=theme[key+"Color"];}
  }
  if(theme.buttonColorMode==="custom")style["--detail-button-ink"]=contrastInk(theme.buttonColor);
  return {attrs,style};
}
export function cardAppearance(value, matching = false) {
  const theme = effectiveCardTheme(value, matching);
  const palette = CARD_THEMES.find(item => item.id === theme.theme).colors;
  const accent = theme.color === "theme" ? theme.colorValue : "var(--brand)";
  const p1 = theme.theme === "original" ? `color-mix(in srgb,${accent} 22%,#f6c77e)` : palette[0];
  const p2 = theme.theme === "original" ? `color-mix(in srgb,${accent} 22%,#79b9ff)` : palette[1];
  const detail=cardDetails(theme);
  return {
    ...detail.attrs,
    "data-card-match": String(matching), "data-card-custom": String(!matching), "data-card-theme": theme.theme,
    "data-card-layout": theme.layout, "data-card-size": theme.sizeMode,
    "data-card-motion": String(theme.animation), "data-card-glow": String(theme.glow),
    "data-card-glow-style": theme.glowStyle, "data-card-glow-color-mode": theme.glowColorMode, "data-card-glow-speed": theme.glowSpeed,
    "data-card-hover": String(theme.hover), "data-card-button": theme.button,
    style: {
      ...detail.style,
      "--custom-card-width": theme.width + "px", "--custom-card-height": theme.height + "px",
      "--theme-card-accent": accent, "--theme-card-primary": p1, "--theme-card-secondary": p2,
      "--theme-card-duration": { slow: "24s", normal: "13s", fast: "6s" }[theme.speed],
      "--theme-card-intensity": Math.min(1, theme.intensity / 100) * (0.35 + theme.brightness / 150),
      "--theme-card-brightness": Math.round(8 + theme.brightness * 0.33) + "%",
      "--theme-card-blur": theme.blur + "px",
      "--theme-card-glow": theme.glowStrength / 100,
      "--card-rim-primary": theme.glowColorMode === "custom" ? theme.glowColor : "var(--t-a)",
      "--card-rim-secondary": theme.glowColorMode === "custom" ? theme.glowColor2 : "var(--t-b)",
      "--card-rim-tertiary": theme.glowColorMode === "custom" ? theme.glowColor3 : "var(--t-rim-third)",
      "--card-rim-duration": {slow:"9s",normal:"5.5s",fast:"3.2s"}[theme.glowSpeed],
      "--theme-card-glow-radius": 3 + theme.glowStrength * 0.22 + "px",
      "--theme-card-coverage": (22 + (100-theme.transparency) * .40) + "%",
    },
  };
}
export function cardGridAppearance(value) {
  const theme = normalizeCardTheme(value);
  return {
    "data-card-layout": theme.layout, "data-card-size": theme.sizeMode,
    ...(theme.cardGapX>0?{"data-card-gap-x":"custom"}:{}),
    ...(theme.cardGapY>0?{"data-card-gap-y":"custom"}:{}),
    style: { "--custom-card-width": theme.width + "px", "--custom-card-height": theme.height + "px",
      ...(theme.cardGapX>0?{"--detail-gap-x":theme.cardGapX+"px"}:{}),
      ...(theme.cardGapY>0?{"--detail-gap-y":theme.cardGapY+"px"}:{}) },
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
