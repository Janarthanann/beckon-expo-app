import { LockScreen } from '@/features/lock';

/**
 * Auth · 08 Face ID lock (`/auth/lock`, Figma Light 14142:3825, Dark 14142:3855, 4:24 PM): while Beckon's optional lock is on
 * (`usePrivacy.lock`, Account › Privacy › Face ID lock, kept across launches) it shows at once when it's turned on, as the rider app
 * launches (from the kit picker, or a link straight to a rider screen) and on the way back after a minute in the background. It fades in
 * over the app and can't be swiped away: Face ID or "Use passcode" unlock back to the screen underneath (opened by its link, to Home).
 */
export default function Lock() {
  return <LockScreen />;
}
