import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NavBar, Screen, Txt } from '@/components';
import { accessories, gallery, islandMinutes, to } from '@/data/extras';
import { SYSTEM, useOpen } from '@/features/extras';
import { DriverWidget, DynamicIsland, LiveActivity, LiveRideWidget, LockCircle, LockInline, LockRect, RideToWorkWidget, RidesNearbyWidget } from '@/features/widgets';
import { useTheme } from '@/theme/ThemeProvider';

/** A section of the board: Title/S with its Meta/S `text/tertiary` note, then the pieces 16pt below. */
function Section({ title, detail, children }: { title: string; detail: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.label}>
        <Txt variant="titleS" accessibilityRole="header">
          {title}
        </Txt>
        <Txt variant="metaS" tone="tertiary">
          {detail}
        </Txt>
      </View>
      {children}
    </View>
  );
}

/** The wallpaper strip the Lock Screen accessories and the island sit on (Figma's `iOS Wallpaper` behind them), edge to edge. */
function Strip({ children }: { children: ReactNode }) {
  const { isDark } = useTheme();
  return (
    <View style={styles.strip}>
      <LinearGradient colors={[...(isDark ? SYSTEM.wallpaper.dark : SYSTEM.wallpaper.light)]} locations={[0, 0.55, 1]} style={StyleSheet.absoluteFill} />
      {children}
    </View>
  );
}

/**
 * iOS Extras · 11 Widget gallery (Figma Light 10014:31873, Dark 12017:13705: a 1240 × 1542 board) as a scrolling screen, every piece at
 * its real size: the Medium and Small Home Screen widgets, the Lock Screen accessories, the four Live Activities (Beckon Driver's
 * included) and the Dynamic Island's states. The rider's pieces open the app where they point; the driver's belong to the other app and
 * only show.
 */
export default function WidgetGallery() {
  const open = useOpen();
  const s = gallery.sections;
  return (
    <Screen header={<NavBar />} topGap={12} gap={32} gutter={16}>
      <View style={styles.header}>
        <Txt variant="titleL" accessibilityRole="header">
          {gallery.title}
        </Txt>
        <Txt variant="metaM" tone="secondary">
          {gallery.intro}
        </Txt>
      </View>
      <Section title={s.home.title} detail={s.home.detail}>
        <View style={styles.stack}>
          <LiveRideWidget onPress={() => open(to.onTrip)} />
          <RideToWorkWidget onPress={() => open(to.scheduled)} />
          <RidesNearbyWidget onPress={() => open(to.ride)} />
          <View style={styles.smalls}>
            <LiveRideWidget size="small" at="4:41" onPress={() => open(to.onTrip)} />
            <RideToWorkWidget size="small" onPress={() => open(to.scheduled)} />
            <RidesNearbyWidget size="small" onPress={() => open(to.ride)} />
            <DriverWidget />
          </View>
        </View>
      </Section>
      <Section title={s.lock.title} detail={s.lock.detail}>
        <Strip>
          <View style={styles.accessories}>
            <LockCircle kind="eta" />
            <LockCircle kind="nearby" />
            <LockRect title={accessories.rect.title} detail={accessories.rect.detail} share={accessories.rect.share} />
          </View>
          <LockInline text={accessories.inline} />
        </Strip>
      </Section>
      <Section title={s.live.title} detail={s.live.detail}>
        <View style={styles.stack}>
          <LiveActivity state="arriving" onPress={() => open(to.arriving)} />
          <LiveActivity state="onTrip" onPress={() => open(to.onTrip)} />
          <LiveActivity state="arrived" onPress={() => open(to.arrived)} onRate={() => open(to.rate)} />
          <LiveActivity state="driver" />
        </View>
      </Section>
      <Section title={s.island.title} detail={s.island.detail}>
        <Strip>
          <View style={styles.islandRow}>
            <DynamicIsland type="compact" minutes={islandMinutes['4:26']} onPress={() => open(to.arriving)} />
            <DynamicIsland type="minimal" onPress={() => open(to.arriving)} />
          </View>
          <DynamicIsland type="expanded" onPress={() => open(to.onTrip)} />
          <DynamicIsland type="alert" onPress={() => open(to.here)} />
        </Strip>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Figma `Header`: Title/L over the Meta/M intro, 6 apart.
  header: { gap: 6, paddingHorizontal: 4 },
  section: { gap: 16 },
  label: { gap: 2, paddingHorizontal: 4 },
  stack: { gap: 16, alignItems: 'center' },
  // Two Small widgets fill a Medium's width (170 + 22 + 170), as on the Home Screen.
  smalls: { width: 362, flexDirection: 'row', flexWrap: 'wrap', columnGap: 22, rowGap: 16 },
  strip: { marginHorizontal: -16, paddingVertical: 28, gap: 20, alignItems: 'center', overflow: 'hidden' },
  accessories: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  islandRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
