import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Icon, NavBar, OtpInput, Screen, Txt } from '@/components';
import { authHref, codeStep } from '@/data/auth';
import { IntroTitle } from '@/features/auth';
import { haptics } from '@/motion';
import { useAuth } from '@/store/useAuth';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Auth · 03 Code (`/auth/code`, Figma Light 10014:14010, Dark 12021:2891, 4:21 PM): "Enter the code", "We texted a 6-digit code to (206)
 * 555-0147.", the six OTP cells with 3 9 1 6 5 typed and the sixth waiting, "Resend code in 0:42" counting down, and Verify (Primary)
 * over "Didn’t get it? Get help" (Ghost). Typing the last digit verifies, as Verify does: on to 06 Account found.
 */
export default function Code() {
  const router = useRouter();
  const { colors } = useTheme();
  const phone = useAuth((s) => s.phone);
  const [code, setCode] = useState<string>(codeStep.typed);
  const [seconds, setSeconds] = useState<number>(codeStep.resendIn);
  const verified = useRef(false);

  const verify = () => {
    if (verified.current) return;
    verified.current = true;
    haptics.success();
    router.push(authHref.found);
    // Back on this screen later, it can verify again.
    setTimeout(() => (verified.current = false), 800);
  };

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  useEffect(() => {
    if (code.length < 6) return;
    const t = setTimeout(verify, 300);
    return () => clearTimeout(t);
    // `verify` only navigates.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  return (
    <Screen
      header={<NavBar />}
      topGap={16}
      gap={0}
      avoidKeyboard
      footerGap={6}
      footer={
        <>
          <Button label={codeStep.verify} block onPress={verify} />
          <Button label={codeStep.help} variant="ghost" size="medium" style={styles.center} onPress={() => router.push(authHref.help)} />
        </>
      }
    >
      <IntroTitle title={codeStep.title} body={codeStep.body(phone)} />
      <View style={styles.cells}>
        <OtpInput value={code} onChangeText={setCode} autoFocus />
      </View>
      {seconds > 0 ? (
        <View style={styles.resend}>
          <Icon name="clock" size={16} color={colors.icon.tertiary} />
          <Txt variant="metaS" tone="tertiary">
            {codeStep.resendLabel(seconds)}
          </Txt>
        </View>
      ) : (
        <Pressable
          onPress={() => {
            haptics.tap();
            setCode('');
            setSeconds(59);
          }}
          accessibilityRole="button"
          hitSlop={12}
          style={styles.resend}
        >
          <Icon name="clock" size={16} color={colors.icon.brand} />
          <Txt variant="labelM" tone="brand">
            {codeStep.resend}
          </Txt>
        </Pressable>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  cells: { marginTop: 24 },
  resend: { marginTop: 20, flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
  center: { alignSelf: 'center' },
});
