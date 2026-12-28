import { Platform, type TextStyle, type ViewStyle } from 'react-native';

/**
 * Beckon design tokens, generated from the Figma variables (file "Beckon", collections Color (Light 1:2 + Dark 1:1; the collection's
 * default mode is Dark), Primitives, Spacing, Radius and Typography: 173 variables, read 2026-11-17).
 *
 * Naming contract: every key mirrors a Figma variable, so `colors.text.secondary` here is `text/secondary` in Figma, `space.lg`
 * is `spacing/lg`, `radius['2xl']` is `radius/2xl`, `colors.map.streetMajor` is `map/street-major`. Kebab-case becomes camelCase:
 * `bg/brand-solid` is `colors.bg.brandSolid`, `bg/success-subtle` is `colors.bg.successSubtle`, `keyboard/key-function` is
 * `colors.keyboard.keyFunction`.
 * Components read colors through `useTheme()`, never from these objects directly, so a whole subtree can switch between Dark and
 * Light the same way a Figma frame switches Color mode.
 */

export type Scheme = 'light' | 'dark';

const light = {
  bg: {
    canvas: '#F2F2F7',
    surface: '#FFFFFF',
    /** Lifted controls (search fields, steppers, secondary buttons, small round buttons) and the Live Bar: white in Light. */
    elevated: '#FFFFFF',
    /** Grey that means something: the switch's off track, skeletons, inactive step nodes, Primary Disabled. Never on controls. */
    subtle: '#E5E5EA',
    /** Tiles inside cards (vehicle tiles, icon circles, Ride Type Tiles) and the segmented control's track. */
    tile: '#F7F7F9',
    glass: '#FFFFFFB8',
    overlay: '#00000066',
    /** Apple Blue for small filled marks (switch on, radio, checkbox, progress bars, route lines, the You dot). */
    brand: '#0040DD',
    /** `bg/brand-solid`: Apple Blue #0040DD in both modes, for filled buttons and discs that carry white text or an icon (7.6:1). */
    brandSolid: '#0040DD',
    inverse: '#1D1D1F',
    success: '#34C759',
    successSubtle: '#E3F7E8',
    warning: '#FFCC00',
    warningSubtle: '#FFF4D6',
    danger: '#FF3B30',
    dangerSubtle: '#FFE5E3',
    thumb: '#FFFFFF',
  },
  text: {
    primary: '#1D1D1F',
    secondary: '#636366',
    tertiary: '#636366',
    disabled: '#C7C7CC',
    onBrand: '#FFFFFF',
    onInverse: '#FFFFFF',
    /** Apple Blue as small text: links, the "Ask Beckon" label. */
    brand: '#0040DD',
    success: '#248A3D',
    warning: '#B25F00',
    danger: '#D70015',
  },
  icon: {
    primary: '#1D1D1F',
    secondary: '#636366',
    tertiary: '#8E8E93',
    brand: '#0040DD',
    onBrand: '#FFFFFF',
    onInverse: '#FFFFFF',
    success: '#34C759',
    danger: '#FF3B30',
    warning: '#B25F00',
  },
  border: {
    default: '#E5E5EA',
    strong: '#D1D1D6',
    brand: '#0040DD',
    danger: '#FF3B30',
  },
  /** `chart/*`: `brand` for the one key series, `neutral` / `grid` / `track` for the rest. */
  chart: {
    brand: '#0040DD',
    neutral: '#D1D1D6',
    grid: '#E5E5EA',
    track: '#E5E5EA',
  },
  /** `map/*`: the OpenStreetMap layers (`OsmMap`). */
  map: {
    land: '#F2F1EC',
    water: '#B9D7F0',
    park: '#D4E8C8',
    building: '#E6E3DC',
    street: '#FFFFFF',
    streetMajor: '#FFFFFF',
    streetCasing: '#E0DED8',
    label: '#8E8E93',
  },
  /** `keyboard/*`: Figma's drawing of the iOS keyboard (the app shows the real one; kept for previews). */
  keyboard: {
    bg: '#D1D3D9',
    key: '#FFFFFF',
    keyFunction: '#ABB1BA',
  },
};

export type Colors = typeof light;

const dark: Colors = {
  bg: {
    canvas: '#000000',
    surface: '#1C1C1E',
    /** Raised #2C2C2E: in Dark the lift is the lighter fill (shadows don't show on black). */
    elevated: '#2C2C2E',
    subtle: '#2C2C2E',
    tile: '#242426',
    glass: '#FFFFFF1F',
    overlay: '#000000A3',
    /** Apple Blue, lifted to #409CFF for Dark so small marks and route lines show on black. */
    brand: '#409CFF',
    brandSolid: '#0040DD',
    inverse: '#F5F5F7',
    success: '#30D158',
    /** Status tints are neutral in Dark (the house rule): gray5. */
    successSubtle: '#2C2C2E',
    warning: '#FFD60A',
    warningSubtle: '#2C2C2E',
    danger: '#FF453A',
    dangerSubtle: '#2C2C2E',
    thumb: '#636366',
  },
  text: {
    primary: '#F5F5F7',
    secondary: '#AEAEB2',
    tertiary: '#AEAEB2',
    disabled: '#48484A',
    onBrand: '#FFFFFF',
    onInverse: '#000000',
    brand: '#409CFF',
    success: '#30D158',
    warning: '#FFD60A',
    danger: '#FF6961',
  },
  icon: {
    primary: '#F5F5F7',
    secondary: '#AEAEB2',
    tertiary: '#8E8E93',
    brand: '#409CFF',
    onBrand: '#FFFFFF',
    onInverse: '#000000',
    success: '#30D158',
    danger: '#FF453A',
    warning: '#FFD60A',
  },
  border: {
    default: '#FFFFFF1A',
    strong: '#FFFFFF29',
    brand: '#409CFF',
    danger: '#FF453A',
  },
  chart: {
    brand: '#409CFF',
    neutral: '#3A3A3C',
    grid: '#FFFFFF14',
    track: '#FFFFFF1F',
  },
  map: {
    land: '#1C1C1E',
    water: '#1F2A3A',
    park: '#1E2A1F',
    building: '#26262A',
    street: '#3A3A3C',
    streetMajor: '#4A4A4E',
    streetCasing: '#121214',
    label: '#8E8E93',
  },
  keyboard: {
    bg: '#2C2C2E',
    key: '#6C6C70',
    keyFunction: '#48484A',
  },
};

export const colors: Record<Scheme, Colors> = { light, dark };

/**
 * Beckon's Apple Blue primitives (reference only; Figma Primitives `light/accent…`, `dark/accent…`). Filled buttons use `bg/brand-solid`
 * (#0040DD in both modes, white text); small marks and route lines use `text/brand` / `icon/brand` / `bg/brand` (#0040DD Light, #409CFF
 * Dark). There are no accent tints (`accentTint` is the neutral canvas grey in Light, gray5 in Dark), and no blue in the tab bars.
 */
export const accent = {
  light: { accent: '#0040DD', accentText: '#0040DD', accentIcon: '#0040DD', accentTint: '#F2F2F7', accentBorder: '#0040DD' },
  dark: { accent: '#409CFF', accentText: '#409CFF', accentIcon: '#409CFF', accentTint: '#2C2C2E', accentBorder: '#409CFF' },
} as const;

/** `spacing/*` */
export const space = {
  0: 0,
  '2xs': 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
  '6xl': 64,
} as const;

/** `radius/*` */
export const radius = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  full: 999,
} as const;

/** Manrope, loaded in the root layout: the only typeface (Regular to ExtraBold). */
export const fonts = {
  regular: 'Manrope_400Regular',
  medium: 'Manrope_500Medium',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
  /** The "beckon" wordmark and the biggest ETA figures (ETA/XL, ETA/Time L). */
  extrabold: 'Manrope_800ExtraBold',
  number: 'Manrope_600SemiBold',
} as const;

export type TypeToken = {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  fontVariant?: TextStyle['fontVariant'];
  textTransform?: TextStyle['textTransform'];
};

/** Tabular figures: every number style carries them, so prices, minutes and counts keep their width as digits change. */
const TABULAR: TextStyle['fontVariant'] = ['tabular-nums'];

/** Figma tracks in percent of the size; React Native wants points: `pct(-3, 64)` is −1.92. */
const pct = (percent: number, size: number) => Math.round(size * percent) / 100;

const style = (fontFamily: string, fontSize: number, lineHeight: number, tracking = 0, extra?: Pick<TypeToken, 'fontVariant' | 'textTransform'>): TypeToken => ({
  fontFamily,
  fontSize,
  lineHeight,
  letterSpacing: pct(tracking, fontSize),
  ...extra,
});
const number = (fontFamily: string, fontSize: number, lineHeight: number, tracking = 0) => style(fontFamily, fontSize, lineHeight, tracking, { fontVariant: TABULAR });

/**
 * The 29 Figma text styles, Manrope only (`Number/Hero` → `type.numberHero`, `ETA/Time L` → `type.etaTimeL`, `Title/XS` →
 * `type.titleXS`, `Meta/M` → `type.metaM`, `Kicker` → `type.kicker`). Tracking is converted from Figma's percent.
 * - `Number/*` and `ETA/*` carry tabular figures; the big ones (ETA, Number/L and up) are tracked −3 % to −4 %, as Figma.
 * - `Kicker` is uppercase (Figma's text case), SemiBold 11/14, +5 %.
 */
export const typography = {
  numberXL: number(fonts.semibold, 84, 92, -3),
  numberHero: number(fonts.semibold, 56, 60, -4),
  numberL: number(fonts.semibold, 44, 48, -3.5),
  numberM: number(fonts.semibold, 32, 36, -2.5),
  numberS: number(fonts.semibold, 22, 26, -1),
  displayXL: style(fonts.semibold, 40, 46, -3.5),
  displayL: style(fonts.semibold, 32, 38, -3.4),
  displayM: style(fonts.semibold, 28, 34, -2.9),
  titleL: style(fonts.semibold, 24, 30, -1.7),
  titleM: style(fonts.semibold, 22, 28, -0.9),
  titleS: style(fonts.semibold, 18, 24, -0.6),
  /** Ride option names, prices and totals (Ride Option Row, Fare Row Total). */
  titleXS: style(fonts.semibold, 17, 22, -1),
  bodyL: style(fonts.regular, 17, 24),
  bodyM: style(fonts.regular, 15, 22),
  bodyS: style(fonts.regular, 13, 18),
  labelL: style(fonts.semibold, 15, 20),
  labelM: style(fonts.semibold, 13, 16),
  labelS: style(fonts.semibold, 12, 16, 1.7),
  caption: style(fonts.semibold, 10, 12, 1),
  /** Secondary lines in rows ("4 min away · 4:54 PM", fare lines). */
  metaM: style(fonts.medium, 14, 20),
  /** Secondary lines in bars and cards. */
  metaS: style(fonts.medium, 13, 18),
  /** The small uppercase line over a title ("TODAY", "SCHEDULED"). */
  kicker: style(fonts.semibold, 11, 14, 5, { textTransform: 'uppercase' }),
  /** Big ETA minutes (Live Activity, trip hero), with `etaUnit` for "min". */
  etaXL: number(fonts.extrabold, 64, 68, -3),
  /** "min" beside ETA/XL or ETA/L. */
  etaUnit: style(fonts.semibold, 20, 24, -1),
  /** Minutes in widgets, the Watch and the large ETA Ring. */
  etaL: number(fonts.bold, 44, 48, -3),
  /** The "Arriving 4:54 PM" hero. */
  etaTimeL: number(fonts.extrabold, 34, 40, -3),
  /** Compact hero numbers. */
  etaM: number(fonts.bold, 28, 32, -3),
  /** Times and fares on cards. */
  etaTimeM: number(fonts.bold, 22, 28, -2),
  /** Exact times and countdown digits. */
  etaTimeS: number(fonts.bold, 15, 20, 0),
} as const;

export type TypeStyle = keyof typeof typography;

/**
 * Single-line styles set tighter than Manrope's own line (1.366 em), always laid out with `fitLine` (`Txt` does it for you): the
 * number and ETA styles.
 */
export const FITTED = new Set<TypeStyle>(['numberXL', 'numberHero', 'numberL', 'numberM', 'numberS', 'etaXL', 'etaUnit', 'etaL', 'etaTimeL', 'etaM', 'etaTimeM', 'etaTimeS']);

/**
 * Manrope's vertical metrics in ems, from the font's hhea / OS/2 tables (2000 units per em; hhea = typo, USE_TYPO_METRICS on):
 * ascender 2132, descender −600, cap height 1440.
 */
export const manrope = { line: (2132 + 600) / 2000, ascent: 2132 / 2000, cap: 1440 / 2000 } as const;

export type FontMetrics = { line: number; ascent: number; cap: number };

/**
 * Single-line text whose line height is tighter than the font's own (the number and ETA styles, e.g. `ETA/XL` 64/68): iOS would
 * align the glyphs to the bottom of the line and clip their tops. Lay the text out at its natural height and pull the extra back with
 * negative margins, so it still takes exactly `lineHeight` and the baseline sits where Figma puts it (half-leading).
 */
export function fitLine<T extends { fontFamily: string; fontSize: number; lineHeight: number }>(style: T) {
  const natural = Math.round(style.fontSize * manrope.line * 10) / 10;
  if (natural <= style.lineHeight) return style;
  const trim = (natural - style.lineHeight) / 2;
  return { ...style, lineHeight: natural, marginVertical: -trim };
}

/** Figma's `Shadow/Card` effect style as CSS (two drop shadows: 0 1 2 #000 4%, 0 8 24 #000 6%). */
const SHADOW_CARD = '0px 1px 2px rgba(0, 0, 0, 0.04), 0px 8px 24px rgba(0, 0, 0, 0.06)';

/**
 * The lift of the "C · Lifted white" controls (the "Where to?" and search fields, steppers, secondary buttons, the small round Call /
 * Message / Decline buttons, tip options, the segmented thumb): Figma's `Shadow/Card`, drawn natively per platform. iOS: a native layer shadow
 * matching its soft 0 8 24 layer (iOS takes one shadow; the 1pt contact layer is under the hairline). Android: elevation. Web: the exact
 * two-layer box shadow. Use it with `bg/elevated` and the 0.5pt `border/default` hairline; in Dark the raised #2C2C2E carries the lift.
 */
export const lift: ViewStyle =
  Platform.select<ViewStyle>({
    ios: { shadowColor: '#000000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.07, shadowRadius: 12 },
    android: { elevation: 2, shadowColor: '#000000' },
    default: { boxShadow: SHADOW_CARD },
  }) ?? {};

/** Effect styles (`Shadow/Card`, `Shadow/Sheet`, `Blur/Glass`) and the few local effects the components share. */
export const effects = {
  shadowCard: { boxShadow: SHADOW_CARD },
  shadowSheet: { boxShadow: '0px -8px 40px rgba(0, 0, 0, 0.18)' },
  blurGlass: 24,
  /** The floating tab bars (Figma: 0 8 24 #000 10% under the 24pt glass blur). */
  shadowFloat: { boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.1)' },
  /** The Live Bar (0 8 24 #000 12% + 0 1 3 #000 6%). */
  shadowLive: { boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.12), 0px 1px 3px rgba(0, 0, 0, 0.06)' },
  /** Map pins (0 2 8 #000 18%). */
  shadowPin: { boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.18)' },
  /** The Switch thumb (0 3 8 #000 15% + 0 3 1 #000 6%). */
  shadowThumb: { boxShadow: '0px 3px 8px rgba(0, 0, 0, 0.15), 0px 3px 1px rgba(0, 0, 0, 0.06)' },
  lift,
} as const;
