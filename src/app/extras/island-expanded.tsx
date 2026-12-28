import { to } from '@/data/extras';
import { At, AppRow, Dock, SearchPill, Wallpaper, useOpen } from '@/features/extras';
import { DynamicIsland, LiveRideWidget, RideToWorkWidget } from '@/features/widgets';

/**
 * iOS Extras · 07 Dynamic Island · Expanded (Figma Light 10014:31949, Dark 12017:13782) at 4:41: the island grown from the cutout
 * (Arriving 4:54 PM, SEA Departures · 6.9 mi left · via I-5 S, the car on the bar; → Your ride · On trip) over the Home Screen with the
 * small Live ride (13 min) and Ride to work widgets. Figma draws no status bar under it, so it is hidden; the device's camera cutout
 * sits in the island's black between the mark and "13 min".
 */
export default function IslandExpandedPreview() {
  const open = useOpen();
  return (
    <Wallpaper statusBar={false}>
      <AppRow y={74} />
      <AppRow y={170} />
      <At x={20} y={264}>
        <LiveRideWidget size="small" at="4:41" onPress={() => open(to.onTrip)} />
      </At>
      <At x={212} y={264}>
        <RideToWorkWidget size="small" onPress={() => open(to.scheduled)} />
      </At>
      <AppRow y={458} />
      <SearchPill />
      <Dock />
      <At x={16} y={11} hardware>
        <DynamicIsland type="expanded" onPress={() => open(to.onTrip)} />
      </At>
    </Wallpaper>
  );
}
