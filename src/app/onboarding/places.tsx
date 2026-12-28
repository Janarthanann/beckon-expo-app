import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, FocusStatusBar, ListRow, MapAttribution, MapMarker, MapPin, OnboardingHeader, OsmMap, PlaceRow, ScreenFooter } from '@/components';
import { ONBOARDING_STEPS, onboardingHref, placesStep } from '@/data/onboarding';
import { IntroTitle, RowDivider, RowsBox } from '@/features/auth';
import { FIGMA_STATUS_BAR } from '@/features/launch';
import { useStepBack } from '@/features/onboarding';
import { useTheme } from '@/theme/ThemeProvider';

/** Figma: Map · Home → Work · 520 at y −15, its credit at y 312 and the sheet from y 330. */
const MAP_Y = -15;
const CREDIT_Y = 312;
const SHEET_Y = 330;

/**
 * Onboarding · 03 Home & Work (`/onboarding/places`, Figma Light 12018:14464, Dark 12021:1228, 8:14 PM): Map · Home → Work under the
 * status bar and the header, the route from home to work with "Home" and "Work" over its ends, and the sheet (`bg/canvas`, 24pt top
 * corners, `Shadow/Sheet`): "Add Home and Work", Home and Work as Place Rows and "Add a place", then "Save places" (Primary). Save
 * places and Skip go on to 04 Payment; the rows answer the tap.
 */
export default function HomeAndWork() {
  const router = useRouter();
  const back = useStepBack();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { colors, effects, isDark } = useTheme();
  const top = insets.top - FIGMA_STATUS_BAR;
  const mapTop = top + MAP_Y;
  const next = () => router.push(onboardingHref.payment);
  return (
    <View style={[styles.fill, { backgroundColor: colors.bg.canvas }]}>
      <FocusStatusBar style={isDark ? 'light' : 'dark'} />
      <View style={[styles.map, { top: mapTop }]}>
        <OsmMap area="homeWork520" width={width} height={520} route="homeWork" attribution={false} clearTop={insets.top > 0 ? insets.top + 6 - mapTop : undefined}>
          <MapMarker at={placesStep.pins.work}>
            <MapPin kind="eta" label={placesStep.work.title} />
          </MapMarker>
          <MapMarker at={placesStep.pins.home}>
            <MapPin kind="eta" label={placesStep.home.title} />
          </MapMarker>
        </OsmMap>
      </View>
      <View pointerEvents="none" style={[styles.credit, { top: top + CREDIT_Y }]}>
        <MapAttribution />
      </View>
      <View style={{ paddingTop: insets.top }}>
        <OnboardingHeader step={placesStep.step} steps={ONBOARDING_STEPS} onBack={back} onSkip={next} />
      </View>
      <View style={[styles.sheet, { top: top + SHEET_Y, backgroundColor: colors.bg.canvas }, effects.shadowSheet]}>
        <IntroTitle title={placesStep.title} body={placesStep.body} />
        <RowsBox pad={4} style={styles.card}>
          <PlaceRow type="home" title={placesStep.home.title} subtitle={placesStep.home.subtitle} sidePadding={0} onPress={() => {}} />
          <RowDivider inset={54} />
          <PlaceRow type="work" title={placesStep.work.title} subtitle={placesStep.work.subtitle} sidePadding={0} onPress={() => {}} />
          <RowDivider inset={54} />
          <ListRow icon="plus" label={placesStep.add} onPress={() => {}} chevron={false} />
        </RowsBox>
      </View>
      <ScreenFooter ground={false}>
        <Button label={placesStep.cta} block onPress={next} />
      </ScreenFooter>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  map: { position: 'absolute', left: 0 },
  credit: { position: 'absolute', left: 12 },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 28, paddingHorizontal: 20 },
  card: { marginTop: 24 },
});
