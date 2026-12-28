import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from '@/theme/ThemeProvider';

type Props = {
  radius: number;
  /** Figma's background blur radius (`Blur/Glass` is 24). */
  blur?: number;
  /** Paint opacity over `bg/glass` (the Tab Bar uses 0.72). */
  opacity?: number;
  /** Adds the 0.5pt `border/default` hairline (or pass a colour: the tab bars use `border/strong`). */
  hairline?: boolean | string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

/** On the web Figma's blur radius maps to a CSS blur of half its size. */
const webBlur = (radius: number) => ({ backdropFilter: `blur(${radius / 2}px)`, WebkitBackdropFilter: `blur(${radius / 2}px)` }) as unknown as ViewStyle;

/**
 * The kit's glass material (the tab bars, the Glass round buttons): a background blur under `bg/glass`, so the
 * content scrolling underneath shows through, softened. The children sit in their own view above the blur.
 */
export function Glass({ radius, blur = 24, opacity = 1, hairline, style, children }: Props) {
  const { colors, scheme } = useTheme();
  return (
    <View style={[{ borderRadius: radius, overflow: 'hidden' }, hairline ? { borderWidth: 0.5, borderColor: typeof hairline === 'string' ? hairline : colors.border.default } : null]}>
      {Platform.OS === 'web' ? (
        <View style={[StyleSheet.absoluteFill, webBlur(blur)]} />
      ) : (
        <BlurView intensity={blur * 2} tint={scheme === 'dark' ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
      )}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg.glass, opacity }]} />
      <View style={style}>{children}</View>
    </View>
  );
}
