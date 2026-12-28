import { Pressable, StyleSheet, View } from 'react-native';
import { haptics } from '@/motion/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { Txt } from './Txt';

type Props = {
  options: string[];
  selected: number;
  onChange?: (index: number) => void;
};

/**
 * Figma `Segmented Control` 23:38: a 36pt `bg/tile` track (r10) with the 0.5pt hairline; the selected
 * segment lifts on `bg/elevated` (r8, hairline, `Shadow/Card`) with a `text/primary` Label/M, the others `text/secondary`. A new
 * segment ticks.
 */
export function SegmentedControl({ options, selected, onChange }: Props) {
  const { colors, effects } = useTheme();
  return (
    <View style={[styles.track, { backgroundColor: colors.bg.tile, borderColor: colors.border.default }]} accessibilityRole="tablist">
      {options.map((label, i) => {
        const on = i === selected;
        return (
          <Pressable
            key={label}
            onPress={() => {
              if (i !== selected) haptics.tick();
              onChange?.(i);
            }}
            accessibilityRole="tab"
            aria-selected={on}
            style={[styles.segment, on && [styles.thumb, { backgroundColor: colors.bg.elevated, borderColor: colors.border.default }, effects.lift]]}
          >
            <Txt variant="labelM" tone={on ? 'primary' : 'secondary'}>
              {label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 36, borderRadius: 10, borderWidth: 0.5, padding: 2, flexDirection: 'row' },
  segment: { flex: 1, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  thumb: { borderWidth: 0.5 },
});
