import { islandMinutes, to } from '@/data/extras';
import { At, AppRow, Dock, SearchPill, Wallpaper, useOpen } from '@/features/extras';
import { DynamicIsland, LiveRideWidget, RideToWorkWidget } from '@/features/widgets';

/**
 * iOS Extras · 01 Home Screen widgets (Figma Light 10014:31716, Dark 12017:13548) at 4:41: Live ride (4:54 PM, 13 min → Your ride · On
 * trip) and Ride to work (Mon, Nov 30, 8:40 AM → Scheduled rides), the Beckon icon (→ Home; long-press for the quick actions, 10) and the
 * compact Dynamic Island (→ On trip; long-press expands it, 07). The device's status bar is hidden: the drawn compact island is wider
 * than the gap iOS leaves between the time and the status icons, so its minutes would run into them.
 */
export default function HomeScreenPreview() {
  const open = useOpen();
  return (
    <Wallpaper statusBar={false}>
      <At x={20} y={64}>
        <LiveRideWidget onPress={() => open(to.onTrip)} />
      </At>
      <At x={20} y={254}>
        <RideToWorkWidget onPress={() => open(to.scheduled)} />
      </At>
      <AppRow y={446} beckon onBeckon={() => open(to.home)} onBeckonLong={() => open(to.quickActions)} />
      <AppRow y={540} />
      <SearchPill />
      <Dock />
      <At x={93} y={11} hardware>
        <DynamicIsland type="compact" minutes={islandMinutes['4:41']} onPress={() => open(to.onTrip)} onLongPress={() => open(to.islandExpanded)} />
      </At>
    </Wallpaper>
  );
}
