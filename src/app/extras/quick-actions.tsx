import { quickActions, to } from '@/data/extras';
import { At, AppRow, BeckonIcon, Dock, Menu, SearchPill, Wallpaper, useOpen } from '@/features/extras';
import { RideToWorkWidget, RidesNearbyWidget } from '@/features/widgets';

/**
 * iOS Extras · 10 Quick actions (Figma Light 10014:31851, Dark 12017:13683) at 4:24: the Beckon icon long-pressed over the blurred Home
 * Screen (the Rides nearby and Ride to work widgets). Ride to SEA → Ride options (to SEA Departures), Ride to work → Saved places (Work),
 * Ask Beckon → Ask, Where to? → Where to; the icon opens Home.
 */
export default function QuickActionsPreview() {
  const open = useOpen();
  return (
    <Wallpaper
      blurred
      over={
        <>
          <At x={28} y={446}>
            <BeckonIcon onPress={() => open(to.home)} />
          </At>
          <At x={28} y={522}>
            <Menu width={262} items={quickActions.map((a) => ({ key: a.key, label: a.label, detail: a.detail, icon: a.icon, onPress: () => open(a.to) }))} />
          </At>
        </>
      }
    >
      <At x={20} y={64}>
        <RidesNearbyWidget />
      </At>
      <At x={20} y={254}>
        <RideToWorkWidget />
      </At>
      <AppRow y={446} beckon />
      <AppRow y={540} />
      <SearchPill />
      <Dock />
    </Wallpaper>
  );
}
