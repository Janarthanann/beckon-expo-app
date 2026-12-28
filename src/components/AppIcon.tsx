import Svg, { ClipPath, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { CORNER_SMOOTHING, LOGO_BLUE, LOGO_HAND, MARK, MARK_SHARE, markTransform, squirclePath, useSvgId } from './Logo';

/** The mark's box on the app icon: 60% of the tile, as Figma's 153.6 `Mark · HandWaving` on the 256 master. */
export const APP_ICON_MARK_SHARE = MARK_SHARE;
/** The 256 master's corner radius (Figma App Icon 17:48 and Alt App Icon 14112:38: 57.27, 60% smoothing). */
export const APP_ICON_CORNER = 57.27;

export type AppIconAppearance = 'default' | 'light' | 'dark' | 'tinted' | 'clear';
/** The alternate icons people pick in Account › Appearance (Figma Alt App Icon 14112:38); Blue is the App Icon itself. */
export type AppIconLook = 'blue' | 'paper' | 'night' | 'mono';

type Shade = {
  /** Top-to-bottom gradient stops (colour, offset), or one colour. */
  ground: readonly (readonly [string, number])[] | string;
  mark: string;
  /** An inside edge, `width` in 256ths of the tile; `hairline` = the theme's `border/default`, never under 0.5pt. */
  rim?: { width: number; color: string };
};

const HAIRLINE = 'hairline';
const BLUE: Shade = { ground: LOGO_BLUE, mark: LOGO_HAND };
const NIGHT_GROUND = [['#26262A', 0], ['#0E0E10', 1]] as const;

/** The iOS appearances (raw colours, as icons are images), as Figma's App Icon variants. */
const APPEARANCES: Record<AppIconAppearance, Shade> = {
  default: BLUE,
  light: BLUE,
  dark: { ground: NIGHT_GROUND, mark: '#409CFF' },
  tinted: { ground: '#000000', mark: '#C7C7CC' },
  clear: { ground: '#F2F2F7', mark: '#8E8E93', rim: { width: 2, color: 'rgba(255,255,255,0.28)' } },
};

/** The alternate icons, as Figma's Alt App Icon variants (Blue = the App Icon). */
const LOOKS: Record<AppIconLook, Shade> = {
  blue: BLUE,
  paper: { ground: [['#FFFFFF', 0], ['#F0EDE5', 1]], mark: LOGO_BLUE },
  night: { ground: NIGHT_GROUND, mark: '#FFFFFF' },
  mono: { ground: '#FFFFFF', mark: '#1D1D1F', rim: { width: 1, color: 'rgba(0,0,0,0.06)' } },
};

type Props = {
  size?: number;
  /** App Icon: Default (= Light: the white hand on Apple Blue), or the iOS 26 Dark, Tinted and Clear icons. */
  appearance?: AppIconAppearance;
  /** An alternate icon (Account › Appearance): Blue (the default, drawn in `appearance`), Paper, Night or Mono. */
  look?: AppIconLook;
  /** A 0.5pt `border/default` hairline round the tile, so a pale icon (Paper, Mono) holds on a white card. */
  hairline?: boolean;
};

/**
 * App Icon (Figma 17:48) and the alternate icons (Alt App Icon 14112:38): a 256 tile (r 57.27, 60% smoothing) with HandWaving (Fill)
 * in a box 60% of its width at Figma's optical centre. Blue (Default, Light): white on #0040DD. Dark: #409CFF on #26262A → #0E0E10.
 * Tinted: #C7C7CC on black. Clear: #8E8E93 on #F2F2F7 with a white 28% inside edge. Paper: #0040DD on #FFFFFF → #F0EDE5. Night: white
 * on #26262A → #0E0E10. Mono: ink #1D1D1F on white with a 6% inside edge. The PNGs in `assets/` are rendered from the same numbers.
 */
export function AppIcon({ size = 38, appearance = 'default', look = 'blue', hairline }: Props) {
  const { colors } = useTheme();
  const id = useSvgId('beckon-icon');
  const shade = look === 'blue' ? APPEARANCES[appearance] : LOOKS[look];
  const k = size / 256;
  const tile = squirclePath(size, APP_ICON_CORNER * k, CORNER_SMOOTHING);
  const rim = hairline ? { width: 0.5 / k, color: HAIRLINE } : shade.rim;
  const rimWidth = rim ? (rim.color === HAIRLINE ? 0.5 : rim.width * k) : 0;
  const ground = typeof shade.ground === 'string' ? shade.ground : `url(#${id}-g)`;
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Defs>
        {typeof shade.ground !== 'string' ? (
          <LinearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
            {shade.ground.map(([color, offset]) => (
              <Stop key={offset} offset={offset} stopColor={color} />
            ))}
          </LinearGradient>
        ) : null}
        {rim ? (
          <ClipPath id={`${id}-c`}>
            <Path d={tile} />
          </ClipPath>
        ) : null}
      </Defs>
      <Path d={tile} fill={ground} />
      <Path d={MARK} fill={shade.mark} transform={markTransform(size, APP_ICON_MARK_SHARE)} />
      {/* An inside edge: a doubled stroke clipped to the tile. */}
      {rim ? <Path d={tile} fill="none" stroke={rim.color === HAIRLINE ? colors.border.default : rim.color} strokeWidth={rimWidth * 2} clipPath={`url(#${id}-c)`} /> : null}
    </Svg>
  );
}
