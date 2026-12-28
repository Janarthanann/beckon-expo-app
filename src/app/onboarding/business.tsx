import { businessStep, onboardingHref } from '@/data/onboarding';
import { BusinessCard, OnboardingFrame } from '@/features/onboarding';

/**
 * Onboarding · 07 Business profile (`/onboarding/business`, Figma Light 12018:18217, Dark 12021:1357, 8:18 PM): "Riding for work?", the
 * Lakeline Studio card (the office photo; Office 400 Westlake Ave N, Billing Monthly statement, Receipts maya@beckon.app), and "Add
 * Business profile" (Primary) over "Not now". Both, and Skip, go on to 08 Accessibility.
 */
export default function Business() {
  const s = businessStep;
  return (
    <OnboardingFrame step={s.step} skip title={s.title} body={s.body} cta={s.cta} notNow={s.notNow} next={onboardingHref.accessibility}>
      <BusinessCard />
    </OnboardingFrame>
  );
}
