import { liveTimes, lockDate, to } from '@/data/extras';
import { At, LockButtons, LockClock, LockDate, Wallpaper, useOpen } from '@/features/extras';
import { LiveActivity } from '@/features/widgets';

/**
 * iOS Extras · 03 Live Activity · Driver arriving (Figma Light 10014:31771, Dark 12017:13602) at 4:26: Elena 2 min away, pickup at 4:28,
 * PIN 2814 (→ Your ride · Driver arriving), on the Lock Screen (story time on the clock; the status bar is hidden).
 */
export default function LiveArrivingPreview() {
  const open = useOpen();
  return (
    <Wallpaper statusBar={false}>
      <LockDate>{lockDate}</LockDate>
      <LockClock time={liveTimes.arriving} />
      <At x={16} bottom={874 - 754}>
        <LiveActivity state="arriving" onPress={() => open(to.arriving)} />
      </At>
      <LockButtons />
    </Wallpaper>
  );
}
