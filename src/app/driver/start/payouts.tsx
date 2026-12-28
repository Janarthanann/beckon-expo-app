import { useRouter } from 'expo-router';
import { Txt } from '@/components';
import { payoutSetup, setupSteps, startHref } from '@/data/driverStart';
import { RowLink, SetupCard, SetupRow, SetupScreen, useSetupNext } from '@/features/driverStart';

/**
 * Driver · Getting started 05 Payouts (`/driver/start/payouts`; Figma Light 18091:7089, Dark 18096:6531, 10:35 AM; the last step):
 * Checking •• 3308 (Change), weekly payout (free, Mon, Nov 23), instant cash out ($0.85) and tips. Finish setup → Drive (06 Go online),
 * closing the setup; opened from Account, it goes back.
 */
export default function DriverPayouts() {
  const router = useRouter();
  const finish = useSetupNext(startHref.drive, () => router.dismissTo(startHref.drive));
  return (
    <SetupScreen step={setupSteps.payouts} title={payoutSetup.title} body={payoutSetup.body} button={payoutSetup.finish} onNext={finish}>
      <SetupCard>
        <SetupRow icon="bank" title={payoutSetup.account.title} big detail={payoutSetup.account.detail} pad={16} trailing={<RowLink label={payoutSetup.account.action} />} />
      </SetupCard>
      <SetupCard>
        {payoutSetup.rows.map((r, i) => (
          <SetupRow
            key={r.title}
            icon={r.icon}
            title={r.title}
            detail={r.detail}
            divider={i < payoutSetup.rows.length - 1}
            trailing={
              r.value ? (
                <Txt variant="metaM" tone="secondary">
                  {r.value}
                </Txt>
              ) : undefined
            }
          />
        ))}
      </SetupCard>
    </SetupScreen>
  );
}
