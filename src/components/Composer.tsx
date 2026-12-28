import { useState } from 'react';
import { Platform, StyleSheet, TextInput, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { IconButton } from './IconButton';

type Props = {
  placeholder?: string;
  onSend: (text: string) => void;
  onMic?: () => void;
  /** VoiceOver's name for the field and the mic ("Message Beckon" / "Talk to Beckon" by default; a person's chat passes its own). */
  fieldLabel?: string;
  micLabel?: string;
};

/**
 * Figma `Composer` 27:105 (Ask Beckon): a 49pt `bg/surface` pill (0.5pt hairline; 18pt left, 6pt right) with the Body/M field ("Ask
 * Beckon" in `text/tertiary`), a plain small mic and the Apple Blue send button (Icon Button Brand, small).
 */
export function Composer({ placeholder = 'Ask Beckon', onSend, onMic, fieldLabel = 'Message Beckon', micLabel = 'Talk to Beckon' }: Props) {
  const { colors, type } = useTheme();
  const [text, setText] = useState('');
  const send = () => {
    const t = text.trim();
    if (!t) return;
    onSend(t);
    setText('');
  };
  return (
    <View style={[styles.pill, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
      <TextInput
        value={text}
        onChangeText={setText}
        onSubmitEditing={send}
        placeholder={placeholder}
        placeholderTextColor={colors.text.tertiary}
        selectionColor={colors.bg.brand}
        returnKeyType="send"
        accessibilityLabel={fieldLabel}
        style={[type.bodyM, styles.input, styles.web, { color: colors.text.primary }]}
      />
      <IconButton icon="microphone" variant="plain" size="small" accessibilityLabel={micLabel} onPress={onMic} />
      <IconButton icon="paper-plane-right" variant="brand" size="small" accessibilityLabel="Send" onPress={send} />
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { height: 49, borderRadius: 999, borderWidth: 0.5, flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 18, paddingRight: 6 },
  input: { flex: 1, height: 44, paddingVertical: 0 },
  // The browser's own focus ring; the pill is the field.
  web: Platform.select({ web: { outlineStyle: 'none' } as object, default: {} }),
});
