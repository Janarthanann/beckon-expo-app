import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOut } from 'react-native-reanimated';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon } from './Icon';
import { Txt } from './Txt';

type Props = {
  message: string;
  /** Called after `duration` ms, to hide it. */
  onHide?: () => void;
  duration?: number;
  /** Makes the toast a link (e.g. Ask Beckon 07's "Ride scheduled" → Scheduled rides); `actionHint` tells VoiceOver where it goes. */
  onPress?: () => void;
  actionHint?: string;
};

/** Figma `Toast` 27:139: an inverse pill with a 20pt Apple Blue (`bg/brand-solid`) badge and a white check ("Trip shared with Jordan"), rising in above the tab bar. */
export function Toast({ message, onHide, duration = 2600, onPress, actionHint }: Props) {
  const { colors, effects } = useTheme();
  useEffect(() => {
    if (!onHide) return;
    const t = setTimeout(onHide, duration);
    return () => clearTimeout(t);
  }, [onHide, duration]);
  const pill = (
    <Animated.View
      entering={FadeInDown.duration(220)}
      exiting={FadeOut.duration(180)}
      accessibilityRole={onPress ? undefined : 'alert'}
      style={[styles.pill, { backgroundColor: colors.bg.inverse }, effects.shadowCard]}
    >
      <View style={[styles.badge, { backgroundColor: colors.bg.brandSolid }]}>
        <Icon name="check" size={12} color={colors.icon.onBrand} />
      </View>
      <Txt variant="labelM" tone="onInverse">
        {message}
      </Txt>
    </Animated.View>
  );
  if (!onPress) return pill;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={message} accessibilityHint={actionHint} style={({ pressed }) => pressed && styles.pressed}>
      {pill}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: { alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12, paddingLeft: 14, paddingRight: 18, borderRadius: 999 },
  badge: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.85 },
});
