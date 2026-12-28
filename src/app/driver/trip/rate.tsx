import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, Button, NavBar, Rating, Screen, Txt } from '@/components';
import { rateRider, tripHref } from '@/data/driving';
import { images } from '@/data/images';
import { useShift } from '@/store/useShift';

/**
 * Driver · Driving 09 Rate rider (`/driver/trip/rate`, slides up after Join SEA queue; Figma Light 18093:29350, Dark 18097:1151, 4:56 PM):
 * Close and "Rate your rider", Maya's 80pt photo, "How was your trip with Maya?", "Capitol Hill → SEA · Departures · 4:28–4:54 PM", five
 * stars with "On time" and "Easy pickup" picked (tap to change), and "Ratings are private…". Done, or Close to skip, → the SEA queue
 * (Earnings & account 06 Airport queue).
 */
export default function RateRider() {
  const router = useRouter();
  const [stars, setStars] = useState<number>(rateRider.stars);
  const [picked, setPicked] = useState<readonly string[]>(rateRider.picked);
  useEffect(() => {
    const shift = useShift.getState();
    if (!shift.tripDone) shift.completeTrip();
  }, []);
  const toQueue = () => router.dismissTo(tripHref.queue);
  return (
    <Screen
      header={<NavBar title={rateRider.nav} leading="close" onBack={toQueue} />}
      topGap={28}
      gap={12}
      footerBottom={12}
      footerFade={false}
      footer={<Button label={rateRider.done} block onPress={toQueue} />}
      contentStyle={styles.column}
    >
      <Avatar size="xl" photo={images.avatarMaya} />
      <Txt variant="titleL" align="center">
        {rateRider.title}
      </Txt>
      <Txt variant="bodyS" tone="secondary" align="center">
        {rateRider.detail}
      </Txt>
      <View style={styles.spacer} />
      <View style={styles.stretch}>
        <Rating
          stars={stars}
          onRate={setStars}
          compliments={rateRider.compliments}
          selected={picked}
          onToggle={(c) => setPicked((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]))}
        />
      </View>
      <Txt variant="bodyS" tone="tertiary" align="center">
        {rateRider.note}
      </Txt>
    </Screen>
  );
}

const styles = StyleSheet.create({
  column: { alignItems: 'center' },
  spacer: { height: 12 },
  stretch: { alignSelf: 'stretch' },
});
