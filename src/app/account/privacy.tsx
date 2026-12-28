import { useState } from 'react';
import { Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { Alert, Button, DialogOverlay, ListRow, NavBar, Screen } from '@/components';
import { privacy, to } from '@/data/account';
import { Group, RowsCard } from '@/features/account';
import { useSignOut } from '@/features/apps';
import { haptics } from '@/motion/haptics';
import { useAccount } from '@/store/useAccount';
import { usePrivacy } from '@/store/usePrivacy';

/**
 * Account · 10 Privacy (Figma Light 12018:21136, Dark 12018:22038) at 2:18 PM: Location (While using, Precise location on), Ask Beckon
 * (What Beckon knows → Ask Beckon 08, Learn from my rides on), Your data (Personalized offers off, Download my data) and Delete account,
 * which asks first (an app addition) and then signs out to the kit picker. Below Figma's frame (an app addition), Security's Face ID
 * lock switch turns on Auth · 08's lock (kept across launches): it shows at once, as the Face ID check, then each time the rider app
 * launches (a relaunch, then Beckon from the kit picker) and whenever Beckon comes back after a minute away.
 */
export default function Privacy() {
  const router = useRouter();
  const switches = useAccount((s) => s.switches);
  const setSwitch = useAccount((s) => s.setSwitch);
  const lock = usePrivacy((s) => s.lock);
  const setLock = usePrivacy((s) => s.setLock);
  const signOut = useSignOut();
  const [confirm, setConfirm] = useState(false);
  const a = privacy.deleteAlert;
  return (
    <Screen header={<NavBar title={privacy.title} />} topGap={12} gap={16}>
      <Group label={privacy.locationLabel} note={privacy.locationNote}>
        <RowsCard>
          <ListRow icon={privacy.access.icon} label={privacy.access.label} value={privacy.access.value} chevron={false} />
          <ListRow icon={privacy.precise.icon} label={privacy.precise.label} on={switches[privacy.precise.key]} onToggle={(on) => setSwitch(privacy.precise.key, on)} />
        </RowsCard>
      </Group>
      <Group label={privacy.askLabel}>
        <RowsCard>
          <ListRow icon={privacy.knows.icon} label={privacy.knows.label} onPress={() => router.push(to.whatBeckonKnows)} />
          <ListRow icon={privacy.learn.icon} label={privacy.learn.label} on={switches[privacy.learn.key]} onToggle={(on) => setSwitch(privacy.learn.key, on)} />
        </RowsCard>
      </Group>
      <Group label={privacy.dataLabel}>
        <RowsCard>
          <ListRow
            icon={privacy.personalized.icon}
            label={privacy.personalized.label}
            on={switches[privacy.personalized.key]}
            onToggle={(on) => setSwitch(privacy.personalized.key, on)}
          />
          <ListRow icon={privacy.download.icon} label={privacy.download.label} onPress={() => {}} />
        </RowsCard>
      </Group>
      <RowsCard>
        <ListRow
          icon={privacy.delete.icon}
          label={privacy.delete.label}
          danger
          haptic={false}
          onPress={() => {
            haptics.arriving();
            setConfirm(true);
          }}
        />
      </RowsCard>
      <Group label={privacy.securityLabel} note={privacy.faceId.note}>
        <RowsCard>
          <ListRow
            icon={privacy.faceId.icon}
            label={privacy.faceId.label}
            on={lock}
            onToggle={(on) => {
              setLock(on);
              if (on) router.push(to.lock);
            }}
          />
        </RowsCard>
      </Group>
      <Modal visible={confirm} transparent animationType="none" onRequestClose={() => setConfirm(false)}>
        <DialogOverlay onDismiss={() => setConfirm(false)}>
          <Alert title={a.title} message={a.message}>
            <Button
              label={a.confirm}
              variant="danger"
              block
              onPress={() => {
                setConfirm(false);
                signOut();
              }}
            />
            <Button label={a.cancel} variant="secondary" block onPress={() => setConfirm(false)} />
          </Alert>
        </DialogOverlay>
      </Modal>
    </Screen>
  );
}
