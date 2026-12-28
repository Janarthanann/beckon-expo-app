import { liveTimes, lockDate, to } from '@/data/extras';
import { At, LockButtons, LockClock, LockDate, Wallpaper, useOpen } from '@/features/extras';
import { LiveActivity } from '@/features/widgets';

/**
 * iOS Extras · 05 Live Activity · Arrived (Figma Light 10014:31906, Dark 12017:13738) at 4:54: arrived at SEA Departures, Upper Drive,
 * $38.20 (→ Your ride · Arrived at SEA; "Rate Elena" → Rate & tip), on the Lock Screen (story time on the clock; the status bar is hidden).
 */
export default function LiveArrivedPreview() {
  const open = useOpen();
  return (
    <Wallpaper statusBar={false}>
      <LockDate>{lockDate}</LockDate>
      <LockClock time={liveTimes.arrived} />
      <At x={16} bottom={874 - 754}>
        <LiveActivity state="arrived" onPress={() => open(to.arrived)} onRate={() => open(to.rate)} />
      </At>
      <LockButtons />
    </Wallpaper>
  );
}
