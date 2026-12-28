import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ConfirmBar, FocusStatusBar, Icon, MapAttribution, NavBar, OsmMap, RideOptionRow, Txt } from '@/components';
import { askHref, askPlan } from '@/data/ask';
import { haptics } from '@/motion/haptics';
import { useTheme } from '@/theme/ThemeProvider';

/** Figma: the Confirm Bar is 151pt tall with the home indicator (the column reserves it until it has measured itself). */
const BAR = 151;

/**
 * Ask Beckon · 03 Plan (leave now) (Figma Light 12019:12777, Dark 12020:13895; 4:24 PM): "At Departures by 4:54 PM", the plan card (the
 * Capitol Hill → SEA mini map and the timeline: pickup 4:28 PM, Departures 4:54 PM with 2 bags, the 6:40 PM flight), Standard selected and
 * the Confirm Bar. "Confirm Standard" opens Ride options; the payment line opens the payment picker.
 */
export default function AskPlan() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const [bar, setBar] = useState(BAR);
  return (
    <View style={[styles.fill, { backgroundColor: colors.bg.canvas }]}>
      <FocusStatusBar style={isDark ? 'light' : 'dark'} />
      <View style={{ paddingTop: insets.top }}>
        <NavBar title={askPlan.title} />
      </View>
      <ScrollView style={styles.fill} contentContainerStyle={[styles.column, { paddingBottom: bar + 24 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.kicker}>
            <Icon name="sparkle" size={14} color={colors.icon.brand} />
            <Txt variant="kicker" tone="brand">
              {askPlan.kicker}
            </Txt>
          </View>
          <Txt variant="displayM">{askPlan.headline}</Txt>
          <Txt variant="bodyM" tone="secondary">
            {askPlan.body}
          </Txt>
        </View>
        <View style={[styles.plan, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
          <View style={styles.mapColumn}>
            {/* Figma: the mini map (112 × 211) 6pt up in a 112 × 196 r16 frame; its credit under it. */}
            <View style={[styles.mapBox, { backgroundColor: colors.bg.canvas }]}>
              <OsmMap area="mini" width={112} height={211} attribution={false} route={{ id: 'mini', progress: 'full' }} style={styles.mini} />
            </View>
            <MapAttribution />
          </View>
          <View style={styles.timeline}>
            {askPlan.steps.map((s) => (
              <View key={s.time} style={styles.step}>
                <Icon name={s.icon} size={18} color={colors.icon.primary} />
                <View style={styles.stepText}>
                  <Txt variant="titleXS">{s.time}</Txt>
                  <Txt variant="metaS" tone="secondary">
                    {s.detail}
                  </Txt>
                </View>
              </View>
            ))}
          </View>
        </View>
        <RideOptionRow type={askPlan.option.id} state="selected" seats={askPlan.option.seats} eta={askPlan.option.eta} price={askPlan.option.price} />
      </ScrollView>
      <View style={styles.bar} onLayout={(e) => setBar(e.nativeEvent.layout.height)}>
        <ConfirmBar
          method={askPlan.method}
          profile={askPlan.profile}
          label={askPlan.confirm}
          onConfirm={() => {
            haptics.start();
            router.push(askHref.ride.standard);
          }}
          onPayment={() => router.push(askHref.ridePay)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  column: { paddingHorizontal: 20, paddingTop: 12, gap: 16 },
  hero: { gap: 8 },
  kicker: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  plan: { borderRadius: 24, borderWidth: 0.5, padding: 12, gap: 16, flexDirection: 'row' },
  mapColumn: { width: 112, gap: 6 },
  mapBox: { width: 112, height: 196, borderRadius: 16, overflow: 'hidden' },
  mini: { position: 'absolute', left: 0, top: -6 },
  timeline: { flex: 1, paddingTop: 6, gap: 18 },
  step: { flexDirection: 'row', gap: 10 },
  stepText: { flex: 1, gap: 2 },
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});
