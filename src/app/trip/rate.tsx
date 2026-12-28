import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, Button, Input, NavBar, Rating, Screen, TipSelector, Txt } from '@/components';
import { images } from '@/data/images';
import { rateRide, TIP_OPTIONS, tripHref } from '@/data/trip';
import { haptics } from '@/motion/haptics';
import { tipAmount, useTrip } from '@/store/useTrip';

/**
 * Your ride · 07 Rate & tip (Figma Light 12018:19853, Dark 12020:13411; 4:55 PM): Elena's photo and "How was your ride with Elena?", the
 * stars and compliments (5★, "Smooth driving" and "Helped with bags" picked), the tip (Tip Selector, $6), the note for Elena and "Submit ·
 * $6.00 tip". The stars, chips, tip and note are live and the receipt follows them; Custom has no designed screen, so it only answers the
 * tap. Close skips rating and goes Home.
 */
export default function RateRide() {
  const router = useRouter();
  const { stars, compliments, tip, note, setStars, toggleCompliment, setTip, setNote } = useTrip();
  const submit = () => {
    haptics.success();
    router.replace(tripHref.receipt);
  };
  return (
    <Screen
      header={<NavBar title={rateRide.title} leading="close" onBack={() => router.dismissTo(tripHref.home)} />}
      topGap={12}
      avoidKeyboard
      footer={<Button label={rateRide.submit(tipAmount(tip))} block onPress={submit} />}
      footerBottom={14}
    >
      <View style={styles.hero}>
        <Avatar size="xl" photo={images.avatarElena} />
        <Txt variant="titleM" align="center">
          {rateRide.question}
        </Txt>
        <Txt variant="metaS" tone="secondary" align="center">
          {rateRide.route}
        </Txt>
      </View>
      <Rating
        stars={stars}
        onRate={setStars}
        selected={compliments}
        onToggle={(compliment) => {
          haptics.tap();
          toggleCompliment(compliment);
        }}
      />
      <View style={styles.tip}>
        <Txt variant="titleXS">{rateRide.tipTitle}</Txt>
        <TipSelector options={TIP_OPTIONS} selected={tip} onSelect={(option) => (option === 'Custom' ? undefined : setTip(option as typeof tip))} />
        <Txt variant="metaS" tone="secondary">
          {rateRide.tipNote}
        </Txt>
      </View>
      <Input label={rateRide.noteLabel} value={note} onChangeText={setNote} clearable returnKeyType="done" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 8 },
  tip: { gap: 12 },
});
