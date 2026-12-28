import { StyleSheet, View } from 'react-native';
import { Icon, SectionHeader, Txt, VehicleCircle } from '@/components';
import { setupSteps, startHref, vehicle } from '@/data/driverStart';
import { RowLink, SetupCard, SetupNote, SetupRow, SetupScreen, useSetupNext } from '@/features/driverStart';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Driver · Getting started 03 Vehicle (`/driver/start/vehicle`; Figma Light 18091:6913, Dark 18096:6371, 10:33 AM; step 5 of 14):
 * the car card (the car in its 40pt lifted circle, "Silver hybrid sedan", "CDR 2471 · Washington plate · 4 seats", Edit), "Ride types you can drive"
 * (Standard and Comfort checked, XL "Not eligible": it needs 6 seats) and the trunk note. Continue → 04 Documents (or back, from Account).
 */
export default function DriverVehicle() {
  const { colors } = useTheme();
  const next = useSetupNext(startHref.documents);
  return (
    <SetupScreen step={setupSteps.vehicle} title={vehicle.title} body={vehicle.body} button={vehicle.next} onNext={next}>
      <SetupCard>
        <SetupRow leading={<VehicleCircle type="standard" />} title={vehicle.car.name} big detail={vehicle.car.detail} pad={16} trailing={<RowLink label={vehicle.car.edit} />} />
      </SetupCard>
      <View style={styles.section}>
        <SectionHeader title={vehicle.typesTitle} />
        <SetupCard>
          {vehicle.types.map((t, i) => (
            <SetupRow
              key={t.type}
              leading={<VehicleCircle type={t.type} />}
              title={t.name}
              detail={t.detail}
              divider={i < vehicle.types.length - 1}
              trailing={
                t.eligible ? (
                  <Icon name="check-circle-fill" size={22} color={colors.icon.brand} />
                ) : (
                  <Txt variant="metaM" tone="tertiary">
                    {vehicle.notEligible}
                  </Txt>
                )
              }
            />
          ))}
        </SetupCard>
      </View>
      <SetupNote icon="suitcase">{vehicle.note}</SetupNote>
    </SetupScreen>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8 },
});
