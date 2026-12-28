import { islandMinutes, to } from '@/data/extras';
import { At, AppRow, Dock, SearchPill, Wallpaper, useOpen } from '@/features/extras';
import { DynamicIsland, LiveRideWidget, RideToWorkWidget } from '@/features/widgets';

/**
 * iOS Extras · 06 Dynamic Island · Compact (Figma Light 10014:31782, Dark 12017:13613) at 4:26: Elena 2 min away in the compact island
 * (→ Your ride · Driver arriving; long-press expands it, 07), over the small Live ride ("Elena arrives 4:28") and Ride to work widgets.
 * The device's status bar is hidden: the drawn compact island is wider than the gap iOS leaves between the time and the status icons.
 */
export default function IslandCompactPreview() {
  const open = useOpen();
  return (
    <Wallpaper statusBar={false}>
      <AppRow y={74} />
      <AppRow y={170} />
      <At x={20} y={264}>
        <LiveRideWidget size="small" at="4:26" onPress={() => open(to.arriving)} />
      </At>
      <At x={212} y={264}>
        <RideToWorkWidget size="small" onPress={() => open(to.scheduled)} />
      </At>
      <AppRow y={458} />
      <SearchPill />
      <Dock />
      <At x={93} y={11} hardware>
        <DynamicIsland type="compact" minutes={islandMinutes['4:26']} onPress={() => open(to.arriving)} onLongPress={() => open(to.islandExpanded)} />
      </At>
    </Wallpaper>
  );
}
