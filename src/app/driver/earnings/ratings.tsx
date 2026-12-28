import { StyleSheet, View } from 'react-native';
import { Avatar, Card, Chip, Icon, NavBar, RowCard, Screen, SectionHeader, Txt } from '@/components';
import { ratings } from '@/data/earnings';
import { images } from '@/data/images';
import { people } from '@/data/story';
import { StatRow } from '@/features/earnings';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Driver · Earnings & account 05 Ratings & feedback (Figma Light 18094:26288, Dark 18097:5142, 5:02 PM), from Account's "Ratings &
 * feedback": ★ 4.97 from the last 500 rated trips, acceptance 94% · cancellation 1% · 43 trips this week, the compliments with their
 * counts, and the latest feedback (Maya and Priya today, Walt on Thursday). "See all" has no designed screen: it answers the tap.
 */
export default function Ratings() {
  const { colors } = useTheme();
  return (
    <Screen header={<NavBar title="Ratings" />} topGap={16} gap={18}>
      <View style={styles.hero}>
        <View style={styles.rating}>
          <Icon name="star-fill" size={36} color={colors.icon.primary} />
          <Txt variant="numberL">{ratings.rating}</Txt>
        </View>
        <Txt variant="bodyM" tone="secondary">
          {ratings.from}
        </Txt>
      </View>
      <Card padding={16}>
        <StatRow stats={ratings.stats} />
      </Card>
      <View style={styles.section}>
        <SectionHeader title="Compliments" />
        <View style={styles.chips}>
          {ratings.compliments.map((c) => (
            <Chip key={c} label={c} size="large" />
          ))}
        </View>
      </View>
      <View style={styles.section}>
        <SectionHeader title="Recent feedback" action="See all" onAction={() => {}} />
        <RowCard>
          {ratings.feedback.map((f, i) => {
            const photo = people[f.person].photo;
            return (
              <View
                key={f.name}
                style={[styles.feedback, i < ratings.feedback.length - 1 && { borderBottomWidth: 0.5, borderBottomColor: colors.border.default }]}
                accessible
                accessibilityLabel={`${f.name}, 5 stars, ${f.when}: ${f.text}`}
              >
                <Avatar size="s" photo={photo ? images[photo] : undefined} initials={people[f.person].initials} />
                <View style={styles.feedbackText}>
                  <View style={styles.head}>
                    <Txt variant="labelM">{f.name}</Txt>
                    <View style={styles.stars}>
                      {[0, 1, 2, 3, 4].map((n) => (
                        <Icon key={n} name="star-fill" size={11} color={colors.icon.primary} />
                      ))}
                    </View>
                    <Txt variant="metaS" tone="tertiary">
                      {f.when}
                    </Txt>
                  </View>
                  <Txt variant="bodyS" tone="secondary">
                    {f.text}
                  </Txt>
                </View>
              </View>
            );
          })}
        </RowCard>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: 4 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  section: { gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  feedback: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 14, paddingHorizontal: 16 },
  feedbackText: { flex: 1, gap: 4 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stars: { flexDirection: 'row', gap: 1 },
});
