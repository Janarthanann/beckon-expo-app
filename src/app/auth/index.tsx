import { useRouter } from 'expo-router';
import { authHref } from '@/data/auth';
import { SignInView } from '@/features/auth';

/**
 * Auth · 01 Sign in (`/auth`, Welcome's "I have an account"; Figma Light 10014:13922, Dark 12021:2802, 4:20 PM): the logo, "Sign in to
 * Beckon", and Continue with Apple (→ 04, the sheet rising over this screen) or Continue with phone (→ 02 Phone).
 */
export default function SignIn() {
  const router = useRouter();
  return <SignInView onApple={() => router.push(authHref.apple)} onPhone={() => router.push(authHref.phone)} />;
}
