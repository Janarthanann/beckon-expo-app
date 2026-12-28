import { liveStep, onboardingHref } from '@/data/onboarding';
import { LockScreenPreview, OnboardingFrame } from '@/features/onboarding';

/**
 * Onboarding · 09 Live Activities (`/onboarding/live`, Figma Light 12018:22584, Dark 12021:1534, 8:20 PM): "On your Lock Screen", a Lock
 * Screen preview of the airport ride (Fri, 4:26: Elena 2 min away, the Live Activity in State Driver arriving), and "Allow Live
 * Activities" (Primary) over "Not now", on to 10 All set. A real app needs a widget extension for Live Activities (README).
 */
export default function LiveActivities() {
  const s = liveStep;
  return (
    <OnboardingFrame step={s.step} title={s.title} body={s.body} cta={s.cta} notNow={s.notNow} next={onboardingHref.done}>
      <LockScreenPreview />
    </OnboardingFrame>
  );
}
