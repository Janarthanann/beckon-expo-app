import { Platform, Pressable, StyleSheet, TextInput, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon } from './Icon';
import { Txt } from './Txt';

type Props = {
  /** Figma `Placeholder` ("Search places"). */
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  autoFocus?: boolean;
  /** Draw it as a button that opens a search screen. */
  onPress?: () => void;
  /** The keyboard's Search key. */
  onSubmit?: () => void;
  /** Figma `Voice`: the trailing microphone (on by default); pass a handler to make it a button. */
  voice?: boolean;
  onVoice?: () => void;
  style?: StyleProp<ViewStyle>;
};

/**
 * Figma `Search Field` 25:110: a 48pt pill (r24) in `bg/elevated` with the 0.5pt `border/default`
 * hairline and the `Shadow/Card` lift, a 20pt magnifier, the Body/M placeholder in `text/secondary` and an optional 20pt mic (both
 * glyphs `icon/secondary`).
 */
export function SearchField({ placeholder = 'Search places', value, onChangeText, autoFocus, onPress, onSubmit, voice = true, onVoice, style }: Props) {
  const { colors, type, effects } = useTheme();
  const field = [styles.field, { backgroundColor: colors.bg.elevated, borderColor: colors.border.default }, effects.lift, style];
  const glass = <Icon name="magnifying-glass" size={20} color={colors.icon.secondary} />;
  const mic = voice ? (
    <Pressable onPress={onVoice} disabled={!onVoice} hitSlop={12} accessibilityRole="button" accessibilityLabel="Search by voice">
      <Icon name="microphone" size={20} color={colors.icon.secondary} />
    </Pressable>
  ) : null;
  if (onPress) {
    return (
      <Pressable onPress={onPress} accessibilityRole="search" accessibilityLabel={placeholder} style={({ pressed }) => [field, pressed && styles.pressed]}>
        {glass}
        <Txt variant="bodyM" tone="secondary" numberOfLines={1} style={styles.text}>
          {placeholder}
        </Txt>
        {mic}
      </Pressable>
    );
  }
  return (
    <Pressable style={field} accessible={false}>
      {glass}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.text.secondary}
        selectionColor={colors.bg.brand}
        autoFocus={autoFocus}
        autoCorrect={false}
        returnKeyType="search"
        onSubmitEditing={onSubmit}
        clearButtonMode="while-editing"
        accessibilityRole="search"
        style={[type.bodyM, styles.input, NO_OUTLINE, { color: colors.text.primary }]}
      />
      {mic}
    </Pressable>
  );
}

/** The browser's own focus ring; the pill is the field. */
const NO_OUTLINE = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null;

const styles = StyleSheet.create({
  field: { height: 48, borderRadius: 24, borderWidth: 0.5, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 10 },
  text: { flex: 1 },
  input: { flex: 1, minWidth: 0, height: 48, paddingVertical: 0 },
  pressed: { opacity: 0.7 },
});
