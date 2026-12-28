import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, Button, FareRow, NavBar, Screen } from '@/components';
import { authHref, foundStep } from '@/data/auth';
import { images } from '@/data/images';
import { IntroTitle, RowsBox } from '@/features/auth';
import { useAuth } from '@/store/useAuth';

/**
 * Auth · 06 Account found (`/auth/found`, after the code or Sign in with Apple; Figma Light 10014:14631, Dark 12021:3040, 4:21 PM): Maya's
 * 80pt photo, "We found your account", the number it's linked to, her account card (Name, Email, Home, Work, Payment as Fare Rows), and
 * "Continue as Maya" (Primary → 07 Welcome back) over "Not you? Use another account" (Ghost → 01 Sign in).
 */
export default function AccountFound() {
  const router = useRouter();
  const phone = useAuth((s) => s.phone);
  return (
    <Screen
      header={<NavBar />}
      topGap={16}
      gap={0}
      footerGap={6}
      footer={
        <>
          <Button label={foundStep.continue} block onPress={() => router.push(authHref.welcomeBack)} />
          <Button label={foundStep.other} variant="ghost" size="medium" style={styles.center} onPress={() => router.dismissTo(authHref.signIn)} />
        </>
      }
    >
      <View style={styles.avatar}>
        <Avatar size="xl" photo={images.avatarMaya} />
      </View>
      <IntroTitle title={foundStep.title} body={foundStep.body(phone)} align="center" style={styles.title} />
      <RowsBox pad={10} style={styles.card}>
        {foundStep.rows.map((r) => (
          <FareRow key={r.label} label={r.label} value={r.value} />
        ))}
      </RowsBox>
    </Screen>
  );
}

const styles = StyleSheet.create({
  avatar: { alignItems: 'center' },
  title: { marginTop: 24, paddingHorizontal: 20 },
  card: { marginTop: 28, gap: 4 },
  center: { alignSelf: 'center' },
});
