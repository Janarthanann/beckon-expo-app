import { StyleSheet, Text, View } from 'react-native';
import { ListRow, LogoGlyph, NavBar, Screen, Txt } from '@/components';
import { about } from '@/data/account';
import { Group, RowsCard } from '@/features/account';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Account · 12 About (Figma Light 12018:19609, Dark 12018:21976) at 2:20 PM: the 72pt Logo Glyph over the "beckon" wordmark (Manrope
 * ExtraBold 32, as the Logo's) and Version 1.0.0; Rate Beckon, Terms of service, Privacy policy and Licenses (not designed: they answer
 * the tap), the map data credit and "Made in Seattle".
 */
export default function About() {
  const { colors, fonts } = useTheme();
  return (
    <Screen header={<NavBar title={about.title} />} topGap={12} gap={20}>
      <View style={styles.brand} accessible accessibilityRole="header" accessibilityLabel={`Beckon, ${about.version}`}>
        <LogoGlyph size={72} />
        <Text style={[styles.wordmark, { fontFamily: fonts.extrabold, color: colors.text.primary }]}>{about.wordmark}</Text>
        <Txt variant="metaS" tone="secondary">
          {about.version}
        </Txt>
      </View>
      <RowsCard>
        {about.rows.map((row) => (
          <ListRow key={row.key} icon={row.icon} label={row.label} onPress={() => {}} />
        ))}
      </RowsCard>
      <Group note={about.mapNote}>
        <RowsCard>
          <ListRow icon={about.mapData.icon} label={about.mapData.label} value={about.mapData.value} chevron={false} />
        </RowsCard>
      </Group>
      <Txt variant="metaS" tone="tertiary" align="center">
        {about.madeIn}
      </Txt>
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Figma `Brand`: 12 / 4 padding, 10 apart, centred.
  brand: { alignItems: 'center', gap: 10, paddingTop: 12, paddingBottom: 4 },
  wordmark: { fontSize: 32, lineHeight: 44, letterSpacing: -0.96 },
});
