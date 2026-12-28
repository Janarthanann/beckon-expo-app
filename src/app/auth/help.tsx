import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, ListGroup, ListRow, NavBar, Screen } from '@/components';
import { authHref, helpStep } from '@/data/auth';
import { IntroTitle, NoteLine } from '@/features/auth';

/**
 * Auth · 05 Help (`/auth/help`, from Phone's "Trouble signing in?" or Code's "Didn’t get it? Get help"; Figma Light 10014:14082, Dark
 * 12021:3004, 4:21 PM): "Trouble signing in?", four topics (no screens of their own: they answer the tap), the never-share note, and
 * "Text me a new code" (Primary: back to 03 Code, or on to it) over "Contact support" (Ghost).
 */
export default function Help() {
  const router = useRouter();
  return (
    <Screen
      header={<NavBar />}
      topGap={16}
      gap={0}
      footerGap={6}
      footer={
        <>
          <Button label={helpStep.newCode} block onPress={() => router.dismissTo(authHref.code)} />
          <Button label={helpStep.support} variant="ghost" size="medium" style={styles.center} onPress={() => {}} />
        </>
      }
    >
      <IntroTitle title={helpStep.title} body={helpStep.body} />
      <View style={styles.topics}>
        <ListGroup>
          {helpStep.topics.map((t, i) => (
            <ListRow key={t.label} icon={t.icon} label={t.label} onPress={() => {}} divider={i < helpStep.topics.length - 1} />
          ))}
        </ListGroup>
      </View>
      <View style={styles.note}>
        <NoteLine icon="shield-check">{helpStep.note}</NoteLine>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topics: { marginTop: 24 },
  note: { marginTop: 16 },
  center: { alignSelf: 'center' },
});
