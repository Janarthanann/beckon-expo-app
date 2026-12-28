import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeProvider';
import { IconButton } from './IconButton';
import { SheetGrabber } from './SheetGrabber';
import { Txt } from './Txt';

type Props = {
  children: ReactNode;
  /** Tapping the scrim (or the header's close button) closes the sheet. */
  onClose: () => void;
  /** Figma's header row: the title (Title/L) with a plain close button (36, `x`) on the right. */
  title?: string;
  /** Space between sections (Figma 16). */
  gap?: number;
  /** Space under the last item, above the home indicator (Figma 6: 40 = 34 + 6). */
  bottom?: number;
  /** Side padding (20). */
  inset?: number;
  /** Space above the grabber (8). */
  top?: number;
  /** The panel's fill; `bg/surface` by default (pass `bg/elevated` for a sheet that sits over surface cards). */
  background?: string;
  /** Top corner radius (32). */
  radius?: number;
};

/**
 * A sheet over the previous screen, Figma `Sheet` 16069:557: the `bg/overlay` scrim (Figma's overlay on every sheet screen: 40% black in
 * Light, 64% in Dark) and a `bg/surface` panel with 32pt top corners,
 * a 0.5pt `border/default` hairline, the 36 × 5 grabber 8pt from the top, 20pt sides, 16pt between sections and 6pt above the
 * home indicator; optionally the title row with a close button. Use it in a route presented as a transparent modal (`sheet` in
 * app/_layout).
 */
export function BottomSheet({ children, onClose, title, gap = 16, bottom = 6, inset = 20, top = 8, background, radius = 32 }: Props) {
  const { colors, effects } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <Animated.View entering={FadeIn.duration(180)} style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg.overlay }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
      </Animated.View>
      <Animated.View
        entering={SlideInDown.duration(260)}
        style={[
          styles.sheet,
          {
            borderTopLeftRadius: radius,
            borderTopRightRadius: radius,
            borderColor: colors.border.default,
            backgroundColor: background ?? colors.bg.surface,
            paddingTop: top,
            paddingHorizontal: inset,
            paddingBottom: insets.bottom + bottom,
            gap,
          },
          effects.shadowSheet,
        ]}
      >
        <View style={styles.grabber}>
          <SheetGrabber />
        </View>
        {title ? (
          <View style={styles.header}>
            <Txt variant="titleL" style={styles.title}>
              {title}
            </Txt>
            <IconButton icon="x" variant="plain" size="small" accessibilityLabel="Close" onPress={onClose} />
          </View>
        ) : null}
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'flex-end' },
  // The hairline runs round the top and sides (the bottom edge is off screen).
  sheet: { borderWidth: 0.5, borderBottomWidth: 0 },
  grabber: { height: 5, justifyContent: 'center' },
  header: { minHeight: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: { flexShrink: 1 },
});
