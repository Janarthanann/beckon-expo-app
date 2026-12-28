import { useId } from 'react';
import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { fitLine } from '@/theme/tokens';

/**
 * Beckon's mark: Phosphor `HandWaving`, Fill weight (MIT, `phosphor-react-native/src/defs/HandWaving.tsx`), on its 256 grid, white
 * on the Apple Blue tile. Figma: Logo Glyph 17:3, Logo 17:18 (Type = Full | Mark), App Icon 17:48, Alt App Icon 14112:38.
 */
export const MARK =
  'M219.31 98.46a88 88 0 1 1-152.23 88.31l-40.93-70.89a16 16 0 0 1 27.69-16L72.4 132a8 8 0 0 0 13.86-8L47 56a16 16 0 0 1 27.69-16L114 108a8 8 0 1 0 13.85-8l-30-52a16 16 0 0 1 27.71-16L166 102.12A48.25 48.25 0 0 0 152 136a47.6 47.6 0 0 0 9.6 28.8 8 8 0 1 0 12.79-9.61 32 32 0 0 1 6.61-44.93 8 8 0 0 0 2.17-10.43L171.71 80a16 16 0 0 1 27.71-16zm-29.37-57A43.74 43.74 0 0 1 216.74 62l.33.57a8 8 0 0 0 13.86-8l-.33-.57a59.64 59.64 0 0 0-36.54-28 8 8 0 0 0-4.12 15.46M79.58 225.72A103.6 103.6 0 0 1 53.93 196a8 8 0 0 0-13.86 8 119.6 119.6 0 0 0 29.6 34.28 8 8 0 0 0 9.91-12.56';

/** Apple Blue, the tile (`bg/brand-solid`, #0040DD in Light and Dark). */
export const LOGO_BLUE = '#0040DD';
/** The mark on the blue tile (`icon/on-brand`, white in both modes). */
export const LOGO_HAND = '#FFFFFF';
/** The mark's box: 60% of the tile, as Figma's `Mark · HandWaving` instance (14.4 on 24, 153.6 on the 256 app icon). */
export const MARK_SHARE = 0.6;
/**
 * Where the mark's box sits on the tile, in shares of its size: x 19.58%, y 18.75% (Figma's optical centring, "1c": a hair left of
 * centre and up, so the hand reads centred; 4.7 / 4.5 on 24, 50.12 / 48 on 256). Inside the box the glyph keeps Phosphor's own place.
 */
export const MARK_AT = { x: 0.1958, y: 0.1875 } as const;
/** The tile's corner radius at 24pt: 2/9 of the size (Figma: 5.33 at 24, 8.89 at 40, 12.44 at 56); it scales with the tile. */
export const GLYPH_CORNER = 16 / 3;
/** Figma's corner smoothing on the tile and the app icons: 60%, the iOS curve. */
export const CORNER_SMOOTHING = 0.6;

/**
 * A `size` square with Figma's smoothed corners (corner `radius`, `smoothing` 0–1) as an SVG path: the same curve as Figma's
 * corner smoothing (figma-squircle's construction), so the tile has one shape on iOS, Android, the web and the exported PNGs.
 */
export function squirclePath(size: number, radius: number, smoothing: number = CORNER_SMOOTHING) {
  const r = Math.min(radius, size / 2);
  if (r <= 0) return `M0 0H${size}V${size}H0Z`;
  const budget = size / 2;
  let s = smoothing;
  let p = (1 + s) * r;
  if (p > budget) {
    s = Math.max(0, Math.min(s, budget / r - 1));
    p = Math.min(p, budget);
  }
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const arc = 90 * (1 - s);
  const arcLen = Math.sin(rad(arc / 2)) * r * Math.SQRT2;
  const p3p4 = r * Math.tan(rad((90 - arc) / 4));
  const c = p3p4 * Math.cos(rad(45 * s));
  const d = c * Math.tan(rad(45 * s));
  const b = (p - arcLen - c - d) / 3;
  const a = 2 * b;
  const n = (v: number) => Math.round(v * 1000) / 1000;
  const [A, B, C, D, L, R, P, S] = [a, a + b, a + b + c, d, arcLen, r, p, size].map(n);
  return (
    `M${n(S - P)} 0c${A} 0 ${B} 0 ${C} ${D}a${R} ${R} 0 0 1 ${L} ${L}c${D} ${n(c)} ${D} ${n(b + c)} ${D} ${C}` +
    `L${S} ${n(S - P)}c0 ${A} 0 ${B} ${-D} ${C}a${R} ${R} 0 0 1 ${-L} ${L}c${n(-c)} ${D} ${n(-(b + c))} ${D} ${-C} ${D}` +
    `L${P} ${S}c${-A} 0 ${-B} 0 ${-C} ${-D}a${R} ${R} 0 0 1 ${-L} ${-L}c${-D} ${n(-c)} ${-D} ${n(-(b + c))} ${-D} ${-C}` +
    `L0 ${P}c0 ${-A} 0 ${-B} ${D} ${-C}a${R} ${R} 0 0 1 ${L} ${-L}c${n(c)} ${-D} ${n(b + c)} ${-D} ${C} ${-D}Z`
  );
}

/** The transform that draws `MARK` (256 grid) on a `size` tile: its box at `share` of the tile, at Figma's `MARK_AT`. */
export function markTransform(size: number, share: number = MARK_SHARE) {
  const s = (size * share) / 256;
  return `translate(${size * MARK_AT.x} ${size * MARK_AT.y}) scale(${s})`;
}

/** A gradient id safe inside `url(#…)` on web (React's ids contain colons). */
export function useSvgId(prefix: string) {
  return `${prefix}-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
}

type GlyphProps = {
  size?: number;
  /** Corner radius in points; 2/9 of the tile by default (5.33 at 24, 6.22 at 28, 8.89 at 40, 12.44 at 56). */
  radius?: number;
};

/**
 * Logo Glyph (Figma 17:3): the white HandWaving (Fill) on the Apple Blue tile (`bg/brand-solid` #0040DD, corners 2/9 of the size with
 * 60% smoothing), the mark's box at 60% of the tile. It reads the same in Light and Dark. Ask Beckon's chat avatar (28), the lockup
 * (40) and the lock screen's mark (56+) use it.
 */
export function LogoGlyph({ size = 24, radius }: GlyphProps) {
  const { colors } = useTheme();
  const tile = squirclePath(size, radius ?? (GLYPH_CORNER * size) / 24);
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Path d={tile} fill={colors.bg.brandSolid} />
      <Path d={MARK} fill={colors.icon.onBrand} transform={markTransform(size)} />
    </Svg>
  );
}

type LogoProps = {
  /** Full (glyph and "beckon") or Mark (glyph only, 56). */
  type?: 'full' | 'mark';
  /** Scales the lockup (the splash uses 1.5). */
  scale?: number;
  /** Wordmark colour; defaults to `text/primary`. */
  color?: string;
};

/**
 * Logo (Figma 17:18): the 40pt glyph and the "beckon" wordmark (Manrope ExtraBold 32/40, lowercase, −3%, `text/primary`, so it follows
 * Light and Dark), 10pt apart (162 × 40). Type=Mark is the 56pt glyph. The driver app pairs the Full logo with "Driver" in Title/M
 * `text/secondary` (Driver · Getting started 01 Welcome).
 */
export function Logo({ type = 'full', scale = 1, color }: LogoProps) {
  const { colors, fonts } = useTheme();
  if (type === 'mark') return <LogoGlyph size={56 * scale} />;
  const font = 32 * scale;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 * scale }} accessibilityRole="image" accessibilityLabel="Beckon">
      <LogoGlyph size={40 * scale} />
      <Text
        style={{
          // 40pt lines are tighter than Manrope's natural height: lay it out like Figma (half-leading), as the number styles do.
          ...fitLine({ fontFamily: fonts.extrabold, fontSize: font, lineHeight: 40 * scale }),
          letterSpacing: -0.03 * font,
          color: color ?? colors.text.primary,
        }}
      >
        beckon
      </Text>
    </View>
  );
}
