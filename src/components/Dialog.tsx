import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { useTheme } from '@/theme/ThemeProvider';
import { Txt } from './Txt';

/** A dialog centered over a `bg/overlay` scrim (or `scrim`, e.g. Figma's black 40% `Dim` in both modes). Use it in a route presented as a transparent modal. Tapping the scrim calls `onDismiss`. */
export function DialogOverlay({ children, onDismiss, scrim }: { children: ReactNode; onDismiss?: () => void; scrim?: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.screen}>
      <Animated.View entering={FadeIn.duration(160)} style={[StyleSheet.absoluteFill, { backgroundColor: scrim ?? colors.bg.overlay }]}>
        {onDismiss ? <Pressable style={StyleSheet.absoluteFill} onPress={onDismiss} accessibilityLabel="Close" /> : null}
      </Animated.View>
      <Animated.View entering={ZoomIn.duration(200)}>{children}</Animated.View>
    </View>
  );
}

type AlertProps = {
  title: string;
  message: string;
  /** The buttons, stacked 8pt apart. */
  children: ReactNode;
};

/** Figma `Alert`: a 300pt `bg/elevated` card with a Title/S, a centered Body/M message and stacked buttons. */
export function Alert({ title, message, children }: AlertProps) {
  const { colors, effects } = useTheme();
  return (
    <View style={[styles.alert, { backgroundColor: colors.bg.elevated }, effects.shadowSheet]} accessibilityRole="alert">
      <Txt variant="titleS" align="center">
        {title}
      </Txt>
      <Txt variant="bodyM" tone="secondary" align="center">
        {message}
      </Txt>
      <View style={styles.buttons}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  alert: { width: 300, borderRadius: 24, paddingTop: 24, paddingHorizontal: 20, paddingBottom: 20, gap: 8 },
  buttons: { gap: 8, paddingTop: 12, alignSelf: 'stretch' },
});
