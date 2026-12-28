import { StyleSheet, View } from 'react-native';
import { Avatar, ListRow, NavBar, Screen, TipSelector, Txt } from '@/components';
import { images } from '@/data/images';
import { tipsScreen } from '@/data/wallet';
import { Footnote, Group, Section } from '@/features/wallet';
import { useWallet } from '@/store/useWallet';

/**
 * Payment · 10 Tips (Figma Light 12018:18349, Dark 12018:20546, 5:18 PM): the intro; Default tip $3 / $5 / $6 (picked) / Custom; "Ask me to
 * tip after each ride" and "Remember my last tip" (both on); Last tip: Elena Ruiz, today 4:55 PM, Home → SEA Departures, $6.00; the 72-hour
 * note.
 */
export default function Tips() {
  const tip = useWallet((s) => s.tip);
  const askTip = useWallet((s) => s.askTip);
  const rememberTip = useWallet((s) => s.rememberTip);
  const t = tipsScreen;
  return (
    <Screen header={<NavBar title={t.title} />} topGap={12} gap={20}>
      <Txt variant="bodyM" tone="secondary">
        {t.intro}
      </Txt>
      <Section label={t.default}>
        <TipSelector options={t.options} selected={tip} onSelect={(o) => useWallet.getState().setTip(o)} />
      </Section>
      <Group>
        <ListRow icon="hand-coins" label={t.ask} on={askTip} onToggle={(on) => useWallet.getState().setAskTip(on)} />
        <ListRow icon="repeat" label={t.remember} on={rememberTip} onToggle={(on) => useWallet.getState().setRememberTip(on)} />
      </Group>
      <Section label={t.last}>
        <Group padding={[12, 16, 12, 12]}>
          <View style={styles.last} accessible accessibilityLabel={`${t.lastTip.name}, ${t.lastTip.detail}, ${t.lastTip.amount}`}>
            <Avatar size="m" photo={images.avatarElena} />
            <View style={styles.lastText}>
              <Txt variant="labelL">{t.lastTip.name}</Txt>
              <Txt variant="metaS" tone="secondary" numberOfLines={2}>
                {t.lastTip.detail}
              </Txt>
            </View>
            <Txt variant="labelL">{t.lastTip.amount}</Txt>
          </View>
        </Group>
      </Section>
      <Footnote>{t.note}</Footnote>
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Figma (20092:21170): "Today · 4:55 PM · Home → SEA Departures" wraps to two Meta/S lines under the name, so the row grows from the
  // avatar's 40pt to the text's 56 (20 + 2 × 18, no gap) and the avatar and amount stay centred.
  last: { minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 12 },
  lastText: { flex: 1 },
});
