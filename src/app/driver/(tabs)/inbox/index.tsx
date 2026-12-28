import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PageHeader, RowCard, Screen, TAB_BAR_CLEARANCE } from '@/components';
import { inbox } from '@/data/earnings';
import { DriverRow, Group, RowAvatar, RowTile } from '@/features/earnings';

/**
 * The driver app's Inbox tab (Figma's Driver Tab Bar has it; no Figma screen draws it, so it's an app addition), about 4:58 PM, in the
 * page's own row style: the chat with Maya (her trip's last line, 4:55; it opens Driving 10 Chat with Maya), then the SEA queue (#14,
 * 4:57; 06 Airport queue) and the week's payout (04 Cash out).
 */
export default function Inbox() {
  const router = useRouter();
  const groups = [inbox.messages, inbox.updates];
  return (
    <Screen topGap={0} gap={8} bottomGap={TAB_BAR_CLEARANCE} bottomInset={false}>
      <PageHeader kicker={inbox.kicker} title={inbox.title} />
      <View style={styles.content}>
        {groups.map((g) => (
          <Group key={g.title} title={g.title}>
            <RowCard>
              {g.rows.map((r, i) => (
                <DriverRow
                  key={r.key}
                  leading={'person' in r ? <RowAvatar person={r.person} /> : <RowTile icon={r.icon} />}
                  title={r.title}
                  subtitle={r.detail}
                  value={r.time}
                  padY={12}
                  divider={i < g.rows.length - 1}
                  onPress={() => router.push(r.href)}
                />
              ))}
            </RowCard>
          </Group>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { marginTop: 12, gap: 20 },
});
