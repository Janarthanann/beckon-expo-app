import { StyleSheet, View } from 'react-native';
import { ListRow } from '@/components';
import { accessibilityStep, onboardingHref } from '@/data/onboarding';
import { NoteLine, RowsBox } from '@/features/auth';
import { OnboardingFrame } from '@/features/onboarding';
import { useOnboarding, type AccessKey } from '@/store/useOnboarding';

/**
 * Onboarding · 08 Accessibility (`/onboarding/accessibility`, Figma Light 12018:18148, Dark 12021:1312, 8:19 PM): four switches
 * (Wheelchair-accessible rides, Service animal, Text instead of calling (on), Extra time to get in), the note that Beckon follows the
 * iPhone's text size and VoiceOver, and Continue. Continue and Skip go on to 09 Live Activities.
 */
export default function Accessibility() {
  const access = useOnboarding((s) => s.access);
  const setAccess = useOnboarding((s) => s.setAccess);
  const s = accessibilityStep;
  return (
    <OnboardingFrame step={s.step} skip title={s.title} body={s.body} cta={s.cta} next={onboardingHref.live}>
      <RowsBox pad={4}>
        {s.rows.map((r, i) => (
          <ListRow
            key={r.key}
            icon={r.icon}
            label={r.label}
            on={access[r.key as AccessKey]}
            onToggle={(on) => setAccess(r.key as AccessKey, on)}
            divider={i < s.rows.length - 1}
            // Figma's row width fits "Wheelchair-accessible rides" on one line (`RowsBox` gives its hairline back); with a larger
            // text size it wraps rather than cutting off.
            lines={2}
          />
        ))}
      </RowsBox>
      <View style={styles.note}>
        <NoteLine icon="info">{s.note}</NoteLine>
      </View>
    </OnboardingFrame>
  );
}

const styles = StyleSheet.create({
  note: { marginTop: 16 },
});
