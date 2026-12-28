import { useRouter } from 'expo-router';
import { Button, DetailRow, NavBar, PlanCard, Screen, Txt } from '@/components';
import { one } from '@/data/account';
import { PhotoHero, RowsCard } from '@/features/account';
import { haptics } from '@/motion/haptics';

/**
 * Account · 05 Beckon One (Figma Light 12018:18058, Dark 12018:21703) at 2:12 PM, a full-screen modal (Close): the membership on the
 * downtown-at-dusk photo, its three perks (no booking fee, 10% off Comfort, priority airport pickups), the $9.99 plan (picked) and the
 * billing line. Join for $9.99/month closes it (Maya isn't a member yet: joining isn't designed).
 */
export default function BeckonOne() {
  const router = useRouter();
  return (
    <Screen
      header={<NavBar leading="close" />}
      topGap={12}
      gap={16}
      footer={
        <Button
          label={one.join}
          block
          onPress={() => {
            haptics.success();
            router.back();
          }}
        />
      }
    >
      <PhotoHero {...one.hero} height={196} />
      <RowsCard inset separator={false}>
        {one.perks.map((p, i) => (
          <DetailRow key={p.key} icon={p.icon} title={p.title} subtitle={p.subtitle} divider={i < one.perks.length - 1} />
        ))}
      </RowsCard>
      <PlanCard title={one.plan.title} badge={one.plan.badge} subtitle={one.plan.subtitle} amount={one.plan.amount} period={one.plan.period} selected />
      <Txt variant="metaS" tone="tertiary">
        {one.fine}
      </Txt>
    </Screen>
  );
}
