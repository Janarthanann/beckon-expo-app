import { useState, type Ref } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon, type IconName } from './Icon';
import { Txt } from './Txt';

type Props = Omit<TextInputProps, 'style' | 'secureTextEntry'> & {
  ref?: Ref<TextInputInstance>;
  label?: string;
  icon?: IconName;
  /** A password: hides the text and shows the eye toggle (Figma `Trailing icon`, `icon/secondary`). */
  secure?: boolean;
  /** Leave the eye toggle off a secure field ("Confirm password"). */
  revealToggle?: boolean;
  /** Error message under the field (Figma `State=Error`, with the warning icon). */
  error?: string;
  /** Hint under the field when there's no error (Figma `Show helper`). */
  helper?: string;
  /** Show the clear button whenever the field has text (Figma `Focused` and `Filled` both show the trailing `x`). */
  clearable?: boolean;
};

/**
 * Figma `Input`: Label/M label over a 52pt field (r14, `bg/surface`, hairline). Focused draws the
 * `border/brand` outline; Error draws `border/danger` and the message in `text/danger`.
 */
export function Input({ ref, label, icon, secure, revealToggle = true, error, helper, clearable, onFocus, onBlur, ...rest }: Props) {
  const { colors, type } = useTheme();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  const border = error ? colors.border.danger : focused ? colors.border.brand : colors.border.default;
  return (
    <View style={styles.wrap}>
      {label ? (
        <Txt variant="labelM" tone="secondary">
          {label}
        </Txt>
      ) : null}
      <View style={[styles.field, { backgroundColor: colors.bg.surface, borderColor: border, borderWidth: error || focused ? 1.5 : 0.5 }]}>
        {icon ? <Icon name={icon} size={20} color={colors.icon.secondary} /> : null}
        <TextInput
          {...rest}
          ref={ref}
          secureTextEntry={secure && hidden}
          placeholderTextColor={colors.text.tertiary}
          selectionColor={colors.bg.brand}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[type.bodyL, styles.input, { color: colors.text.primary }, NO_OUTLINE]}
        />
        {secure && revealToggle ? (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
          >
            <Icon name={hidden ? 'eye' : 'eye-slash'} size={20} color={colors.icon.secondary} />
          </Pressable>
        ) : null}
        {error ? (
          <Icon name="warning" size={20} color={colors.icon.danger} />
        ) : clearable && rest.value ? (
          <Pressable onPress={() => rest.onChangeText?.('')} hitSlop={12} accessibilityRole="button" accessibilityLabel="Clear">
            <Icon name="x" size={20} color={colors.icon.tertiary} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Txt variant="bodyS" tone="danger">
          {error}
        </Txt>
      ) : helper ? (
        <Txt variant="bodyS" tone="secondary">
          {helper}
        </Txt>
      ) : null}
    </View>
  );
}

/** The browser's own focus ring; the field draws its `border/brand` outline instead. */
const NO_OUTLINE = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null;

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  field: { height: 52, borderRadius: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 10 },
  // minWidth 0 lets the web's input shrink in narrow fields (Quick add's macros) so the clear button stays inside.
  input: { flex: 1, minWidth: 0, height: 52, paddingVertical: 0 },
});
