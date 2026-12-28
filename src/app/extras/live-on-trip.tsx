import { liveTimes, lockDate, to } from '@/data/extras';
import { At, LockButtons, LockClock, LockDate, Wallpaper, useOpen } from '@/features/extras';
import { LiveActivity } from '@/features/widgets';

/**
 * iOS Extras · 04 Live Activity · On trip (Figma Light 10014:31895, Dark 12017:13727) at 4:41: at SEA Departures by 4:54 PM, 13 min · 6.9
 * mi left via I-5 S (→ Your ride · On trip), on the Lock Screen (story time on the clock; the status bar is hidden).
 */
export default function LiveOnTripPreview() {
  const open = useOpen();
  return (
    <Wallpaper statusBar={false}>
      <LockDate>{lockDate}</LockDate>
      <LockClock time={liveTimes.onTrip} />
      <At x={16} bottom={874 - 754}>
        <LiveActivity state="onTrip" onPress={() => open(to.onTrip)} />
      </At>
      <LockButtons />
    </Wallpaper>
  );
}
