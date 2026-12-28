import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ListGroup, ListRow, NavBar, Screen } from '@/components';
import { settings } from '@/data/earnings';
import { useSignOut } from '@/features/apps';
import { Group } from '@/features/earnings';
import { useAppearance, type Appearance } from '@/store/useAppearance';
import { useDriverSettings } from '@/store/useDriverSettings';

/** Appearance steps System → Light → Dark → System (the whole app follows it, as the rider's Account › Appearance does). */
const NEXT: Record<Appearance, Appearance> = { system: 'light', light: 'dark', dark: 'system' };

/**
 * Driver · Earnings & account 08 Settings (Figma Light 18095:3669, Dark 18097:5471, 5:04 PM), from Account: the request switches (new
 * request sound and airport requests on, trips over 45 min off), navigation (voice guidance On, avoid tolls off, Miles), the app
 * (Appearance switches the theme live; Language answers the tap) and Sign out, back to the kit picker. "Widgets & Watch" is an app
 * addition: it opens the driver extras (the Live Activity and the Watch).
 */
export default function DriverSettings() {
  const router = useRouter();
  const signOut = useSignOut();
  const on = useDriverSettings((s) => s.on);
  const set = useDriverSettings((s) => s.set);
  const appearance = useAppearance((s) => s.appearance);
  const setAppearance = useAppearance((s) => s.setAppearance);
  const { requests, navigation, app } = settings;
  const noop = () => {};
  return (
    <Screen header={<NavBar title="Settings" />} topGap={12} gap={16}>
      <Group title={requests.title}>
        <ListGroup style={styles.card}>
          {requests.rows.map((r) => (
            <ListRow key={r.key} icon={r.icon} label={r.label} on={on[r.key]} onToggle={(v) => set(r.key, v)} />
          ))}
        </ListGroup>
      </Group>
      <Group title={navigation.title}>
        <ListGroup style={styles.card}>
          <ListRow icon={navigation.voice.icon} label={navigation.voice.label} value={navigation.voice.value} chevron={false} onPress={noop} />
          <ListRow icon={navigation.tolls.icon} label={navigation.tolls.label} on={on[navigation.tolls.key]} onToggle={(v) => set(navigation.tolls.key, v)} />
          <ListRow icon={navigation.units.icon} label={navigation.units.label} value={navigation.units.value} chevron={false} onPress={noop} />
        </ListGroup>
      </Group>
      <Group title={app.title}>
        <ListGroup style={styles.card}>
          <ListRow
            icon={app.appearance.icon}
            label={app.appearance.label}
            value={app.appearance.values[appearance]}
            chevron={false}
            haptic="tick"
            onPress={() => setAppearance(NEXT[appearance])}
          />
          <ListRow icon={app.language.icon} label={app.language.label} value={app.language.value} chevron={false} onPress={noop} />
          <ListRow icon={app.extras.icon} label={app.extras.label} onPress={() => router.push(app.extras.href)} />
        </ListGroup>
      </Group>
      <ListGroup style={styles.card}>
        <ListRow icon="sign-out" label={settings.signOut} danger chevron={false} onPress={signOut} />
      </ListGroup>
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Figma's cards: 2pt above and below the 56pt rows.
  card: { paddingVertical: 2 },
});
