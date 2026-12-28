import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, Button, Input, ListGroup, ListRow, NavBar, Rating, Screen, Txt } from '@/components';
import { rateCopy } from '@/data/activity';
import { tapOnly } from '@/features/schedule';
import { haptics } from '@/motion/haptics';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Activity · 05 Rate a past trip (Figma Light 18091:17231, Dark 18091:17659; 5:45 PM): "How was your ride with Daniel?" (Thu, Nov 19 ·
 * Work → Home · Comfort): five stars, Smooth driving and Clean car picked, a note for Daniel, "Something wrong with this trip?" and
 * "Submit rating", which goes back to the trip. Presentation: card (a Close bar).
 */
export default function RatePastTrip() {
  const router = useRouter();
  const { colors } = useTheme();
  const [stars, setStars] = useState<number>(rateCopy.stars);
  const [picked, setPicked] = useState<string[]>([...rateCopy.selected]);
  const [note, setNote] = useState('');
  const toggle = (c: string) => {
    haptics.tick();
    setPicked((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]));
  };
  const submit = () => {
    haptics.success();
    router.back();
  };
  return (
    <Screen
      header={<NavBar title={rateCopy.title} leading="close" />}
      topGap={16}
      gap={16}
      avoidKeyboard
      footer={<Button label={rateCopy.action} block disabled={stars === 0} onPress={submit} />}
    >
      <View style={styles.header}>
        <Avatar size="xl" initials={rateCopy.initials} />
        <Txt variant="titleL" align="center" style={styles.heading}>
          {rateCopy.heading}
        </Txt>
        <Txt variant="metaM" tone="secondary" align="center">
          {rateCopy.meta}
        </Txt>
      </View>
      <View style={[styles.card, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
        <Rating stars={stars} onRate={setStars} compliments={rateCopy.compliments} selected={picked} onToggle={toggle} />
      </View>
      <Input label={rateCopy.note.label} placeholder={rateCopy.note.placeholder} value={note} onChangeText={setNote} />
      <ListGroup>
        <ListRow icon="warning-circle" label={rateCopy.problem} onPress={tapOnly} />
      </ListGroup>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', gap: 8 },
  heading: { maxWidth: 312 },
  card: { borderRadius: 24, borderWidth: 0.5, paddingVertical: 20 },
});
