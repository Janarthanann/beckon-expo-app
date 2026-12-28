import { StyleSheet, View } from 'react-native';
import { AppIcon, NavBar, Radio, Screen, Txt } from '@/components';
import { appearance as copy } from '@/data/account';
import { Choice, Group, ThemePreview } from '@/features/account';
import { useAccount } from '@/store/useAccount';
import { useAppearance } from '@/store/useAppearance';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Account · 09 Appearance (Figma Light 12018:19529, Dark 12018:21919) at 2:17 PM: the theme Light · Dark · Automatic (each with its
 * preview drawn in that mode's tokens; the pick switches the whole app at once, `useAppearance`) and the app icon Blue · Paper · Night ·
 * Mono. The icon only shows as picked (and on iOS Extras' Home Screens): Expo Go can't change an app's icon (README).
 */
export default function Appearance() {
  const { colors } = useTheme();
  const theme = useAppearance((s) => s.appearance);
  const setTheme = useAppearance((s) => s.setAppearance);
  const icon = useAccount((s) => s.appIcon);
  const setIcon = useAccount((s) => s.setAppIcon);
  return (
    <Screen header={<NavBar title={copy.title} />} topGap={12} gap={20}>
      <Group label={copy.themeLabel}>
        <View style={styles.themes} accessibilityRole="radiogroup">
          {copy.themes.map((t) => {
            const on = theme === t.key;
            return (
              <Choice
                key={t.key}
                label={t.label}
                selected={on}
                onPress={() => setTheme(t.key)}
                style={[
                  styles.theme,
                  { backgroundColor: colors.bg.surface },
                  on ? [styles.themeOn, { borderColor: colors.border.brand }] : { borderColor: colors.border.default },
                ]}
              >
                <ThemePreview mode={t.key} />
                <Txt variant="labelM" tone={on ? 'primary' : 'secondary'}>
                  {t.label}
                </Txt>
                <Radio selected={on} />
              </Choice>
            );
          })}
        </View>
      </Group>
      <Group label={copy.iconLabel} note={copy.iconNote}>
        <View style={[styles.iconCard, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]} accessibilityRole="radiogroup">
          {copy.icons.map((i) => {
            const on = icon === i.key;
            return (
              <Choice key={i.key} label={`${i.label} app icon`} selected={on} onPress={() => setIcon(i.key)} style={styles.icon}>
                <AppIcon size={60} look={i.key} hairline />
                <Txt variant="labelM" tone={on ? 'primary' : 'secondary'}>
                  {i.label}
                </Txt>
                <Radio selected={on} />
              </Choice>
            );
          })}
        </View>
      </Group>
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Figma `Themes`: three cards 10 apart; the picked one's 2pt `border/brand` ring makes it 3pt wider and taller (113 / 113 / 116).
  themes: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  theme: { flexGrow: 1, flexBasis: 0, alignItems: 'center', gap: 8, paddingVertical: 12, paddingHorizontal: 8, borderRadius: 20, borderWidth: 0.5 },
  themeOn: { flexBasis: 3, borderWidth: 2 },
  // Figma `Card · App icon`: 16 / 14 padding, the four 60pt icons spread across.
  iconCard: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 16, paddingHorizontal: 14, borderRadius: 24, borderWidth: 0.5 },
  icon: { width: 60, alignItems: 'center', gap: 8 },
});
