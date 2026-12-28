import { StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { documents, setupSteps, startHref } from '@/data/driverStart';
import { images } from '@/data/images';
import { Approved, SetupCard, SetupRow, SetupScreen, useSetupNext } from '@/features/driverStart';

/**
 * Driver · Getting started 04 Documents (`/driver/start/documents`; Figma Light 18091:6988, Dark 18096:6438, 10:34 AM; step 9 of 14):
 * six documents, all Approved (license, registration, insurance, background check, Elena's photo, inspection), and "Covered on every
 * trip" with the `shield-check` Fill in `icon/brand`. Continue → 05 Payouts (or back, from Account).
 */
export default function DriverDocuments() {
  const next = useSetupNext(startHref.payouts);
  return (
    <SetupScreen step={setupSteps.documents} title={documents.title} body={documents.body} button={documents.next} onNext={next}>
      <SetupCard>
        {documents.rows.map((d, i) => (
          <SetupRow
            key={d.title}
            icon={d.icon}
            leading={d.photo ? <Image source={images.avatarElena} style={styles.photo} contentFit="cover" accessibilityIgnoresInvertColors /> : undefined}
            title={d.title}
            detail={d.detail}
            pad={12}
            divider={i < documents.rows.length - 1}
            trailing={<Approved label={documents.status} />}
          />
        ))}
      </SetupCard>
      <SetupCard>
        <SetupRow icon="shield-check-fill" brand title={documents.covered.title} detail={documents.covered.body} lines={2} />
      </SetupCard>
    </SetupScreen>
  );
}

const styles = StyleSheet.create({
  // Figma: a 24pt photo in the 22pt glyph column (12 to the text).
  photo: { width: 24, height: 24, borderRadius: 12 },
});
