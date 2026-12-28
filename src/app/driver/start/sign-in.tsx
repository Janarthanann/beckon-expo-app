import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Input, NavBar, OtpInput, Screen, Txt } from '@/components';
import { signIn, startHref } from '@/data/driverStart';
import { withHaptic } from '@/motion/haptics';

/**
 * Driver · Getting started 02 Sign in (`/driver/start/sign-in`; Figma Light 18088:8122, Dark 18096:6309, 10:32 AM): "What’s your
 * number?", the phone field ((206) 555-0168, "Code sent at 10:32 AM") and the 6-digit code with Elena's first four digits (3906) typed and
 * the fifth cell active; "Resend code in 0:24" counts down to a Resend link. Ghost "Trouble signing in?" (not designed: it only answers
 * the tap) over Continue (→ 03 Vehicle). The fields take the real keyboard, and the buttons ride on it.
 */
export default function DriverSignIn() {
  const router = useRouter();
  const [phone, setPhone] = useState<string>(signIn.phone);
  const [code, setCode] = useState<string>(signIn.typed);
  const [left, setLeft] = useState<number>(signIn.resendAfter);

  // "Resend code in 0:24", a second at a time.
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  return (
    <Screen
      header={<NavBar title={signIn.nav} />}
      avoidKeyboard
      topGap={16}
      gap={24}
      footerGap={16}
      footerBottom={12}
      footerFade={false}
      footer={
        <>
          <Button label={signIn.trouble} variant="ghost" size="medium" style={styles.centre} onPress={withHaptic(() => {})} />
          <Button label={signIn.next} block onPress={() => router.push(startHref.vehicle)} />
        </>
      }
    >
      <View style={styles.header}>
        <Txt variant="displayM">{signIn.title}</Txt>
        <Txt variant="bodyM" tone="secondary">
          {signIn.body}
        </Txt>
      </View>
      <Input
        label={signIn.phoneLabel}
        icon="phone"
        value={phone}
        onChangeText={setPhone}
        clearable
        helper={signIn.helper}
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        autoComplete="tel"
      />
      <View style={styles.code}>
        <Txt variant="labelL">{signIn.codeLabel}</Txt>
        <OtpInput value={code} onChangeText={setCode} />
        {left > 0 ? (
          <Txt variant="bodyS" tone="tertiary">
            {signIn.resendIn(left)}
          </Txt>
        ) : (
          <Pressable onPress={withHaptic(() => setLeft(signIn.resendAfter))} hitSlop={10} accessibilityRole="button" style={styles.resend}>
            <Txt variant="labelM" tone="brand">
              {signIn.resend}
            </Txt>
          </Pressable>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 8 },
  code: { gap: 12 },
  centre: { alignSelf: 'center' },
  resend: { alignSelf: 'flex-start' },
});
