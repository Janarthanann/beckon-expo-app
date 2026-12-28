import { Children, Fragment, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Txt } from '@/components';
import { images, type ImageKey } from '@/data/images';
import { haptics } from '@/motion/haptics';
import { ThemeProvider, useTheme } from '@/theme/ThemeProvider';

/**
 * Account's shared pieces (Figma page 2:18). Its cards stack Figma `List Row`s (`ListRow`, `icon/primary` glyphs on this page) between
 * `border/default` separators 44pt in (Place Rows: 54pt), on a `bg/surface` card (r24, 0.5pt hairline, 16pt sides): `RowsCard`. Payment,
 * Safety and Trip rows (`DetailRow`, `SafetyRow`, `TripRow`) carry their own divider.
 */

/**
 * A `bg/surface` card (r24, hairline, 16pt sides) of rows with Figma's `Separator`s between them, `separator` points in from the rows'
 * left (44 for List Rows, 54 for Place Rows; `false` for rows with their own divider). `inset`: Figma's 4pt top and bottom padding on
 * cards of 64pt rows.
 */
export function RowsCard({ children, separator = 44, inset = false, style }: { children: ReactNode; separator?: number | false; inset?: boolean; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  const rows = Children.toArray(children);
  return (
    <View style={[styles.card, inset && styles.inset, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }, style]}>
      {rows.map((row, i) => (
        <Fragment key={i}>
          {i > 0 && separator !== false ? <Separator inset={separator} /> : null}
          {row}
        </Fragment>
      ))}
    </View>
  );
}

/**
 * Figma `Separator`: a `border/default` line `inset` points in from the rows' left. Figma draws these 1pt; the app uses the kit's 0.5pt
 * card divider (logged in app-figma-issues.md, as Activity's and Auth's).
 */
export function Separator({ inset = 44 }: { inset?: number }) {
  const { colors } = useTheme();
  return <View style={[styles.separator, { marginLeft: inset, backgroundColor: colors.border.default }]} />;
}

/** A labelled group: Figma's `Label` (a Kicker in `text/secondary`, 16pt in), its card 8pt below, and an optional footnote. */
export function Group({ label, note, children, style }: { label?: string; note?: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.group, style]}>
      {label ? (
        <Txt variant="kicker" tone="secondary" style={styles.label} accessibilityRole="header">
          {label}
        </Txt>
      ) : null}
      {children}
      {note ? <Note>{note}</Note> : null}
    </View>
  );
}

/** Figma `Footnote` under a card: Meta/S `text/tertiary`, 16pt in. */
export function Note({ children }: { children: string }) {
  return (
    <Txt variant="metaS" tone="tertiary" style={styles.note}>
      {children}
    </Txt>
  );
}

/**
 * Figma `Hero` (Business profile 04, Beckon One 05): the photo (r24, no hairline) under a black scrim (clear to 30%, 66% at the bottom),
 * with the kicker (white 85%), the Title/L name (white) and a Meta/S line (white 90%) 20pt in and 18pt up.
 */
export function PhotoHero({ photo, kicker, title, detail, height }: { photo: ImageKey; kicker: string; title: string; detail: string; height: number }) {
  return (
    <View style={[styles.hero, { height }]} accessible accessibilityRole="image" accessibilityLabel={`${kicker}. ${title}. ${detail}`}>
      <Image source={images[photo]} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityIgnoresInvertColors />
      <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.66)']} locations={[0.3, 1]} style={StyleSheet.absoluteFill} />
      <View style={styles.heroText}>
        <Txt variant="kicker" color="rgba(255,255,255,0.85)">
          {kicker}
        </Txt>
        <Txt variant="titleL" color="#FFFFFF">
          {title}
        </Txt>
        <Txt variant="metaS" color="rgba(255,255,255,0.9)">
          {detail}
        </Txt>
      </View>
    </View>
  );
}

// ——— Account · 09 Appearance: the theme previews ———————————————————————————————————————————————————————————————————————————————

/** Figma's miniature screen (78 × 110): a title bar, two cards with lines and the inverse button, in one mode's tokens. */
function PreviewArt() {
  const { colors } = useTheme();
  const bar = (left: number, top: number, width: number, height: number, color: string, radius: number) => (
    <View style={{ position: 'absolute', left, top, width, height, borderRadius: radius, backgroundColor: color }} />
  );
  return (
    <View style={[styles.previewArt, { backgroundColor: colors.bg.canvas }]}>
      {bar(8, 12, 30, 6, colors.text.primary, 3)}
      {bar(8, 26, 62, 30, colors.bg.surface, 7)}
      {bar(14, 34, 34, 4, colors.text.tertiary, 2)}
      {bar(14, 44, 24, 4, colors.text.tertiary, 2)}
      {bar(8, 62, 62, 20, colors.bg.surface, 7)}
      {bar(14, 70, 28, 4, colors.text.tertiary, 2)}
      {bar(18, 92, 42, 10, colors.bg.inverse, 5)}
    </View>
  );
}

/** Figma `Preview` (78 × 110, r12, 0.5pt hairline): Light, Dark, or Automatic (Light, its right half Dark). */
export function ThemePreview({ mode }: { mode: 'system' | 'light' | 'dark' }) {
  const { colors } = useTheme();
  return (
    <View style={styles.preview}>
      <ThemeProvider scheme={mode === 'dark' ? 'dark' : 'light'}>
        <PreviewArt />
      </ThemeProvider>
      {mode === 'system' ? (
        <View style={styles.previewHalf}>
          <View style={styles.previewShift}>
            <ThemeProvider scheme="dark">
              <PreviewArt />
            </ThemeProvider>
          </View>
        </View>
      ) : null}
      {/* The hairline on top: a view's children paint over its own border. */}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.previewEdge, { borderColor: colors.border.default }]} />
    </View>
  );
}

/** A tappable single choice with its own label and Radio (the themes, the app icons): ticks when it changes. */
export function Choice({ selected, label, onPress, children, style }: { selected: boolean; label: string; onPress: () => void; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      onPress={() => {
        if (!selected) haptics.tick();
        onPress();
      }}
      accessibilityRole="radio"
      accessibilityLabel={label}
      aria-checked={selected}
      accessibilityState={{ checked: selected }}
      style={({ pressed }) => [style, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.7 },
  card: { borderRadius: 24, borderWidth: 0.5, overflow: 'hidden', paddingHorizontal: 16 },
  inset: { paddingVertical: 4 },
  separator: { height: 0.5 },
  group: { gap: 8 },
  label: { paddingLeft: 16 },
  note: { paddingHorizontal: 16 },
  hero: { borderRadius: 24, overflow: 'hidden', justifyContent: 'flex-end' },
  heroText: { paddingHorizontal: 20, paddingBottom: 18, gap: 2 },
  preview: { width: 78, height: 110, borderRadius: 12, overflow: 'hidden' },
  previewEdge: { borderRadius: 12, borderWidth: 0.5 },
  previewArt: { width: 78, height: 110 },
  previewHalf: { position: 'absolute', left: 39, top: 0, width: 39, height: 110, overflow: 'hidden' },
  previewShift: { position: 'absolute', left: -39, top: 0 },
});
