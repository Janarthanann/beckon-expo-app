import { TabStack } from '@/features/apps';

/** A link straight to `/home/notifications` keeps Home 01 under it, so its Back lands on Home. */
export const unstable_settings = { anchor: 'index' };

/** The Home tab's own stack: its root and the screens its flow pushes under the tab bar (05 Notifications). */
export default function HomeStack() {
  return <TabStack />;
}
