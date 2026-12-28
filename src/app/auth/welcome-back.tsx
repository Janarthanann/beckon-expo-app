import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, PaymentRow, PlaceRow, Screen, TripRow, Txt } from '@/components';
import { authHref, welcomeBack } from '@/data/auth';
import { CardLabel, RowDivider, RowsBox } from '@/features/auth';
import { haptics } from '@/motion';

/**
 * Auth · 07 Welcome back (`/auth/welcome-back`, Figma Light 10014:14118, Dark 12021:3072, 4:22 PM): "Friday, November 20", "Welcome back,
 * Maya", her last ride (Thu, Nov 19 · 6:42 PM, Work → Home, Comfort, billed to Lakeline Studio, $21.40), her saved places (Home, Work)
 * and payment (Card •• 4417, Lakeline Studio), and Go to Home (Primary), straight into Home: signing in is the check, so the Face ID lock
 * (08) doesn't ask again here; it's Account › Privacy's setting. The rows answer the tap.
 */
export default function WelcomeBack() {
  const router = useRouter();
  const goHome = () => {
    haptics.start();
    router.dismissTo(authHref.home);
  };
  return (
    <Screen topGap={20} gap={0} footer={<Button label={welcomeBack.cta} block onPress={goHome} />}>
      <Txt variant="kicker" tone="secondary">
        {welcomeBack.kicker}
      </Txt>
      <Txt variant="displayM" style={styles.title} accessibilityRole="header">
        {welcomeBack.title}
      </Txt>
      <Txt variant="bodyM" tone="secondary" style={styles.body}>
        {welcomeBack.body}
      </Txt>
      <View style={styles.firstSection}>
        <CardLabel>{welcomeBack.lastRide.label}</CardLabel>
        <RowsBox radius={20}>
          <TripRow state="completed" when={welcomeBack.lastRide.when} route={welcomeBack.lastRide.route} price={welcomeBack.lastRide.price} sidePadding={0} divider={false} onPress={() => {}} />
        </RowsBox>
      </View>
      <View style={styles.section}>
        <CardLabel>{welcomeBack.places.label}</CardLabel>
        <RowsBox pad={4}>
          <PlaceRow type="home" title={welcomeBack.places.home.title} subtitle={welcomeBack.places.home.subtitle} sidePadding={0} onPress={() => {}} />
          <RowDivider inset={54} />
          <PlaceRow type="work" title={welcomeBack.places.work.title} subtitle={welcomeBack.places.work.subtitle} sidePadding={0} onPress={() => {}} />
        </RowsBox>
      </View>
      <View style={styles.section}>
        <CardLabel>{welcomeBack.payment.label}</CardLabel>
        <RowsBox>
          <PaymentRow method="card" sidePadding={0} divider onPress={() => {}} />
          <PaymentRow method="business" sidePadding={0} onPress={() => {}} />
        </RowsBox>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: 6 },
  body: { marginTop: 6 },
  firstSection: { marginTop: 16 },
  section: { marginTop: 20 },
});
