import { Pressable, StyleSheet, View } from 'react-native';
import { AppIcon, Avatar, MapMarker, MapPin, OsmMap, Txt } from '@/components';
import { elenaHere as n, lockScreen, to } from '@/data/extras';
import { images } from '@/data/images';
import { At, LockClock, LockDate, Menu, SYSTEM, Wallpaper, useClose, useOpen } from '@/features/extras';
import { LockCircle, LockInline, LockRect } from '@/features/widgets';
import { useTheme } from '@/theme/ThemeProvider';

/** Figma's map window: Map · Capitol Hill · 520 laid 16pt left and 205pt up, so the corner of 11th & Pine sits in the 370 × 190 frame. */
const MAP_OFFSET = { left: -16, top: -205 };
/** Maya at the corner and Elena's car pulling up on E Pine St (heading east), in map points. */
const MAYA = [206, 291] as const;
const ELENA = [184, 300] as const;

/**
 * iOS Extras · 08 Notification · Elena is here (Figma Light 10014:31825, Dark 12017:13657): the 4:28 notification long-pressed over the
 * blurred, dimmed Lock Screen: the map of the corner (Maya and Elena's car), "Elena is here", the plate, the corner and the PIN, and Elena
 * (→ Your ride · Elena is here). Message Elena → the chat, Share trip status → Schedule & share · Share trip status; Call Elena closes
 * the preview (a call isn't designed).
 */
export default function NotifyHerePreview() {
  const { colors, fonts } = useTheme();
  const open = useOpen();
  const close = useClose();
  const go: Record<string, () => void> = { message: () => open(to.chat), call: close, share: () => open(to.share) };
  return (
    <Wallpaper
      statusBar={false}
      blurred
      over={
        <>
          <At x={16} y={132}>
            <Pressable
              onPress={() => open(to.here)}
              accessibilityRole="button"
              accessibilityLabel={`${n.title}. ${n.body} ${n.summary}`}
              style={({ pressed }) => [styles.card, { backgroundColor: colors.bg.elevated }, pressed && styles.pressed]}
            >
              <View style={styles.map} pointerEvents="none">
                <OsmMap area="capitolHill520" attribution={false} style={[styles.mapLayer, MAP_OFFSET]}>
                  <MapMarker at={ELENA}>
                    <MapPin kind="car" heading={90} />
                  </MapMarker>
                  <MapMarker at={MAYA}>
                    <MapPin kind="you" />
                  </MapMarker>
                </OsmMap>
                {/* Figma `Attribution`: "© OpenStreetMap contributors" on a small `bg/surface` plate, 8pt in, 8pt up. */}
                <View style={[styles.credit, { backgroundColor: colors.bg.surface }]}>
                  <Txt tone="secondary" style={[styles.creditText, { fontFamily: fonts.medium }]}>
                    © OpenStreetMap contributors
                  </Txt>
                </View>
              </View>
              <View style={styles.content}>
                <View style={styles.header}>
                  <AppIcon size={20} />
                  <Txt variant="labelM" tone="secondary" style={styles.flex}>
                    {n.app.toUpperCase()}
                  </Txt>
                  <Txt variant="metaS" tone="tertiary">
                    {n.when}
                  </Txt>
                </View>
                <Txt variant="titleXS">{n.title}</Txt>
                <Txt variant="metaM" tone="secondary">
                  {n.body}
                </Txt>
                <View style={styles.summary}>
                  <Avatar size="s" photo={images.avatarElena} />
                  <Txt variant="metaS" tone="secondary">
                    {n.summary}
                  </Txt>
                </View>
              </View>
            </Pressable>
          </At>
          <At x={16} y={506}>
            <Menu width={250} items={n.actions.map((a) => ({ key: a.key, label: a.label, icon: a.icon, onPress: go[a.key] }))} />
          </At>
        </>
      }
    >
      {/* The Lock Screen at 4:28, under the blur. */}
      <LockDate>
        <View style={styles.date}>
          <Txt variant="labelL" color={SYSTEM.white}>
            {lockScreen.date}
          </Txt>
          <LockInline text={n.inline} />
        </View>
      </LockDate>
      <LockClock time={n.time} />
      <At x={71} y={238}>
        <LockCircle kind="nearby" label={lockScreen.nearby} />
      </At>
      <At x={159} y={238}>
        <LockRect title={n.rect.title} detail={n.rect.detail} share={n.rect.share} />
      </At>
    </Wallpaper>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { transform: [{ scale: 0.98 }] },
  date: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  // Figma `Notification · Elena is here (expanded)`: 370 wide, r24, the 190pt map, then 14 / 16 / 16 padding, 4 apart.
  card: { width: 370, borderRadius: 24, overflow: 'hidden' },
  map: { height: 190, overflow: 'hidden' },
  mapLayer: { position: 'absolute' },
  credit: { position: 'absolute', left: 8, top: 166, borderRadius: 4, paddingVertical: 2, paddingHorizontal: 6 },
  creditText: { fontSize: 9, lineHeight: 12 },
  content: { paddingTop: 14, paddingHorizontal: 16, paddingBottom: 16, gap: 4 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 6 },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 10 },
});
