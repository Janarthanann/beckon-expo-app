import { StyleSheet, View } from 'react-native';
import { ListGroup, ListRow, Notification } from '@/components';
import { notificationsStep, onboardingHref } from '@/data/onboarding';
import { OnboardingFrame } from '@/features/onboarding';
import { useOnboarding, type NotifyKey } from '@/store/useOnboarding';

/**
 * Onboarding · 02 Notifications (`/onboarding/notifications`, Figma Light 12018:22515, Dark 12021:1487, 8:13 PM): two previews of the
 * ride's alerts (the time-sensitive "Elena is here" and "Elena is on the way"), the three kinds as switches (Trip updates and Scheduled
 * ride reminders on, Offers and Beckon One off), and "Turn on notifications" over "Not now", on to 03 Home & Work.
 */
export default function Notifications() {
  const notify = useOnboarding((s) => s.notify);
  const setNotify = useOnboarding((s) => s.setNotify);
  const s = notificationsStep;
  return (
    <OnboardingFrame step={s.step} title={s.title} body={s.body} cta={s.cta} notNow={s.notNow} next={onboardingHref.places}>
      <View style={styles.previews}>
        {s.previews.map((n) => (
          <Notification key={n.title} title={n.title} body={n.body} time={n.time} timeSensitive={n.timeSensitive} />
        ))}
      </View>
      <ListGroup style={styles.rows}>
        {s.rows.map((r, i) => (
          <ListRow
            key={r.key}
            icon={r.icon}
            label={r.label}
            on={notify[r.key as NotifyKey]}
            onToggle={(on) => setNotify(r.key as NotifyKey, on)}
            divider={i < s.rows.length - 1}
          />
        ))}
      </ListGroup>
    </OnboardingFrame>
  );
}

const styles = StyleSheet.create({
  previews: { gap: 10 },
  rows: { marginTop: 24 },
});
