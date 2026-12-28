import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image, type ImageProps } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ChatBubble,
  FocusStatusBar,
  MapAttribution,
  MapMarker,
  MapPin,
  osm,
  OsmMap,
  PageDots,
  PromptCard,
  RideTypeTile,
  Txt,
} from '@/components';
import { askPage, ridesPage } from '@/data/launch';
import { places } from '@/data/story';
import { haptics } from '@/motion';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Launch's pieces (Figma page 2:7, 4:19 PM): the photo header (also Onboarding · 10 All set's), the Welcome pager's three heroes and its
 * dots. Positions are Figma's, measured from the bottom of its 54pt status bar (`top` = the device's own).
 */

/** Figma's status bar: content placed from its bottom edge, so it keeps its place under a taller one. */
export const FIGMA_STATUS_BAR = 54;

/**
 * A photo across the top of the screen, under the status bar (Launch · 02 Welcome, 500pt; Onboarding · 10 All set, 300pt): `FILL`, its
 * bottom corners rounded 32, and Figma's `Scrim · status bar` (black 45% → clear over the top 120pt) so the white status bar reads.
 */
export function PhotoHeader({ source, height, style }: { source: ImageProps['source']; height: number; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.photo, { height }, style]}>
      <Image source={source} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityIgnoresInvertColors />
      <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0.45)', 'rgba(0,0,0,0)']} style={styles.scrim} />
    </View>
  );
}

/**
 * The status bar of a screen whose top is a photo (white over it in both modes). It's the shared `FocusStatusBar`, which mounts afresh
 * each time its screen comes into focus, so a screen underneath can't win it back (React Native merges every mounted `StatusBar` in
 * mount order).
 */
export function PhotoStatusBar({ style = 'light' }: { style?: 'light' | 'dark' }) {
  return <FocusStatusBar style={style} />;
}

/** The map card's place in Map · Capitol Hill points: the card is a 362 × 260 window on Home's map (x 20, y 158 of the map). */
const RIDES_WINDOW = { x: 20, y: 158 } as const;

/**
 * 03 Rides in minutes, the map card (362 × 260, r24, Figma `Map card`): Map · Capitol Hill · 520 through a window, its credit at (12, 244),
 * the Pickup pin "Pickup · 11th Ave & E Pine St", Maya's blue dot and two cars nearby. No hairline: it's a map.
 */
export function RidesMapCard() {
  const { colors } = useTheme();
  return (
    <View style={[styles.mapCard, { height: 260, backgroundColor: colors.map.land }]}>
      <View style={[styles.mapWindow, { left: -RIDES_WINDOW.x, top: -RIDES_WINDOW.y }]}>
        <OsmMap area="capitolHill520" attribution={false}>
          {ridesPage.cars.map((c) => (
            <MapMarker key={c.street} at={c.at}>
              <MapPin kind="car" heading={c.heading} />
            </MapMarker>
          ))}
          {/* Maya's blue dot at home, where Home 01 has it at 4:24 (the kit's one "You" spot on Capitol Hill). */}
          <MapMarker at={osm.capitolHill.places.you}>
            <MapPin kind="you" />
          </MapMarker>
          <MapMarker at={osm.capitolHill.places.pickup} anchor="bottom">
            <MapPin kind="pickup" place={places.pickup.name} />
          </MapMarker>
        </OsmMap>
      </View>
      <View pointerEvents="none" style={styles.mapCredit}>
        <MapAttribution />
      </View>
    </View>
  );
}

/** 03 Rides in minutes: the map card and, 12pt below, the three Ride Type Tiles (114 × 117, 10 apart, on `bg/surface` here). */
export function RidesHero() {
  const { colors } = useTheme();
  return (
    <View style={styles.ridesHero}>
      <RidesMapCard />
      <View style={styles.tiles}>
        {ridesPage.tiles.map((t) => (
          <RideTypeTile key={t.id} type={t.id} detail={t.detail} style={{ backgroundColor: colors.bg.surface }} />
        ))}
      </View>
    </View>
  );
}

/**
 * 04 Ask Beckon: "Get me to SEA by 5:30 with 2 bags" (Rider · Outgoing) and Beckon's answer (Assistant · Incoming), then "Try asking"
 * and two Prompt Cards (176 × 128, 10 apart). The prompts are a taste: they answer the tap.
 */
export function AskHero() {
  return (
    <View style={styles.askHero}>
      <ChatBubble side="rider" direction="outgoing">
        {askPage.ask}
      </ChatBubble>
      <View style={styles.answer}>
        <ChatBubble side="assistant">{askPage.answer}</ChatBubble>
      </View>
      <Txt variant="kicker" tone="tertiary" style={styles.kicker}>
        {askPage.kicker}
      </Txt>
      <View style={styles.prompts}>
        {askPage.prompts.map((p) => (
          <PromptCard key={p.prompt} icon={p.icon} prompt={p.prompt} height={128} onPress={() => {}} />
        ))}
      </View>
    </View>
  );
}

/** Dot widths in Figma `Page Dots`: the active one 20, the others 8, 6 apart. */
const DOT = { active: 20, idle: 8, gap: 6 } as const;

/** The dots' targets: 44pt tall, split between neighbours at the midpoints, and 22pt past the outer dots' centres. */
const DOT_TARGET = 44;

/**
 * The pager's `Page Dots`, tappable: each dot turns to its page (its target runs halfway to its neighbours), so every page is reachable
 * by tapping as well as by swiping.
 */
export function PagerDots({ count, active, onSelect }: { count: number; active: number; onSelect: (page: number) => void }) {
  const widths = Array.from({ length: count }, (_, i) => (i === active ? DOT.active : DOT.idle));
  // Each dot's centre: the widths and gaps before it, plus half its own.
  const centers = widths.map((w, i) => widths.slice(0, i).reduce((sum, v) => sum + v + DOT.gap, 0) + w / 2);
  const edges = centers.map((c, i) => ({
    left: i === 0 ? c - DOT_TARGET / 2 : (centers[i - 1] + c) / 2,
    right: i === count - 1 ? c + DOT_TARGET / 2 : (c + centers[i + 1]) / 2,
  }));
  return (
    <View style={styles.dots}>
      <PageDots count={count} active={active} />
      {edges.map((e, i) => (
        <Pressable
          key={i}
          onPress={() => {
            if (i !== active) haptics.tick();
            onSelect(i);
          }}
          accessibilityRole="button"
          accessibilityLabel={`Page ${i + 1} of ${count}`}
          style={[styles.dotTarget, { left: e.left, width: e.right - e.left }]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  photo: { borderBottomLeftRadius: 32, borderBottomRightRadius: 32, overflow: 'hidden' },
  scrim: { position: 'absolute', left: 0, right: 0, top: 0, height: 120 },
  mapCard: { borderRadius: 24, overflow: 'hidden' },
  mapWindow: { position: 'absolute', width: 402, height: 520 },
  mapCredit: { position: 'absolute', left: 12, top: 244 },
  ridesHero: { gap: 12 },
  tiles: { flexDirection: 'row', gap: 10 },
  askHero: {},
  answer: { marginTop: 24 },
  kicker: { marginTop: 28 },
  prompts: { marginTop: 10, flexDirection: 'row', gap: 10 },
  dots: { height: 8, justifyContent: 'center', alignSelf: 'flex-start' },
  dotTarget: { position: 'absolute', top: -18, height: DOT_TARGET },
});
