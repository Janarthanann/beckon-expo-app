import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, type TextInputInstance } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Chip, Icon, IconTile, Input, NavBar, Screen, Txt } from '@/components';
import { lostCopy } from '@/data/activity';
import { haptics, withHaptic } from '@/motion/haptics';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Activity · 04 Lost item (Figma Light 18091:17323, Dark 18091:17695; 5:44 PM): "What did you leave behind?" on Thursday's ride with
 * Daniel Cho: the item chips (Umbrella chosen), "Describe it" (focused, as Figma: the keyboard rises and "Send to Daniel" rides on it),
 * the number to reach Maya (masked for Daniel) and how it works. Presentation: card.
 */
export default function LostItem() {
  const router = useRouter();
  const { colors } = useTheme();
  const [item, setItem] = useState<string>(lostCopy.items[0]);
  const [describe, setDescribe] = useState<string>(lostCopy.describe.value);
  const [phone, setPhone] = useState<string>(lostCopy.phone.value);
  const describeRef = useRef<TextInputInstance>(null);
  // Figma draws "Describe it" focused. Focus it once the screen has slid in (not `autoFocus`): the keyboard then rises after the screen's
  // keyboard lift is listening, so "Send to Daniel" rides up on it.
  useEffect(() => {
    const t = setTimeout(() => describeRef.current?.focus(), 450);
    return () => clearTimeout(t);
  }, []);
  const send = () => {
    haptics.success();
    router.back();
  };
  return (
    // The footer's ground starts at the button itself (no 24pt band, no fade): the real keyboard is taller than Figma's (iOS keeps its
    // predictive row), so a band above "Send to Daniel" would cover the focused "Describe it".
    <Screen
      header={<NavBar title={lostCopy.title} />}
      topGap={12}
      gap={20}
      avoidKeyboard
      footerFade={false}
      footerBand={0}
      footer={<Button label={lostCopy.action} block disabled={!describe.trim()} onPress={send} />}
    >
      <View>
        <IconTile icon="umbrella" size={56} radius={18} iconSize={28} color={colors.icon.primary} />
        <Txt variant="titleL" style={styles.heading}>
          {lostCopy.heading}
        </Txt>
        <Txt variant="metaM" tone="secondary" style={styles.meta}>
          {lostCopy.meta}
        </Txt>
      </View>
      <View style={styles.chips} accessibilityRole="radiogroup">
        {lostCopy.items.map((i) => (
          <Chip key={i} label={i} size="large" tone={i === item ? 'selected' : 'neutral'} onPress={withHaptic(() => setItem(i), 'tick')} />
        ))}
      </View>
      <Input ref={describeRef} label={lostCopy.describe.label} value={describe} onChangeText={setDescribe} clearable returnKeyType="done" />
      <Input label={lostCopy.phone.label} icon="phone" value={phone} onChangeText={setPhone} clearable keyboardType="phone-pad" helper={lostCopy.phone.helper} />
      <View style={[styles.how, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
        <Icon name="chat-circle-dots" size={20} color={colors.icon.brand} />
        <View style={styles.text}>
          <Txt variant="labelL">{lostCopy.how.title}</Txt>
          <Txt variant="bodyS" tone="secondary">
            {lostCopy.how.body}
          </Txt>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { marginTop: 16 },
  meta: { marginTop: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  how: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 16, borderRadius: 20, borderWidth: 0.5 },
  text: { flex: 1, gap: 2 },
});
