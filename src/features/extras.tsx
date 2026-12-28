import type { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon, FocusStatusBar, Icon, Txt, type IconName } from '@/components';
import { TAB_OF, to } from '@/data/extras';
import { haptics } from '@/motion/haptics';
import { useAccount } from '@/store/useAccount';
import { useTheme } from '@/theme/ThemeProvider';
import { fitLine } from '@/theme/tokens';

/**
 * iOS Extras (Figma page 2:19): the system around Beckon's widgets, drawn on the Figma frames' grid (402 × 874, a 54pt status bar). The
 * system's own chrome (the wallpaper, the frosted placeholders and pills, the Lock Screen's white text) is the same in both modes or
 * comes from Figma's `iOS Wallpaper` component, so it uses the raw values in `SYSTEM`; Beckon's widgets and cards use theme tokens.
 */

/** Figma's system values (Primitives `light/white`, `white-alpha/16`, `black-alpha/40`, and the `iOS Wallpaper` gradients). */
export const SYSTEM = {
  white: '#FFFFFF',
  /** White at 80 / 85 / 90%: the accessories' and photo widgets' second lines. */
  white80: 'rgba(255,255,255,0.8)',
  white90: 'rgba(255,255,255,0.9)',
  /** `white-alpha/16`: app placeholders, the Search pill, the dock and the round Lock Screen accessories. */
  white16: 'rgba(255,255,255,0.16)',
  /** White at 30%: the accessories' ring and bar tracks. */
  white30: 'rgba(255,255,255,0.3)',
  /** `black-alpha/40`: the Lock Screen's flashlight and camera buttons. */
  black40: 'rgba(0,0,0,0.4)',
  /** `iOS Wallpaper` 18091:17101 / 18091:17102: Appearance = Light / Dark, top to bottom (the middle stop at 55%). */
  wallpaper: { light: ['#4F5B63', '#959A96', '#D8CFC1'], dark: ['#0C0F11', '#1F2326', '#36322D'] },
} as const;

/**
 * The previews are drawn on the Figma frame's grid. `top` shifts Figma's y for the device's real status bar (62 on an iPhone 17 Pro;
 * the web has no inset and keeps Figma's 54) and `left` centres the 402-wide grid on other widths.
 */
export function useFrame() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const statusBar = Platform.OS === 'web' || insets.top < 54 ? 54 : insets.top;
  return { top: statusBar - 54, left: (width - 402) / 2 };
}

/**
 * Opens the app where a widget, Live Activity or notification points, as a deep link would: a tab root dismisses the previews back to
 * that tab; a deeper screen goes back to its tab first and opens on top, so Back lands in the app. Another preview opens on top.
 */
export function useOpen() {
  const router = useRouter();
  return (href: Href) => {
    haptics.tap();
    const path = String(href);
    if (path.startsWith('/extras')) return router.push(href);
    const tab = TAB_OF.find(([prefix]) => path === prefix || path.startsWith(`${prefix}/`) || path.startsWith(`${prefix}?`))?.[1];
    if (!tab || tab === path) return router.dismissTo(href);
    router.dismissTo(tab);
    router.push(href);
  };
}

/** Back to the index (or to it, when the preview was opened straight from a link). */
export function useClose() {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace(to.extras));
}

/**
 * Absolutely placed at Figma's x / y, or `bottom` points up from the screen's bottom edge (what iOS pins to the bottom). `hardware`
 * keeps Figma's y as is for what the device fixes in place (the Dynamic Island grows from the cutout at y 11); `center` spans the width.
 */
export function At({ x, y, bottom, center, hardware, style, children }: { x?: number; y?: number; bottom?: number; center?: boolean; hardware?: boolean; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const frame = useFrame();
  const vertical = bottom !== undefined ? { bottom } : { top: (y ?? 0) + (hardware ? 0 : frame.top) };
  const horizontal = center ? { left: 0, right: 0, alignItems: 'center' as const } : { left: frame.left + (x ?? 0) };
  return (
    <View pointerEvents="box-none" style={[styles.at, horizontal, vertical, style]}>
      {children}
    </View>
  );
}

/** Figma's background blur on the web (the native side uses expo-blur). */
const webBlur = (radius: number) => ({ backdropFilter: `blur(${radius}px)`, WebkitBackdropFilter: `blur(${radius}px)` }) as unknown as ViewStyle;

/** The system's frosted material: a fill over a background blur, the content above. */
export function Frost({ radius, fill = SYSTEM.white16, dark, style, children }: { radius: number; fill?: string; dark?: boolean; style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  return (
    <View style={{ borderRadius: radius, overflow: 'hidden' }}>
      {Platform.OS === 'web' ? (
        <View style={[StyleSheet.absoluteFill, webBlur(12), { backgroundColor: fill }]} />
      ) : (
        <>
          <BlurView intensity={24} tint={dark ? 'dark' : 'default'} style={StyleSheet.absoluteFill} />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: fill }]} />
        </>
      )}
      <View style={style}>{children}</View>
    </View>
  );
}

/**
 * Figma `iOS Wallpaper` (Light / Dark by mode) under a preview. Tapping the wallpaper closes the preview (swiping back from anywhere works
 * too); the content sits above and keeps its own taps. `statusBar={false}` hides the device's status bar where Figma shows the story
 * time instead (the Lock Screens, the islands). `blurred` draws the content under a background blur and the Dim, for the long-press
 * menus (08, 10): pass the sharp layer (the card, the menu) as `over`.
 */
export function Wallpaper({ statusBar = true, blurred, over, children }: { statusBar?: boolean; blurred?: boolean; over?: ReactNode; children?: ReactNode }) {
  const { isDark, colors } = useTheme();
  const close = useClose();
  const stops = isDark ? SYSTEM.wallpaper.dark : SYSTEM.wallpaper.light;
  return (
    <View style={styles.screen}>
      <FocusStatusBar style="light" hidden={!statusBar} />
      <LinearGradient colors={[...stops]} locations={[0, 0.55, 1]} style={StyleSheet.absoluteFill} />
      <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityRole="button" accessibilityLabel="Close preview" />
      {children}
      {blurred ? (
        <>
          {Platform.OS === 'web' ? (
            <View pointerEvents="none" style={[StyleSheet.absoluteFill, webBlur(14)]} />
          ) : (
            <BlurView pointerEvents="none" intensity={40} tint={isDark ? 'dark' : 'default'} style={StyleSheet.absoluteFill} />
          )}
          {/* Figma `Dim`: `bg/overlay` at 40% layer opacity over the blurred screen; a tap on it closes the preview. */}
          <Pressable onPress={close} accessibilityRole="button" accessibilityLabel="Close preview" style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg.overlay, opacity: 0.4 }]} />
          {over}
        </>
      ) : null}
    </View>
  );
}

/** A 64pt app placeholder (`white-alpha/16`, r15): Figma's Home Screens keep the other apps anonymous. */
export function AppPlaceholder() {
  return <View style={styles.placeholder} />;
}

/**
 * The Beckon app icon on a Home Screen: the look picked in Account › Appearance; Blue (Figma's App Icon) takes the mode's appearance, so
 * Dark draws the iOS Dark icon (the light-blue hand on the night ground).
 */
export function BeckonIcon({ size = 64, onPress, onLongPress }: { size?: number; onPress?: () => void; onLongPress?: () => void }) {
  const { isDark } = useTheme();
  const look = useAccount((s) => s.appIcon);
  const icon = <AppIcon size={size} look={look} appearance={isDark ? 'dark' : 'default'} />;
  if (!onPress && !onLongPress) return icon;
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={400}
      accessibilityRole="button"
      accessibilityLabel="Beckon"
      accessibilityHint={onLongPress ? 'Long-press for quick actions' : undefined}
      style={({ pressed }) => pressed && styles.pressed}
    >
      {icon}
    </Pressable>
  );
}

/** A row of four apps at Figma's y (x 28, 122, 216, 310); `beckon` puts Beckon's icon first. */
export function AppRow({ y, beckon, onBeckon, onBeckonLong }: { y: number; beckon?: boolean; onBeckon?: () => void; onBeckonLong?: () => void }) {
  return (
    <>
      {[28, 122, 216, 310].map((x, i) => (
        <At key={x} x={x} y={y}>
          {beckon && i === 0 ? <BeckonIcon onPress={onBeckon} onLongPress={onBeckonLong} /> : <AppPlaceholder />}
        </At>
      ))}
    </>
  );
}

/** The Search pill above the dock (89 × 30 at y 716): frosted, a 14pt glass and "Search" (Label/M), white. */
export function SearchPill() {
  return (
    <At x={157} bottom={874 - 746}>
      <Frost radius={16} style={styles.search}>
        <Icon name="magnifying-glass" size={14} color={SYSTEM.white} />
        <Txt variant="labelM" color={SYSTEM.white}>
          Search
        </Txt>
      </Frost>
    </At>
  );
}

/** The dock: four placeholders on frosted glass (374 × 92, r34), 22pt above the bottom edge. */
export function Dock() {
  return (
    <At x={14} bottom={22}>
      <Frost radius={34} style={styles.dock}>
        {[0, 1, 2, 3].map((i) => (
          <AppPlaceholder key={i} />
        ))}
      </Frost>
    </At>
  );
}

/** The Lock Screen's clock: Manrope Bold 100/104, −3%, white, centred at y 108 (Figma's frame; a local style). */
export function LockClock({ time }: { time: string }) {
  const { fonts } = useTheme();
  return (
    <At center y={108}>
      {/* Not a target: a tap on the clock reaches the wallpaper (it closes the preview). */}
      <View pointerEvents="none">
        <Text style={[fitLine({ fontFamily: fonts.bold, fontSize: 100, lineHeight: 104 }), styles.clock]} accessibilityRole="text">
          {time}
        </Text>
      </View>
    </At>
  );
}

/** The line above the clock at y 86: the date (Title/XS, white) or Figma's `Date + Inline` row. */
export function LockDate({ children }: { children: ReactNode }) {
  return (
    <At center y={86}>
      {typeof children === 'string' ? (
        <View pointerEvents="none">
          <Txt variant="titleXS" color={SYSTEM.white}>
            {children}
          </Txt>
        </View>
      ) : (
        children
      )}
    </At>
  );
}

/** The flashlight and camera buttons at the bottom of the Lock Screen (`black-alpha/40` frosted discs, 50pt, white 22pt glyphs). */
export function LockButtons() {
  return (
    <>
      {(['flashlight', 'camera'] as const).map((icon, i) => (
        <At key={icon} x={i ? 306 : 46} bottom={874 - 818}>
          <View accessible accessibilityRole="image" accessibilityLabel={i ? 'Camera' : 'Flashlight'}>
            <Frost radius={25} fill={SYSTEM.black40} dark style={styles.lockButton}>
              <Icon name={icon} size={22} color={SYSTEM.white} />
            </Frost>
          </View>
        </At>
      ))}
    </>
  );
}

export type MenuItem = { key: string; label: string; detail?: string; icon: IconName; onPress?: () => void };

/**
 * The system's context menu (a notification's actions, the app icon's quick actions): `bg/elevated`, r22, `Shadow/Sheet`; rows of
 * Body/L (with a Meta/S line under it when there's a detail) and a 20pt `icon/primary` glyph on the right, split by 0.5pt rules.
 */
export function Menu({ width, items }: { width: number; items: MenuItem[] }) {
  const { colors, effects } = useTheme();
  return (
    <View style={[styles.menuShadow, { width }, effects.shadowSheet]}>
      <View style={[styles.menu, { backgroundColor: colors.bg.elevated }]}>
        {items.map((item, i) => (
          <View key={item.key}>
            {i ? <View style={[styles.rule, { backgroundColor: colors.border.default }]} /> : null}
            <Pressable
              onPress={item.onPress}
              accessibilityRole="button"
              accessibilityLabel={item.detail ? `${item.label}, ${item.detail}` : item.label}
              style={({ pressed }) => [styles.menuRow, item.detail ? styles.menuRow2 : null, pressed && { backgroundColor: colors.bg.subtle }]}
            >
              <View style={styles.flex}>
                <Txt variant="bodyL" numberOfLines={1}>
                  {item.label}
                </Txt>
                {item.detail ? (
                  <Txt variant="metaS" tone="secondary" numberOfLines={1}>
                    {item.detail}
                  </Txt>
                ) : null}
              </View>
              <Icon name={item.icon} size={20} color={colors.icon.primary} />
            </Pressable>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.8 },
  screen: { flex: 1, overflow: 'hidden', backgroundColor: SYSTEM.wallpaper.dark[0] },
  at: { position: 'absolute' },
  placeholder: { width: 64, height: 64, borderRadius: 15, backgroundColor: SYSTEM.white16 },
  search: { width: 89, height: 30, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingLeft: 12, paddingRight: 14 },
  dock: { width: 374, height: 92, flexDirection: 'row', alignItems: 'center', paddingLeft: 14, gap: 30 },
  clock: { color: SYSTEM.white, textAlign: 'center', letterSpacing: -3 },
  lockButton: { width: 50, height: 50, alignItems: 'center', justifyContent: 'center' },
  menuShadow: { borderRadius: 22 },
  menu: { borderRadius: 22, overflow: 'hidden' },
  menuRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 16 },
  menuRow2: { paddingVertical: 10 },
  rule: { height: 0.5 },
});
