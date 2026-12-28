import { StyleSheet, View } from 'react-native';
import { onboardingHref, safetyStep } from '@/data/onboarding';
import { CardLabel, NoteLine } from '@/features/auth';
import { OnboardingFrame, RidePinCard, TrustedContactCard } from '@/features/onboarding';

/**
 * Onboarding · 06 Safety (`/onboarding/safety`, Figma Light 12018:14515, Dark 12021:1241, 8:17 PM): "Set up safety", Jordan Okafor as the
 * trusted contact (added: the blue check), "Ask for a ride PIN" on with its caption, the emergency note, and Continue. Continue and Skip
 * go on to 07 Business profile.
 */
export default function Safety() {
  const s = safetyStep;
  return (
    <OnboardingFrame step={s.step} skip title={s.title} body={s.body} cta={s.cta} next={onboardingHref.business}>
      <CardLabel>{s.contactLabel}</CardLabel>
      <TrustedContactCard onPress={() => {}} />
      <View style={styles.section}>
        <CardLabel>{s.pinLabel}</CardLabel>
        <RidePinCard />
      </View>
      <View style={styles.note}>
        <NoteLine icon="siren">{s.emergency}</NoteLine>
      </View>
    </OnboardingFrame>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 20 },
  note: { marginTop: 16 },
});
