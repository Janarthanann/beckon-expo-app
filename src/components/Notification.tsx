import type { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from '@/theme/ThemeProvider';
import { fitLine } from '@/theme/tokens';
import { AppIcon } from './AppIcon';
import { Icon, type IconName } from './Icon';

type Props = {
  title: string;
  body: string;
  time: string;
  /** Figma `Type=Time Sensitive`: the iOS "TIME SENSITIVE" label above the title, for alerts that can't wait. */
  timeSensitive?: boolean;
  /** Replaces the "TIME SENSITIVE" label text. */
  label?: string;
  /** Corner radius: 22 in the component, 20 inside Onboarding's lock-screen preview. */
  radius?: number;
  /** Figma `Style=In-app`: a 22pt icon (e.g. `car`) on a 38pt `bg/surface` disc ("Icon disc", 0.5pt `border/default`) instead of the app icon. */
  icon?: IconName;
  /** The in-app glyph's colour: `icon/primary` by default (Home 05 Notifications draws them in `icon/brand`). */
  iconColor?: string;
  /**
   * The app icon on a system notification, 38pt: Beckon's (Light) icon by default, as Figma's in-app previews draw it. The iOS Extras
   * Lock and Home Screens pass the icon the device shows (its Dark appearance in Dark, the look picked in Account › Appearance).
   */
  appIcon?: ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
};

/**
 * Figma `Notification` 26:164: an iOS lock-screen notification ("Elena is here", 4:28 PM). Frosted glass (`bg/glass`: white at
 * 72% in Light, 12% in Dark, over a 30pt background blur), the Beckon app icon, title and body, and the time on the right.
 */
export function Notification({ title, body, time, timeSensitive, label, radius = 22, icon, iconColor, appIcon, onPress, onLongPress }: Props) {
  const { colors, fonts, isDark } = useTheme();
  const text = (size: number, family: string, color: string, letterSpacing = 0, lineHeight?: number) => ({
    fontFamily: family,
    fontSize: size,
    lineHeight: lineHeight ?? Math.round(size * 1.34),
    letterSpacing,
    color,
  });
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={!onPress && !onLongPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.card, { borderRadius: radius }, pressed && { transform: [{ scale: 0.98 }] }]}
    >
      {Platform.OS === 'web' ? (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg.glass }, styles.webBlur]} />
      ) : (
        <BlurView intensity={30} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill}>
          <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg.glass }]} />
        </BlurView>
      )}
      {icon ? (
        <View style={[styles.disc, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
          <Icon name={icon} size={22} color={iconColor} />
        </View>
      ) : (
        // A View around the bare Svg: on the web an unpositioned <svg> paints under the absolute glass layer and gets its blur.
        <View>{appIcon ?? <AppIcon size={38} />}</View>
      )}
      <View style={styles.text}>
        {timeSensitive ? <Text style={text(11, fonts.semibold, colors.text.secondary, 0.44, 15)}>{label ?? 'TIME SENSITIVE'}</Text> : null}
        <Text style={text(15, fonts.semibold, colors.text.primary, 0, 20)} numberOfLines={1}>
          {title}
        </Text>
        <Text style={text(14, fonts.regular, colors.text.primary, 0, 18)}>{body}</Text>
      </View>
      {/* Figma's 13/12 is tighter than Manrope's own line: `fitLine` keeps the 12pt box without iOS clipping the glyphs' tops. */}
      <Text style={fitLine(text(13, fonts.medium, colors.text.secondary, 0.13, 12))}>{time}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 14, borderRadius: 22, overflow: 'hidden' },
  text: { flex: 1, gap: 2 },
  disc: { width: 38, height: 38, borderRadius: 19, borderWidth: 0.5, alignItems: 'center', justifyContent: 'center' },
  // On web, expo-blur over-saturates; a plain backdrop filter matches Figma's 30pt blur.
  webBlur: { backdropFilter: 'blur(15px)' } as object,
});
