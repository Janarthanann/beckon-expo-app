import { useRouter } from 'expo-router';
import { Button, ScheduledRideCard } from '@/components';
import { askHref, askMonday } from '@/data/ask';
import { AskThread, BeckonSays, Stamp, ThreadActions, YouSay } from '@/features/ask';
import { haptics } from '@/motion/haptics';

/**
 * Ask Beckon · 06 "Book my usual Monday ride" (Figma Light 12020:1128, Dark 12020:14130; 12:50 PM): Maya is back Sun, Nov 29, so Beckon
 * offers Mon, Nov 30 at 8:40 AM (Standard, about $16.85) on a Scheduled Ride Card ("Your usual", no actions). "Book it" books it (07);
 * "Change time" opens Where to's schedule picker.
 */
export default function AskMonday() {
  const router = useRouter();
  const card = askMonday.card;
  return (
    <AskThread>
      <Stamp>{askMonday.stamp}</Stamp>
      <YouSay>{askMonday.ask}</YouSay>
      <BeckonSays>{askMonday.answer}</BeckonSays>
      <ScheduledRideCard kicker={card.kicker} when={card.when} pickup={card.pickup} destination={card.destination} details={card.details} actions={false} />
      <ThreadActions>
        <Button
          label={askMonday.book}
          size="small"
          onPress={() => {
            haptics.success();
            router.replace(askHref.scheduled);
          }}
        />
        <Button label={askMonday.change} variant="secondary" size="small" onPress={() => router.push(askHref.changeTime)} />
      </ThreadActions>
    </AskThread>
  );
}
