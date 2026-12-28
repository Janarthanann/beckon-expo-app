import { StyleSheet, View } from 'react-native';
import { Circle } from 'react-native-svg';
import { Avatar, Icon, MapAttribution, osm, OsmMap, Txt } from '@/components';
import { tripCopy } from '@/data/activity';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Activity's shared pieces (Figma page 18054:23): Thursday's Work → Home map card and Daniel Cho's row.
 */

/** Figma 02: Map · Home → Work sits at (0, −34) of the frame, seen through the 362 × 190 card at (20, 118): the map's (20, 152) on. */
const MAP_OFFSET = { x: -20, y: -152 } as const;

/**
 * Activity 02's map card (r24, no hairline: it's a map): Map · Home → Work with its route (no points) from Lakeline Studio to home,
 * Work as the pickup ring (a 14pt `bg/surface` disc in a 3pt `bg/brand` ring) and home as the drop-off dot (`bg/brand`, a 2.5pt
 * `bg/surface` ring), and "© OpenStreetMap contributors" at the card's lower left.
 */
export function TripMapCard() {
  const { colors } = useTheme();
  const { workCurb, pickup: home } = osm.homeWork.places;
  return (
    <View style={[styles.mapCard, { backgroundColor: colors.bg.canvas }]} accessibilityLabel="Map of the trip from Work to Home. Map data © OpenStreetMap contributors">
      <OsmMap
        area="homeWork"
        attribution={false}
        route={{ id: 'homeWork', points: false }}
        style={[styles.map, { left: MAP_OFFSET.x, top: MAP_OFFSET.y }]}
        overlay={
          <>
            <Circle cx={workCurb[0]} cy={workCurb[1]} r={5.5} fill={colors.bg.surface} stroke={colors.bg.brand} strokeWidth={3} />
            <Circle cx={home[0]} cy={home[1]} r={5.75} fill={colors.bg.brand} stroke={colors.bg.surface} strokeWidth={2.5} />
          </>
        }
      />
      <View style={styles.credit} pointerEvents="none">
        <MapAttribution />
      </View>
    </View>
  );
}

/**
 * Daniel Cho's row on Activity 02 (64pt, 12pt above and below): the initials avatar "DC", his name (Label/L) over a 12pt `star-fill`
 * and "4.95 · Black hybrid sedan · BHT 6620" (Meta/S), and a hairline from the text (52) to the edge.
 */
export function DriverRow() {
  const { colors } = useTheme();
  const d = tripCopy.driver;
  return (
    <View style={styles.driver} accessible accessibilityLabel={`${d.name}, ${d.meta}`}>
      <Avatar initials={d.initials} />
      <View style={styles.text}>
        <Txt variant="labelL" numberOfLines={1}>
          {d.name}
        </Txt>
        <View style={styles.meta}>
          <Icon name="star-fill" size={12} color={colors.icon.primary} />
          <Txt variant="metaS" tone="secondary" numberOfLines={1} style={styles.shrink}>
            {d.meta}
          </Txt>
        </View>
      </View>
      <View style={[styles.divider, { backgroundColor: colors.border.default }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  mapCard: { height: 190, borderRadius: 24, overflow: 'hidden' },
  map: { position: 'absolute' },
  credit: { position: 'absolute', left: 14, top: 170 },
  driver: { minHeight: 64, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1, gap: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  shrink: { flexShrink: 1 },
  divider: { position: 'absolute', left: 52, right: 0, bottom: 0, height: 0.5 },
});
