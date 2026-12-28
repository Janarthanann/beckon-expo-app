import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Chip, Icon, Txt, type IconName } from '@/components';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Payment's pieces (Figma page 2:13, also the payment picker on 2:12): the r20 row cards, the section labels, the footnotes, the promo
 * rows and the icon tiles.
 */

/**
 * A card of rows (Figma's "Methods", "More", "Settings" frames): `bg/surface`, r20, the 0.5pt hairline, and Figma's padding: 4 / 16 / 4 / 8
 * round Payment Rows (their 40pt tiles), 4 / 16 / 4 / 12 round List Rows (their 32pt tiles line up with them), 4 / 16 / 4 / 16 round Trip
 * Rows.
 */
export function Group({ children, padding = [4, 16, 4, 12], style }: { children: ReactNode; padding?: [number, number, number, number]; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  const [paddingTop, paddingRight, paddingBottom, paddingLeft] = padding;
  return <View style={[styles.group, { paddingTop, paddingRight, paddingBottom, paddingLeft, backgroundColor: colors.bg.surface, borderColor: colors.border.default }, style]}>{children}</View>;
}

/** Figma's Payment Row cards: 4 / 16 / 4 / 8. */
export const METHOD_PADDING: [number, number, number, number] = [4, 16, 4, 8];
/** Figma's Trip Row cards: 4 / 16 / 4 / 16. */
export const TRIP_PADDING: [number, number, number, number] = [4, 16, 4, 16];

/** A section: its Label/M `text/secondary` label (and an optional trailing label) over its content, 8 apart. */
export function Section({ label, trailing, children }: { label: string; trailing?: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <Txt variant="labelM" tone="secondary" accessibilityRole="header">
          {label}
        </Txt>
        {trailing ? (
          <Txt variant="labelM" tone="secondary">
            {trailing}
          </Txt>
        ) : null}
      </View>
      {children}
    </View>
  );
}

/** Body/S `text/secondary` fine print under a screen's cards. */
export function Footnote({ children }: { children: string }) {
  return (
    <Txt variant="bodyS" tone="secondary">
      {children}
    </Txt>
  );
}

/** A flat icon tile (`bg/tile`, hairline): 40 (r12, 20pt glyph) in rows, 56 (r16, 28pt glyph) over a sheet's text. */
export function TileIcon({ icon, size = 40, color }: { icon: IconName; size?: 40 | 56; color?: string }) {
  const { colors } = useTheme();
  const big = size === 56;
  return (
    <View style={[styles.tile, { width: size, height: size, borderRadius: big ? 16 : 12, backgroundColor: colors.bg.tile, borderColor: colors.border.default }]}>
      <Icon name={icon} size={big ? 28 : 20} color={color ?? colors.icon.primary} />
    </View>
  );
}

type PromoRowProps = {
  code: string;
  detail: string;
  meta: string;
  /** The ride type it's for ("Comfort", a neutral Small chip). */
  chip?: string;
  /** Used or expired: the code and its glyph in `text/tertiary` / `icon/tertiary`. */
  expired?: boolean;
};

/**
 * 06's promo rows (82pt, 12 / 0 padding, 12 gaps): the ticket tile, the code (Label/L), what it gives (Meta/S `text/secondary`) and when
 * (Meta/S `text/tertiary`), and the ride-type chip.
 */
export function PromoRow({ code, detail, meta, chip, expired }: PromoRowProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.promo} accessible accessibilityLabel={`${code}. ${detail}. ${meta}`}>
      <TileIcon icon="ticket" color={expired ? colors.icon.tertiary : colors.icon.primary} />
      <View style={styles.promoText}>
        <Txt variant="labelL" tone={expired ? 'tertiary' : 'primary'}>
          {code}
        </Txt>
        <Txt variant="metaS" tone="secondary">
          {detail}
        </Txt>
        <Txt variant="metaS" tone="tertiary">
          {meta}
        </Txt>
      </View>
      {chip ? <Chip label={chip} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { borderRadius: 20, borderWidth: 0.5 },
  section: { gap: 8 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tile: { borderWidth: 0.5, alignItems: 'center', justifyContent: 'center' },
  promo: { minHeight: 82, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  promoText: { flex: 1, gap: 1 },
});
