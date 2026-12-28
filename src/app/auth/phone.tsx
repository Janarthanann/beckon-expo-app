import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Input, NavBar, Screen } from '@/components';
import { authHref, phoneStep } from '@/data/auth';
import { IntroTitle } from '@/features/auth';
import { useAuth } from '@/store/useAuth';

/** "(206) 555-0147" as the digits come in (US numbers, 10 digits). */
function formatPhone(text: string) {
  const d = text.replace(/\D/g, '').slice(0, 10);
  if (d.length === 0) return '';
  if (d.length < 4) return `(${d}`;
  if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

/**
 * Auth · 02 Phone (`/auth/phone`, Figma Light 10014:13933, Dark 12021:2814, 4:20 PM): "What’s your number?", the focused Phone number
 * field with Maya's (206) 555-0147, and Send code (Primary) over "Trouble signing in?" (Ghost), 8pt above the keyboard. The phone pad
 * is the real one (Figma draws iOS's); Send code waits for a whole number.
 */
export default function Phone() {
  const router = useRouter();
  const phone = useAuth((s) => s.phone);
  const setPhone = useAuth((s) => s.setPhone);
  const whole = phone.replace(/\D/g, '').length === 10;
  return (
    <Screen
      header={<NavBar />}
      topGap={16}
      avoidKeyboard
      footerGap={6}
      footer={
        <>
          <Button label={phoneStep.send} block disabled={!whole} onPress={() => router.push(authHref.code)} />
          <Button label={phoneStep.trouble} variant="ghost" size="medium" style={styles.center} onPress={() => router.push(authHref.help)} />
        </>
      }
    >
      <IntroTitle title={phoneStep.title} body={phoneStep.body} />
      <Input
        label={phoneStep.label}
        icon="phone"
        value={phone}
        onChangeText={(t) => setPhone(formatPhone(t))}
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        autoComplete="tel"
        returnKeyType="done"
        clearable
        autoFocus
        onSubmitEditing={() => whole && router.push(authHref.code)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignSelf: 'center' },
});
