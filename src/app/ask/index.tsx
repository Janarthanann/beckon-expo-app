import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LogoGlyph, PromptCard, Screen, Txt } from '@/components';
import { askHome } from '@/data/ask';
import { AskComposer, AskNavBar } from '@/features/ask';

/**
 * Ask Beckon · 01 Ask (Figma Light 12019:12583, Dark 12020:13818; 4:22 PM): the 56pt Logo Glyph, "Hi Maya, where are you headed?" and
 * four prompts (Try asking): SEA by 5:30, Pike Place, the usual Monday ride and sharing with Jordan, over the composer. Each prompt opens
 * its thread (sharing opens Share trip status); the mic opens Voice.
 */
export default function Ask() {
  const router = useRouter();
  const rows = [askHome.prompts.slice(0, 2), askHome.prompts.slice(2, 4)];
  return (
    // The prompts end 17pt over the composer: its band starts just above it, with no fade over the cards.
    <Screen
      header={<AskNavBar />}
      topGap={80}
      gap={0}
      bottomGap={17}
      footer={<AskComposer />}
      footerFade={false}
      footerBand={8}
      avoidKeyboard
      contentStyle={styles.column}
    >
      <View style={styles.hero}>
        <View style={styles.glyph}>
          <LogoGlyph size={56} />
        </View>
        <Txt variant="displayM" align="center" style={styles.greeting}>
          {askHome.greeting}
        </Txt>
        <Txt variant="bodyM" tone="secondary" align="center" style={styles.sub}>
          {askHome.sub}
        </Txt>
      </View>
      {/* The prompts sit just over the composer; the hero keeps its place under the nav bar. */}
      <View style={styles.spacer} />
      <Txt variant="kicker" tone="secondary">
        {askHome.kicker}
      </Txt>
      <View style={styles.prompts}>
        {rows.map((row) => (
          <View key={row[0].prompt} style={styles.row}>
            {row.map((p) => (
              <PromptCard key={p.prompt} icon={p.icon} prompt={p.prompt} height={128} onPress={() => router.push(p.href)} />
            ))}
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  column: { flexGrow: 1 },
  hero: { alignItems: 'center', gap: 14 },
  glyph: { width: 56, height: 56 },
  greeting: { maxWidth: 320 },
  sub: { maxWidth: 300 },
  spacer: { flexGrow: 1, minHeight: 32 },
  prompts: { marginTop: 8, gap: 10 },
  row: { flexDirection: 'row', gap: 10 },
});
