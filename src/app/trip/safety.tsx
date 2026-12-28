import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BottomSheet, ListRow, MapAttribution, RowCard, SafetyRow, ShareTripRow, Txt } from '@/components';
import { safetyToolkit, tripHref } from '@/data/trip';
import { haptics } from '@/motion/haptics';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Your ride · 09 Safety toolkit (Figma Light 18085:2942, Dark 18085:2932; 4:41 PM): a sheet over the trip. Call 911, the ride PIN (2814,
 * entered at 4:28 PM) and Trusted contacts (Jordan), then the live share with Jordan and "Report a safety issue". Ride PIN and Trusted
 * contacts close the sheet into Schedule & share's screens; Call 911, copy and Report only answer the tap (nothing dials).
 */
export default function SafetyToolkit() {
  const router = useRouter();
  const { colors } = useTheme();
  return (
    <BottomSheet title={safetyToolkit.title} onClose={() => router.back()}>
      {/* The trip map's credit, which the sheet covers, 10pt above the sheet (Figma 09: x 16, y 348). */}
      <View pointerEvents="none" style={styles.credit}>
        <MapAttribution />
      </View>
      <View style={styles.content}>
        <Txt variant="bodyM" tone="secondary">
          {safetyToolkit.intro}
        </Txt>
        <RowCard style={styles.rows}>
          <SafetyRow type="emergency" />
          <SafetyRow type="ridePin" subtitle={safetyToolkit.ridePin} onPress={() => router.replace(tripHref.ridePin)} />
          <SafetyRow type="trustedContact" subtitle={safetyToolkit.trustedContact} divider={false} onPress={() => router.replace(tripHref.contacts)} />
        </RowCard>
        <RowCard style={styles.rows}>
          <ShareTripRow state="sharing" onCopy={haptics.tap} />
          <View style={[styles.hairline, { backgroundColor: colors.border.default }]} />
          <ListRow icon="shield-warning" label={safetyToolkit.report} onPress={() => {}} />
        </RowCard>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  credit: { position: 'absolute', left: 16, top: -22 },
  content: { gap: 12 },
  rows: { paddingHorizontal: 16 },
  hairline: { height: 0.5 },
});
