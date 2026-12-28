import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Avatar, Card, Icon, IconTile, Txt, type IconName } from '@/components';
import type { EarningsRange } from '@/data/earnings';
import { images } from '@/data/images';
import { people, usd, type PersonId } from '@/data/story';
import { GrowBar, RollingNumber, useStagger, withHaptic } from '@/motion';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Driver · Earnings & account's pieces (Figma page 18054:26): the rows its cards stack (Today's trips, the trip's timeline, Cash out,
 * the queue's rules, Account), the hero amount, the By hour / By day chart, the three-figure stat row and the small group label. The
 * Inbox tab and the driver extras index reuse the rows.
 */

/** The bars' top: the tallest bar (the best hour or day) is 84pt; a day off is a 4pt stub. */
const BAR_MAX = 84;
const BAR_OFF = 4;

type RowProps = {
  title: string;
  /** Title/XS for Cash out's total ("You get"); Label/L otherwise. */
  titleVariant?: 'labelL' | 'titleXS';
  /** The second line (Body/S, `text/secondary`). */
  subtitle?: string;
  /** A 22pt glyph (`icon/primary`, or pass `iconColor`: the trip's `check-circle-fill` steps are `icon/brand`). */
  icon?: IconName;
  iconColor?: string;
  /** Or a 32pt lead: a rider's photo (`RowAvatar`) or a tile (`RowTile`). */
  leading?: ReactNode;
  /** Trailing text: Meta/M (a value or a time), Label/L (a trip's pay) or Title/XS (a total). */
  value?: string;
  valueVariant?: 'metaM' | 'labelL' | 'titleXS';
  valueTone?: 'primary' | 'secondary';
  chevron?: boolean;
  /** A trailing control instead (02's "Cash out" button). */
  trailing?: ReactNode;
  /** The 0.5pt `border/default` line under the row, edge to edge (off on the last row). */
  divider?: boolean;
  /** Vertical padding: 14 (default) or 12 (Today's 32pt avatar rows). */
  padY?: number;
  /** A row whose screen isn't designed still gets a handler: it answers the tap (a press state and a light haptic). */
  onPress?: () => void;
};

/**
 * Figma's "Row · …" frames on this page (in `RowCard`s): 16pt sides, 12 gaps, a 22pt glyph or a 32pt photo, the Label/L title over a
 * Body/S line, and a trailing value, time or control, with a chevron when it opens something. 50.5pt tall on one line, 68.5 on two
 * (64.5 with a photo), the hairline under each but the last.
 */
export function DriverRow({ title, titleVariant = 'labelL', subtitle, icon, iconColor, leading, value, valueVariant = 'metaM', valueTone = 'secondary', chevron, trailing, divider, padY = 14, onPress }: RowProps) {
  const { colors } = useTheme();
  const body = (
    <>
      {leading ?? (icon ? <Icon name={icon} size={22} color={iconColor ?? colors.icon.primary} /> : null)}
      <View style={styles.text}>
        <Txt variant={titleVariant} numberOfLines={1}>
          {title}
        </Txt>
        {subtitle ? (
          <Txt variant="bodyS" tone="secondary">
            {subtitle}
          </Txt>
        ) : null}
      </View>
      {value ? (
        <Txt variant={valueVariant} tone={valueTone} numberOfLines={1}>
          {value}
        </Txt>
      ) : null}
      {trailing}
      {chevron ? <Icon name="caret-right" size={16} color={colors.icon.tertiary} /> : null}
    </>
  );
  const style = [
    styles.row,
    { paddingVertical: padY },
    divider && { borderBottomWidth: 0.5, borderBottomColor: colors.border.default },
  ];
  if (!onPress) return <View style={style}>{body}</View>;
  return (
    <Pressable
      onPress={withHaptic(onPress)}
      accessibilityRole="button"
      accessibilityLabel={[title, subtitle, value].filter(Boolean).join(', ')}
      style={({ pressed }) => [style, pressed && styles.pressed]}
    >
      {body}
    </Pressable>
  );
}

/**
 * A rider's 32pt photo (`Avatar` S). Riders the story doesn't name (Elena's first five trips) get the plain avatar slot: a `bg/tile`
 * disc with the hairline and a `user` glyph in `icon/tertiary`.
 */
export function RowAvatar({ person }: { person?: PersonId }) {
  const { colors } = useTheme();
  const photo = person ? people[person].photo : undefined;
  if (photo) return <Avatar size="s" photo={images[photo]} />;
  return (
    <View style={[styles.anon, { backgroundColor: colors.bg.tile, borderColor: colors.border.default }]} accessibilityLabel="Rider">
      <Icon name="user" size={16} color={colors.icon.tertiary} />
    </View>
  );
}

/** A 32pt icon tile beside photo rows (the Inbox's notices, the extras index): List Row's tile, `bg/surface` + hairline, an 18pt glyph. */
export function RowTile({ icon }: { icon: IconName }) {
  const { colors } = useTheme();
  return <IconTile icon={icon} size={32} iconSize={18} color={colors.icon.primary} />;
}

/** The hero (01 / 02): the amount in Number/Hero, rolling from one range to the other, over the trips line (Body/M, 4 below). */
export function EarningsHero({ amount, detail }: { amount: number; detail: string }) {
  return (
    <View style={styles.hero}>
      <RollingNumber value={amount} format={usd} variant="numberHero" accessibilityLabel={usd(amount)} />
      <Txt variant="bodyM" tone="secondary">
        {detail}
      </Txt>
    </View>
  );
}

/**
 * The By hour / By day card (`bg/surface`, r24, hairline, 16pt padding): Label/L title and the best hour or day (Meta/S) over seven
 * 24pt bars (r6) on equal columns, 6 apart, each over its Caption label. Bars are `chart/neutral`, the current hour or today
 * `chart/brand` (its label `text/primary`), a day off a 4pt `chart/track` stub. They rise in, one after another.
 */
export function BarsCard({ chart }: { chart: EarningsRange['chart'] }) {
  const { colors } = useTheme();
  const stagger = useStagger(chart.bars.length, { each: 520, gap: 60 });
  const max = Math.max(...chart.bars.map((b) => b.amount));
  const summary = chart.bars.map((b) => `${b.label} ${b.off ? 'off' : usd(b.amount)}`).join(', ');
  return (
    <Card padding={16} gap={14}>
      <View style={styles.chartHead}>
        <Txt variant="labelL">{chart.title}</Txt>
        <Txt variant="metaS" tone="secondary">
          {chart.best}
        </Txt>
      </View>
      <View style={styles.bars} accessible accessibilityRole="image" accessibilityLabel={`${chart.title}: ${summary}`}>
        {chart.bars.map((b, i) => (
          <View key={b.label} style={styles.column}>
            <GrowBar
              stagger={stagger}
              index={i}
              size={b.off ? BAR_OFF : Math.round((b.amount / max) * BAR_MAX)}
              style={[styles.bar, { backgroundColor: b.off ? colors.chart.track : b.current ? colors.chart.brand : colors.chart.neutral }]}
            />
            <Txt variant="caption" tone={b.current ? 'primary' : 'tertiary'}>
              {b.label}
            </Txt>
          </View>
        ))}
      </View>
    </Card>
  );
}

/** Three figures side by side (05's card, 07's profile card): Title/S over Body/S `text/secondary`, on equal columns 12 apart. */
export function StatRow({ stats }: { stats: readonly { value: string; label: string }[] }) {
  return (
    <View style={styles.stats}>
      {stats.map((s) => (
        <View key={s.label} style={styles.stat}>
          <Txt variant="titleS">{s.value}</Txt>
          <Txt variant="bodyS" tone="secondary">
            {s.label}
          </Txt>
        </View>
      ))}
    </View>
  );
}

/** A labelled group (08 Settings' REQUESTS / NAVIGATION / APP): the Kicker in `text/secondary`, 8 above its card. */
export function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.group}>
      <Txt variant="kicker" tone="secondary">
        {title}
      </Txt>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16 },
  pressed: { opacity: 0.6 },
  text: { flex: 1, gap: 2 },
  anon: { width: 32, height: 32, borderRadius: 16, borderWidth: 0.5, alignItems: 'center', justifyContent: 'center' },
  hero: { gap: 4 },
  chartHead: { height: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  bars: { height: 102, flexDirection: 'row', gap: 6 },
  column: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 6 },
  bar: { width: 24, borderRadius: 6 },
  stats: { flexDirection: 'row', gap: 12 },
  stat: { flex: 1, gap: 2 },
  group: { gap: 8 },
});
