import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, ListRow, ScreenFooter } from '@/components';
import { images } from '@/data/images';
import { doneStep, onboardingHref } from '@/data/onboarding';
import { IntroTitle, RowsBox } from '@/features/auth';
import { FIGMA_STATUS_BAR, PhotoHeader, PhotoStatusBar } from '@/features/launch';
import { haptics } from '@/motion';
import { useOnboarding } from '@/store/useOnboarding';
import { useTheme } from '@/theme/ThemeProvider';

/** Figma: the photo runs to y 300 and the title starts 32pt under it. */
const PHOTO_BOTTOM = 300;

/**
 * Onboarding · 10 All set (`/onboarding/done`, Figma Light 12019:1332, Dark 12021:1658, 8:21 PM): the rainy-street photo under the white
 * status bar, "You’re all set, Maya", what Beckon remembers (Home, Work, Payment as chosen on 04, Business, Trusted contact), and "Book
 * your first ride" (Primary) → Home. Its own column (not `Screen`), so the status bar stays white over the photo in Light too.
 */
export default function AllSet() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const payment = useOnboarding((s) => s.payment);
  const [footer, setFooter] = useState(0);
  const top = insets.top - FIGMA_STATUS_BAR;
  return (
    <View style={[styles.fill, { backgroundColor: colors.bg.canvas }]}>
      <PhotoStatusBar />
      <ScrollView style={styles.fill} contentContainerStyle={{ paddingBottom: footer + 24 }} showsVerticalScrollIndicator={false}>
        <PhotoHeader source={images.photoRainyStreet} height={top + PHOTO_BOTTOM} />
        <View style={styles.column}>
          <IntroTitle title={doneStep.title} body={doneStep.body} />
          <RowsBox style={styles.card}>
            {doneStep.rows.map((r, i) => (
              <ListRow
                key={r.key}
                icon={r.icon}
                label={r.label}
                value={r.key === 'payment' && payment === 'applePay' ? 'Apple Pay' : r.value}
                chevron={false}
                divider={i < doneStep.rows.length - 1}
              />
            ))}
          </RowsBox>
        </View>
      </ScrollView>
      <ScreenFooter onHeight={setFooter} fade={false}>
        <Button
          label={doneStep.cta}
          block
          onPress={() => {
            haptics.success();
            router.dismissTo(onboardingHref.home);
          }}
        />
      </ScreenFooter>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  column: { paddingHorizontal: 20, paddingTop: 32 },
  card: { marginTop: 24 },
});
