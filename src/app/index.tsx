import { StyleSheet, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { AppIcon, Button, Card, Logo, Screen, Txt } from '@/components';
import { appLinks } from '@/features/apps';

type AppCard = { name: string; detail: string; open: Href; start: Href; startLabel: string };

const APPS: AppCard[] = [
  { name: 'Beckon', detail: 'Rider app · 120 screens', open: appLinks.rider.open, start: appLinks.rider.start, startLabel: 'Start from launch' },
  { name: 'Beckon Driver', detail: 'Driver app · 27 screens', open: appLinks.driver.open, start: appLinks.driver.start, startLabel: 'Start from sign in' },
];

/**
 * `/`, the kit picker (code only, not a Figma screen): the kit holds two apps, so it opens here. Built from the kit's own components
 * (Logo, Card, App Icon, Button), calm in Light and Dark: "Choose an app", a card per app with Open (its first tab) and a quiet way in
 * from the start (Launch for Beckon, sign-in for Beckon Driver). Sign out in either app comes back here, and so does a reload.
 */
export default function KitPicker() {
  const router = useRouter();
  return (
    <Screen topGap={16} gap={28}>
      <Logo />
      <Txt variant="displayL">Choose an app</Txt>
      <View style={styles.cards}>
        {APPS.map((app) => (
          <Card key={app.name} gap={20} padding={20}>
            <View style={styles.head}>
              <AppIcon size={56} />
              <View style={styles.titles}>
                <Txt variant="titleM">{app.name}</Txt>
                <Txt variant="metaM" tone="secondary">
                  {app.detail}
                </Txt>
              </View>
            </View>
            <View style={styles.actions}>
              <Button label="Open" variant="inverse" size="medium" onPress={() => router.push(app.open)} accessibilityLabel={`Open ${app.name}`} />
              <Button label={app.startLabel} variant="ghost" size="medium" onPress={() => router.push(app.start)} />
            </View>
          </Card>
        ))}
      </View>
      <Txt variant="metaS" tone="secondary" align="center">
        Sign out brings you back here.
      </Txt>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cards: { gap: 16 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  titles: { flex: 1, gap: 2 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
