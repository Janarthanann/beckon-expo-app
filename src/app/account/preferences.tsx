import { useRouter } from 'expo-router';
import { Button, ListRow, NavBar, OptionCard, Screen, SegmentedControl, Txt } from '@/components';
import { preferences } from '@/data/account';
import { Group, RowsCard } from '@/features/account';
import { haptics } from '@/motion/haptics';
import { useAccount } from '@/store/useAccount';

/**
 * Account · 06 Ride preferences (Figma Light 12018:19432, Dark 12018:21848) at 2:14 PM: Quiet ride and Help with bags (multi-select
 * Option Cards with the check mark: each toggles), the temperature (Cooler · No preference · Warmer, Warmer picked), the defaults (Standard from 11th Ave & E Pine St) and the
 * pet and wheelchair switches (off). Every choice works; Save goes back.
 */
export default function RidePreferences() {
  const router = useRouter();
  const options = useAccount((s) => s.options);
  const toggleOption = useAccount((s) => s.toggleOption);
  const temperature = useAccount((s) => s.temperature);
  const setTemperature = useAccount((s) => s.setTemperature);
  const switches = useAccount((s) => s.switches);
  const setSwitch = useAccount((s) => s.setSwitch);
  return (
    <Screen
      header={<NavBar title={preferences.title} />}
      topGap={12}
      gap={16}
      footer={
        <Button
          label={preferences.save}
          block
          onPress={() => {
            haptics.success();
            router.back();
          }}
        />
      }
    >
      <Txt variant="bodyM" tone="secondary">
        {preferences.intro}
      </Txt>
      {preferences.options.map((o) => (
        <OptionCard
          key={o.key}
          icon={o.icon}
          title={o.title}
          subtitle={o.subtitle}
          choice="multiple"
          selected={options.includes(o.key)}
          onPress={() => {
            haptics.tick();
            toggleOption(o.key);
          }}
        />
      ))}
      <Group label={preferences.temperatureLabel}>
        <SegmentedControl options={preferences.temperatures} selected={temperature} onChange={setTemperature} />
      </Group>
      <Group label={preferences.defaultsLabel}>
        <RowsCard>
          {preferences.defaults.map((row) => (
            <ListRow key={row.key} icon={row.icon} label={row.label} value={row.value} chevron={false} />
          ))}
        </RowsCard>
      </Group>
      <Group label={preferences.alsoLabel}>
        <RowsCard>
          {preferences.also.map((row) => (
            <ListRow key={row.key} icon={row.icon} label={row.label} on={switches[row.key]} onToggle={(on) => setSwitch(row.key, on)} />
          ))}
        </RowsCard>
      </Group>
    </Screen>
  );
}
