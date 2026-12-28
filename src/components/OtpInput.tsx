import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useTheme } from '@/theme/ThemeProvider';
import { Txt } from './Txt';

type Props = {
  value: string;
  onChangeText: (code: string) => void;
  length?: number;
  autoFocus?: boolean;
};

/**
 * Figma `OTP Cell` × 6: one hidden number field drawn as cells. Filled cells show the digit (Title/L),
 * the next one is Active (1.5pt `border/brand` with a caret), the rest are Empty. Tap the row to type;
 * iOS offers the code from Mail or Messages.
 */
export function OtpInput({ value, onChangeText, length = 6, autoFocus }: Props) {
  const { colors } = useTheme();
  const input = useRef<TextInputInstance>(null);
  const [focused, setFocused] = useState(false);
  const caret = useSharedValue(1);
  useEffect(() => {
    if (focused) caret.value = withRepeat(withTiming(0, { duration: 500 }), -1, true);
    else {
      cancelAnimation(caret);
      caret.value = 1;
    }
  }, [focused, caret]);
  const blink = useAnimatedStyle(() => ({ opacity: caret.value }));
  const active = value.length < length ? value.length : -1;

  return (
    <Pressable onPress={() => input.current?.focus()} accessible={false}>
      <View style={styles.row}>
        {Array.from({ length }, (_, i) => (
          <View
            key={i}
            style={[
              styles.cell,
              { backgroundColor: colors.bg.surface },
              i === active ? { borderWidth: 1.5, borderColor: colors.border.brand } : { borderWidth: 1, borderColor: colors.border.default },
            ]}
          >
            {value[i] ? (
              <Txt variant="titleL">{value[i]}</Txt>
            ) : i === active ? (
              <Animated.View style={[styles.caret, { backgroundColor: colors.bg.brand }, blink]} />
            ) : null}
          </View>
        ))}
      </View>
      <TextInput
        ref={input}
        value={value}
        onChangeText={(t) => onChangeText(t.replace(/\D/g, '').slice(0, length))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={length}
        autoFocus={autoFocus}
        caretHidden
        accessibilityLabel="Verification code"
        style={styles.hidden}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  cell: { width: 52, height: 60, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  caret: { width: 2, height: 24, borderRadius: 1 },
  hidden: { position: 'absolute', width: 1, height: 1, opacity: 0, outlineStyle: 'none' } as object,
});
