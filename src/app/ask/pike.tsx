import { StyleSheet, View } from 'react-native';
import { Button, PlaceRow, RideOptionRow } from '@/components';
import { askPike } from '@/data/ask';
import { AskThread, BeckonSays, Stamp, ThreadActions, ThreadCard, useAskBack, YouSay } from '@/features/ask';
import { haptics } from '@/motion/haptics';

/**
 * Ask Beckon · 05 "How much to Pike Place?" (Figma Light 12020:878, Dark 12020:13972; 12:48 PM): "Standard about $14, 9 min." and the
 * quote (Pike Place Market, 85 Pike St, 1.1 mi; Standard $14.20, 3 min away, there by 1:00 PM). The kit designs no Pike Place booking,
 * so "Book Standard" only answers the tap; "Not now" goes back.
 */
export default function AskPike() {
  const back = useAskBack();
  return (
    <AskThread>
      <Stamp>{askPike.stamp}</Stamp>
      <YouSay>{askPike.ask}</YouSay>
      <BeckonSays>{askPike.answer}</BeckonSays>
      <ThreadCard>
        <View style={styles.place}>
          <PlaceRow type="recent" icon="storefront" title={askPike.place.title} subtitle={askPike.place.subtitle} trailing={askPike.place.trailing} sidePadding={0} />
        </View>
        <RideOptionRow type={askPike.option.id} seats={askPike.option.seats} eta={askPike.option.eta} price={askPike.option.price} />
      </ThreadCard>
      <ThreadActions>
        <Button label={askPike.book} size="small" onPress={haptics.tap} />
        <Button label={askPike.notNow} variant="secondary" size="small" onPress={back} />
      </ThreadActions>
    </AskThread>
  );
}

const styles = StyleSheet.create({
  // Figma: the Place Row 4pt down, 11 in from the left and 14 from the right of the card's padding.
  place: { paddingTop: 4, paddingLeft: 11, paddingRight: 14 },
});
