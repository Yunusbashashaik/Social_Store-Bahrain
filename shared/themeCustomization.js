// Validated settings are shared by the storefront, Admin Panel and both storage engines.
// Existing sites have no theme rows: defaults reproduce the current visual design.
export const CARD_THEMES = Object.freeze([
  { id: "original", en: "Existing Glass", ar: "الزجاج الحالي", colors: ["#3886ff", "#a64aff"] },
  { id: "gold", en: "Royal Gold", ar: "الذهبي الملكي", colors: ["#edc573", "#aa7024"] },
  { id: "obsidian", en: "Obsidian Luxury", ar: "الأسود الفاخر", colors: ["#6a7890", "#222837"] },
  { id: "aurora", en: "Aurora Crystal", ar: "كريستال الشفق", colors: ["#44e7b0", "#8c62ff"] },
  { id: "liquid", en: "Liquid Holographic", ar: "الهولوغرام السائل", colors: ["#75dcff", "#f08bff"] },
  { id: "emerald", en: "Emerald Royale", ar: "الزمرد الملكي", colors: ["#37d7a0", "#0c6149"] },
  { id: "platinum", en: "Platinum Metallic", ar: "البلاتين المعدني", colors: ["#d2dbf4", "#75839f"] },
  { id: "neon", en: "Neon Pulse", ar: "نبض النيون", colors: ["#fc4eb4", "#2edcff"] },
]);
// Border motion is separate from card background and geometry.
export const CARD_GLOW_STYLES = Object.freeze([
  { id: "soft-halo", en: "Soft Halo", ar: "هالة ناعمة" },
  { id: "orbit", en: "Orbit Light", ar: "ضوء مداري" },
  { id: "twin-orbit", en: "Twin Orbit", ar: "مداران" },
  { id: "comet", en: "Comet Trail", ar: "ذيل المذنب" },
  { id: "pulse", en: "Breathing Pulse", ar: "نبض تنفسي" },
  { id: "neon-flow", en: "Neon Flow", ar: "تدفق النيون" },
  { id: "aurora", en: "Aurora Edge", ar: "حافة الشفق" },
  { id: "sparkle", en: "Sparkle Trace", ar: "أثر متلألئ" },
  { id: "prism", en: "Prismatic Edge", ar: "حافة منشورية" },
]);
export const CARD_MATCH_INDEPENDENT_FIELDS = Object.freeze([
  "layout", "sizeMode", "width", "height",
  "glow", "glowStrength", "glowStyle", "glowColorMode", "glowColor", "glowColor2", "glowColor3", "glowSpeed",
  "cardRadius", "cardBorderWidth", "cardPadding", "cardGapX", "cardGapY", "cardShadowStrength",
  "imageSize", "imageRadius", "imageFit", "imageBackgroundOpacity",
  "textAlign", "titleSize", "descriptionSize", "priceSize", "textColorMode", "textColor",
  "priceColorMode", "priceColor", "buttonRadius", "buttonHeight", "buttonFontSize",
  "buttonColorMode", "buttonColor", "badgeRadius", "badgeFontSize",
]);
export const FOOTER_THEMES = Object.freeze([
  { id: "original", en: "Existing Blue & Purple", ar: "الأزرق والبنفسجي الحالي", colors: ["#a54aff", "#28cfff"] },
  { id: "gold", en: "Royal Golden Silk", ar: "الحرير الذهبي الملكي", colors: ["#e9c66c", "#9d6a25"] },
  { id: "aurora", en: "Aurora Borealis", ar: "الشفق القطبي", colors: ["#25e9b0", "#7959ff"] },
  { id: "ocean", en: "Ocean Crystal", ar: "كريستال المحيط", colors: ["#00c8ff", "#3659ff"] },
  { id: "galaxy", en: "Galaxy Stardust", ar: "غبار النجوم", colors: ["#8a59ff", "#ec64d8"] },
  { id: "neon", en: "Liquid Neon", ar: "النيون السائل", colors: ["#f451ce", "#24d5ff"] },
  { id: "platinum", en: "Platinum Flow", ar: "تدفق البلاتين", colors: ["#e4e7f2", "#78849d"] },
  { id: "emerald", en: "Emerald Waves", ar: "أمواج الزمرد", colors: ["#32e6a2", "#117b62"] },
]);
export const DEFAULT_CARD_THEME = Object.freeze({
  theme: "original", animation: true, speed: "normal", intensity: 70,
  brightness: 75, blur: 16, glow: true, glowStrength: 65,
  glowStyle: "orbit", glowColorMode: "theme", glowColor: "#f6c77e", glowColor2: "#b78bff", glowColor3: "#64f0c2", glowSpeed: "normal", color: "brand",
  colorValue: "#367fff", transparency: 25, hover: true, button: "gradient",
  layout: "vertical", sizeMode: "auto", width: 240, height: 280,
  cardRadius: 0, cardBorderWidth: 0, cardPadding: 0, cardGapX: 0, cardGapY: 0, cardShadowStrength: 0,
  imageSize: 0, imageRadius: 0, imageFit: "theme", imageBackgroundOpacity: 0,
  textAlign: "theme", titleSize: 0, descriptionSize: 0, priceSize: 0,
  textColorMode: "theme", textColor: "#f3f8ff", priceColorMode: "theme", priceColor: "#f6c77e",
  buttonRadius: 0, buttonHeight: 0, buttonFontSize: 0, buttonColorMode: "theme", buttonColor: "#367fff",
  badgeRadius: 0, badgeFontSize: 0,
});
export const DEFAULT_FOOTER_THEME = Object.freeze({
  theme: "original", animation: true, speed: "normal", intensity: 80,
  size: "medium", density: "medium", glow: 65, brightness: 70,
  primary: "#a54aff", secondary: "#28cfff", developer: true,
});
const choice = (...values) => value => values.includes(value);
const bool = value => typeof value === "boolean";
const integer = (min,max) => value => Number.isInteger(value) && value >= min && value <= max;
const hex = value => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
const percent = integer(0,100);
const themedNumber = (min,max) => value => value===0 || integer(min,max)(value);
const speed = choice("slow","normal","fast");
const validators = {
  cardTheme: {
    theme: choice(...CARD_THEMES.map(t=>t.id)), animation: bool, speed, intensity: percent,
    brightness: percent, blur: integer(0,30), glow: bool, glowStrength: percent,
    glowStyle: choice(...CARD_GLOW_STYLES.map(t=>t.id)), glowColorMode: choice("theme","custom"), glowColor: hex, glowColor2: hex, glowColor3: hex, glowSpeed: speed,
    color: choice("brand","theme"), colorValue: hex, transparency: percent, hover: bool,
    button: choice("glass","gradient","solid"), layout: choice("vertical","horizontal"),
    sizeMode: choice("auto","custom"), width: integer(160,560), height: integer(180,560),
    cardRadius: themedNumber(8,40), cardBorderWidth: themedNumber(1,5), cardPadding: themedNumber(4,32),
    cardGapX: themedNumber(4,40), cardGapY: themedNumber(4,40), cardShadowStrength: themedNumber(1,100),
    imageSize: themedNumber(36,112), imageRadius: themedNumber(4,36), imageFit: choice("theme","contain","cover"),
    imageBackgroundOpacity: themedNumber(1,100), textAlign: choice("theme","left","center","right"),
    titleSize: themedNumber(12,24), descriptionSize: themedNumber(10,18), priceSize: themedNumber(12,28),
    textColorMode: choice("theme","custom"), textColor: hex, priceColorMode: choice("theme","custom"), priceColor: hex,
    buttonRadius: themedNumber(4,40), buttonHeight: themedNumber(40,64), buttonFontSize: themedNumber(12,20),
    buttonColorMode: choice("theme","custom"), buttonColor: hex,
    badgeRadius: themedNumber(4,32), badgeFontSize: themedNumber(10,16),
  },
  footerTheme: {
    theme: choice(...FOOTER_THEMES.map(t=>t.id)), animation: bool, speed, intensity: percent,
    size: choice("small","medium","large"), density: choice("low","medium","high"),
    glow: percent, brightness: percent, primary: hex, secondary: hex, developer: bool,
  },
};
const defaults = { cardTheme: DEFAULT_CARD_THEME, footerTheme: DEFAULT_FOOTER_THEME };
export function isThemeSettings(key, value) {
  const rules = validators[key];
  return Boolean(rules && value && typeof value === "object" && !Array.isArray(value)
    && Object.keys(value).every(field => Object.hasOwn(rules, field) && rules[field](value[field])));
}
export function normalizeThemeSettings(key, value, fallback = defaults[key]) {
  const base = defaults[key];
  if (!base) throw new Error("Unknown theme settings");
  const result = { ...base };
  for (const [field, valid] of Object.entries(validators[key])) {
    if (valid(fallback?.[field])) result[field] = fallback[field];
    if (valid(value?.[field])) result[field] = value[field];
  }
  return result;
}
export const normalizeCardTheme = value => normalizeThemeSettings("cardTheme", value);
export const normalizeFooterTheme = value => normalizeThemeSettings("footerTheme", value);
export function isOriginalTheme(key, value) {
  const normalized = normalizeThemeSettings(key, value);
  return Object.keys(defaults[key]).every(field => normalized[field] === defaults[key][field]);
}
// Service forms may submit booleans as multipart string fields.
export function normalizePopular(value, fallback = false) {
  if (value === undefined) return Boolean(fallback);
  if ([true, 1, "1", "true"].includes(value)) return true;
  if ([false, 0, "0", "false"].includes(value)) return false;
  throw new Error("Invalid Popular setting");
}
