import { useEffect } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { homeHref } from '@/data/home';
import { HomeView } from '@/features/home';
import { useLive } from '@/store/useLive';

/**
 * Home · 01 Home (Figma Light 12017:14709, Dark 12018:22732), the rider tab root at 4:24 PM, map first. While a
 * ride is live it shows 02 Driver on the way (12017:12399) or 03 On trip (12017:14811), and the tabs layout floats the Live Bar.
 *
 * `?live=driver` (02) and `?live=trip` (03) set `useLive` as the ride flows do (the bar opens Your ride 02 Driver arriving / 04 On trip);
 * `?live=none` clears it.
 */
export default function Home() {
  const { live } = useLocalSearchParams<{ live?: string }>();
  useEffect(() => {
    const { setLive } = useLive.getState();
    if (live === 'driver') setLive('driverOnTheWay', homeHref.tripArriving);
    else if (live === 'trip') setLive('onTrip', homeHref.tripOnTrip);
    else if (live === 'none') setLive('none');
  }, [live]);
  return <HomeView />;
}
