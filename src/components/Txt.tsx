import { Text, type TextProps } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { FITTED, fitLine, type Colors, type TypeStyle } from '@/theme/tokens';

export type TextTone = keyof Colors['text'];

type Props = TextProps & {
  /**
   * Figma text style: `bodyM` is `Body/M`, `titleXS` is `Title/XS`, `metaS` is `Meta/S`, `numberHero` is `Number/Hero`, `etaTimeL`
   * is `ETA/Time L`, `kicker` is `Kicker` (uppercase).
   */
  variant?: TypeStyle;
  /** A `text/*` color token. */
  tone?: TextTone;
  /** Raw color, for the rare text that is not a `text/*` token (white on a photo scrim, a map label). */
  color?: string;
  align?: 'left' | 'center' | 'right';
  /**
   * Lay single-line text out at the font's natural height so iOS keeps Figma's baseline. The number and ETA styles always do
   * (`FITTED`); pass `fit` for another single-line style set tighter than its font.
   */
  fit?: boolean;
};

/** Text in one of the kit's 29 text styles (Manrope only). */
export function Txt({ variant = 'bodyM', tone = 'primary', color, align, fit, style, ...rest }: Props) {
  const { type, colors } = useTheme();
  const base = fit || FITTED.has(variant) ? fitLine(type[variant]) : type[variant];
  return <Text {...rest} style={[base, { color: color ?? colors.text[tone] }, align ? { textAlign: align } : null, style]} />;
}
