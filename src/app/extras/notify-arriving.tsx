import { StyleSheet, View } from 'react-native';
import { Notification } from '@/components';
import { arrivingSea as n, islandMinutes, to } from '@/data/extras';
import { At, AppRow, BeckonIcon, Dock, SearchPill, Wallpaper, useOpen } from '@/features/extras';
import { DynamicIsland, LiveRideWidget, RideToWorkWidget } from '@/features/widgets';

/**
 * iOS Extras · 09 Notification · Arriving at SEA (Figma Light 10014:31999, Dark 12017:13832) at 4:51: the Time Sensitive banner
 * "Arriving at SEA in 3 min" over the Home Screen (→ Your ride · Nearly there), the island at 3 min and the small Live ride widget.
 * The device's status bar is hidden: the drawn compact island is wider than the gap iOS leaves between the time and the status icons.
 */
export default function NotifyArrivingPreview() {
  const open = useOpen();
  const nearly = () => open(to.nearly);
  return (
    <Wallpaper statusBar={false}>
      <AppRow y={74} />
      <AppRow y={170} />
      <At x={20} y={264}>
        <LiveRideWidget size="small" at="4:51" onPress={nearly} />
      </At>
      <At x={212} y={264}>
        <RideToWorkWidget size="small" onPress={() => open(to.scheduled)} />
      </At>
      <AppRow y={458} />
      <SearchPill />
      <Dock />
      <At x={16} y={58}>
        <View style={styles.banner}>
          <Notification title={n.title} body={n.body} time={n.time} timeSensitive appIcon={<BeckonIcon size={38} />} onPress={nearly} />
        </View>
      </At>
      <At x={93} y={11} hardware>
        <DynamicIsland type="compact" minutes={islandMinutes['4:51']} onPress={nearly} />
      </At>
    </Wallpaper>
  );
}

const styles = StyleSheet.create({
  banner: { width: 370 },
});
