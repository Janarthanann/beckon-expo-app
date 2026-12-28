import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Button, RIDE_NAMES, type RideType } from '@/components';
import { askHref, askSea } from '@/data/ask';
import { AskThread, BeckonSays, RideOptionsCard, Stamp, ThreadActions, YouSay } from '@/features/ask';
import { haptics } from '@/motion/haptics';

/**
 * Ask Beckon · 02 "Get me to SEA by 5:30" (Figma Light 12019:12698, Dark 12020:13847; 4:23 PM): Maya's question, Beckon's answer (leave
 * by 4:30; Standard fits 2 bags, $38.20, at Departures by 4:54) and the three ride options with Standard selected. A tap picks another;
 * "Book Standard" opens Ride options for it, "See plan" the plan.
 */
export default function AskSea() {
  const router = useRouter();
  const [selected, setSelected] = useState<RideType>('standard');
  return (
    <AskThread>
      <Stamp>{askSea.stamp}</Stamp>
      <YouSay>{askSea.ask}</YouSay>
      <BeckonSays>{askSea.answer}</BeckonSays>
      <RideOptionsCard options={askSea.options} selected={selected} onSelect={setSelected} />
      <ThreadActions>
        <Button
          label={askSea.book(RIDE_NAMES[selected])}
          size="small"
          onPress={() => {
            haptics.tap();
            router.push(askHref.ride[selected]);
          }}
        />
        <Button label={askSea.plan} variant="secondary" size="small" onPress={() => router.push(askHref.plan)} />
      </ThreadActions>
    </AskThread>
  );
}
