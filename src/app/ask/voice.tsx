import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconButton, NavBar, Screen, Txt } from '@/components';
import { askChrome, askHref, askVoice } from '@/data/ask';
import { useAskBack } from '@/features/ask';
import { GrowBar, haptics, useStagger } from '@/motion';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Ask Beckon · 04 Voice (Figma Light 12019:12828, Dark 12020:13930; 12:48 PM): "Listening" over the question as it's heard ("right now?"
 * still settling, in `text/tertiary`), the Apple Blue waveform (25 bars, rising once) and the controls: type instead, the stop button
 * ("Tap to finish": the question goes to its thread, 05) and cancel.
 */
export default function AskVoice() {
  const router = useRouter();
  const back = useAskBack();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const stagger = useStagger(askVoice.bars.length, { each: 420, gap: 24 });
  const finish = () => {
    haptics.success();
    router.replace(askHref.pike);
  };
  return (
    <Screen header={<NavBar title={askChrome.title} leading="close" onBack={back} />} scroll={false} topGap={156} gap={0} bottomInset={false} bottomGap={insets.bottom + 30}>
      <View style={styles.transcript}>
        <Txt variant="kicker" tone="brand" align="center">
          {askVoice.kicker}
        </Txt>
        <Txt variant="displayL" align="center" style={styles.heard}>
          {askVoice.heard}
          <Txt variant="displayL" tone="tertiary">
            {askVoice.settling}
          </Txt>
        </Txt>
      </View>
      <View style={styles.wave} accessibilityLabel="Listening">
        {askVoice.bars.map((height, i) => (
          <GrowBar key={i} stagger={stagger} index={i} size={height} style={[styles.bar, { backgroundColor: colors.icon.brand }]} />
        ))}
      </View>
      <View style={styles.spacer} />
      <View style={styles.controls}>
        <IconButton icon="chat-circle-text" variant="lifted" size={44} iconSize={20} accessibilityLabel="Type instead" onPress={back} />
        <Pressable onPress={finish} accessibilityRole="button" accessibilityLabel="Finish" style={({ pressed }) => [styles.stop, { backgroundColor: colors.bg.brandSolid }, pressed && styles.pressed]}>
          <View style={[styles.stopGlyph, { backgroundColor: colors.icon.onBrand }]} />
        </Pressable>
        <IconButton icon="x" variant="lifted" size={44} iconSize={20} accessibilityLabel="Cancel" onPress={back} />
      </View>
      <Txt variant="metaS" tone="secondary" align="center" style={styles.finish}>
        {askVoice.finish}
      </Txt>
    </Screen>
  );
}

const styles = StyleSheet.create({
  transcript: { alignItems: 'center', gap: 14 },
  heard: { maxWidth: 320 },
  // Figma: 245 × 72 at y 476, 110 under the question; 5pt bars 5 apart, centred.
  wave: { marginTop: 110, height: 72, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  bar: { width: 5, borderRadius: 2.5 },
  spacer: { flex: 1 },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 36 },
  stop: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center' },
  stopGlyph: { width: 22, height: 22, borderRadius: 6 },
  pressed: { opacity: 0.85 },
  finish: { marginTop: 16 },
});
