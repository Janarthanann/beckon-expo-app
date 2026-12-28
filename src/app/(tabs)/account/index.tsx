import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, Icon, ListRow, Screen, Txt } from '@/components';
import { account, to } from '@/data/account';
import { images } from '@/data/images';
import { maya } from '@/data/profile';
import { RowsCard } from '@/features/account';
import { useSignOut, useTabClearance } from '@/features/apps';
import { withHaptic } from '@/motion/haptics';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Account · 01 Account (Figma Light 12018:13549, Dark 12018:21323), the Account tab at 2:06 PM: "Account" (Display/M), Maya's card
 * (→ 02 Personal info), the Business profile tile (→ 04) and the Beckon One tile (→ 05), then Saved places · Ride preferences · Safety
 * and Notifications · Appearance · Privacy · Help · About. Last, the card Figma added from the app: Widgets & Watch (→ iOS Extras, with
 * its chevron) and Sign out (→ the kit picker), a red danger row with no chevron.
 */
export default function Account() {
  const router = useRouter();
  const { colors } = useTheme();
  const clearance = useTabClearance();
  const signOut = useSignOut();
  const card = { backgroundColor: colors.bg.surface, borderColor: colors.border.default };
  return (
    <Screen topGap={0} gap={10} bottomGap={clearance} bottomInset={false}>
      {/* Figma `Page Header` (no kicker): 50pt, the title 8pt down, the first card 18pt below it. */}
      <View style={styles.header}>
        <Txt variant="displayM" accessibilityRole="header">
          {account.title}
        </Txt>
      </View>
      <Pressable
        onPress={withHaptic(() => router.push(to.personal))}
        accessibilityRole="button"
        accessibilityLabel={`${account.profile.name}, ${account.profile.detail}`}
        style={({ pressed }) => [styles.profile, card, pressed && styles.pressed]}
      >
        <Avatar size="l" photo={images[maya.photo]} />
        <View style={styles.flex}>
          <Txt variant="titleS" numberOfLines={1}>
            {account.profile.name}
          </Txt>
          <Txt variant="metaS" tone="secondary" numberOfLines={1}>
            {account.profile.detail}
          </Txt>
        </View>
        <Icon name="caret-right" size={16} color={colors.icon.tertiary} />
      </Pressable>
      <View style={styles.perks}>
        {account.perks.map((p) => (
          <Pressable
            key={p.key}
            onPress={withHaptic(() => router.push(p.to!))}
            accessibilityRole="button"
            accessibilityLabel={`${p.label}, ${p.value}`}
            style={({ pressed }) => [styles.perk, card, pressed && styles.pressed]}
          >
            <View style={styles.perkLabel}>
              <Icon name={p.icon} size={16} color={colors.icon.primary} />
              <Txt variant="metaS" tone="secondary" numberOfLines={1}>
                {p.label}
              </Txt>
            </View>
            <Txt variant="titleXS" numberOfLines={1}>
              {p.value}
            </Txt>
          </Pressable>
        ))}
      </View>
      <RowsCard>
        {account.rides.map((row) => (
          <ListRow key={row.key} icon={row.icon} label={row.label} onPress={() => router.push(row.to!)} />
        ))}
      </RowsCard>
      <RowsCard>
        {account.app.map((row) => (
          <ListRow key={row.key} icon={row.icon} label={row.label} onPress={() => router.push(row.to!)} />
        ))}
      </RowsCard>
      <RowsCard>
        <ListRow icon={account.more.extras.icon} label={account.more.extras.label} onPress={() => router.push(to.extras)} />
        <ListRow icon={account.more.signOut.icon} label={account.more.signOut.label} onPress={signOut} danger chevron={false} />
      </RowsCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  pressed: { opacity: 0.8 },
  header: { paddingVertical: 8, marginBottom: 8 },
  profile: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10, paddingLeft: 10, paddingRight: 16, borderRadius: 24, borderWidth: 0.5 },
  perks: { flexDirection: 'row', gap: 10 },
  perk: { flex: 1, gap: 4, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 20, borderWidth: 0.5 },
  perkLabel: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
