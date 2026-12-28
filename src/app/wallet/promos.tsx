import { useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Input, NavBar, PlanCard, Screen } from '@/components';
import { promosScreen, walletHref } from '@/data/wallet';
import { Group, PromoRow, Section } from '@/features/wallet';

/**
 * Payment · 06 Promo codes (Figma Light 12017:15592, Dark 12018:20282, 5:14 PM): "Add a code" (focused, as Figma; the real keyboard rises)
 * with "Add"; Available: COMFORT5, $5 off one Comfort ride, added today · until Dec 31 (Comfort); Offer for you: Beckon One, $9.99 per
 * month (→ Account 05); Used and expired: RAINYDAY, $4 off one ride, expired Nov 1.
 */
export default function PromoCodes() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const p = promosScreen;
  return (
    <Screen header={<NavBar title={p.title} />} topGap={12} gap={20}>
      <View style={styles.add}>
        <View style={styles.flex}>
          <Input
            label={p.input.label}
            icon="ticket"
            placeholder={p.input.placeholder}
            value={code}
            onChangeText={setCode}
            autoFocus
            autoCapitalize="characters"
            autoCorrect={false}
            returnKeyType="done"
            clearable
          />
        </View>
        <View style={styles.addButton}>
          <Button label={p.input.button} variant="secondary" size="medium" onPress={() => Keyboard.dismiss()} />
        </View>
      </View>
      <Section label={p.available}>
        <Group>
          <PromoRow code={p.comfort5.code} detail={p.comfort5.detail} meta={p.comfort5.meta} chip={p.comfort5.chip} />
        </Group>
      </Section>
      <Section label={p.offer}>
        <PlanCard title={p.one.title} subtitle={p.one.subtitle} amount={p.one.amount} period={p.one.period} badge={p.one.badge} onPress={() => router.push(walletHref.beckonOne)} />
      </Section>
      <Section label={p.used}>
        <Group>
          <PromoRow code={p.rainyday.code} detail={p.rainyday.detail} meta={p.rainyday.meta} expired />
        </Group>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  add: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  addButton: { paddingBottom: 4 },
});
