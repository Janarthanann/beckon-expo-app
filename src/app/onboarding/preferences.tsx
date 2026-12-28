import { StyleSheet, View } from 'react-native';
import { OptionCard, SegmentedControl, Txt } from '@/components';
import { onboardingHref, preferencesStep } from '@/data/onboarding';
import { CardLabel } from '@/features/auth';
import { OnboardingFrame } from '@/features/onboarding';
import { haptics } from '@/motion';
import { useOnboarding, type PreferenceKey } from '@/store/useOnboarding';

/**
 * Onboarding · 05 Ride preferences (`/onboarding/preferences`, Figma Light 12018:18268, Dark 12021:1385, 8:16 PM): "How do you like to
 * ride?", Quiet ride and Help with bags as multi-select Option Cards (the check mark; each turns on and off; both on, as Figma), the Temperature segmented control
 * (Cooler · No preference · Warmer, Warmer chosen) and its caption, and Continue. Continue and Skip go on to 06 Safety.
 */
export default function Preferences() {
  const preferences = useOnboarding((s) => s.preferences);
  const togglePreference = useOnboarding((s) => s.togglePreference);
  const temperature = useOnboarding((s) => s.temperature);
  const setTemperature = useOnboarding((s) => s.setTemperature);
  const s = preferencesStep;
  return (
    <OnboardingFrame step={s.step} skip title={s.title} body={s.body} cta={s.cta} next={onboardingHref.safety}>
      <View style={styles.options}>
        {s.options.map((o) => (
          <OptionCard
            key={o.key}
            icon={o.icon}
            title={o.title}
            subtitle={o.subtitle}
            choice="multiple"
            selected={preferences[o.key as PreferenceKey]}
            onPress={() => {
              haptics.tick();
              togglePreference(o.key as PreferenceKey);
            }}
          />
        ))}
      </View>
      <View style={styles.temperature}>
        <CardLabel>{s.temperatureLabel}</CardLabel>
        <View style={styles.segments}>
          <SegmentedControl options={[...s.temperatures]} selected={temperature} onChange={setTemperature} />
        </View>
        <Txt variant="metaS" tone="tertiary" style={styles.caption}>
          {s.caption}
        </Txt>
      </View>
    </OnboardingFrame>
  );
}

const styles = StyleSheet.create({
  options: { gap: 12 },
  temperature: { marginTop: 24 },
  segments: { marginTop: 2 },
  caption: { marginTop: 10 },
});
