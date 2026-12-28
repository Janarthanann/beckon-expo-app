import { locationStep, onboardingHref } from '@/data/onboarding';
import { LocationMapCard, OnboardingFrame } from '@/features/onboarding';

/**
 * Onboarding · 01 Location (`/onboarding`, Welcome's "Get started"; Figma Light 12019:1190, Dark 12021:1567, Sun Nov 8, 8:12 PM): "Turn on
 * location", the Capitol Hill map card with Maya's blue dot at 1123 E Pine St, and "Allow location" (Primary) over "Not now". Both go on
 * to 02 Notifications (a real app asks iOS here).
 */
export default function Location() {
  return (
    <OnboardingFrame
      step={locationStep.step}
      title={locationStep.title}
      body={locationStep.body}
      cta={locationStep.allow}
      notNow={locationStep.notNow}
      next={onboardingHref.notifications}
    >
      <LocationMapCard />
    </OnboardingFrame>
  );
}
