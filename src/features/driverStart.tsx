import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { Button, Icon, OnboardingHeader, Screen, Txt, type IconName } from '@/components';
import { setupSteps } from '@/data/driverStart';
import { withHaptic } from '@/motion/haptics';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Driver · Getting started's setup steps (03 Vehicle 18091:6913, 04 Documents 18091:6988, 05 Payouts 18091:7089): the Onboarding Header
 * (step of 14), Display/M title over Body/M, the step's cards and the Apple Blue button. Their rows: a leading glyph, Label/L (or Title/XS)
 * over Body/S, and a trailing status, value or link, on a `bg/surface` r24 card with full-width hairlines between rows.
 */

/**
 * The setup step's button: on to the next step during setup (`?setup=1`, from Sign in), else back where it came from (Account's Vehicle,
 * Documents and Payouts rows open these screens on their own).
 */
export function useSetupNext(next: Href, finish?: () => void) {
  const router = useRouter();
  const { setup } = useLocalSearchParams<{ setup?: string }>();
  return () => {
    if (setup) {
      if (finish) finish();
      else router.push(next);
    } else if (router.canGoBack()) router.back();
    else router.dismissTo(next);
  };
}

type SetupProps = {
  step: number;
  title: string;
  body: string;
  button: string;
  onNext: () => void;
  children: ReactNode;
};

/** A setup step: the header bar, the title block 16 below it, the cards 24 apart, and the button 12 above the home indicator. */
export function SetupScreen({ step, title, body, button, onNext, children }: SetupProps) {
  const router = useRouter();
  return (
    <Screen
      header={<OnboardingHeader step={step} steps={setupSteps.total} onBack={() => router.back()} />}
      footer={<Button label={button} block onPress={onNext} />}
      footerBottom={12}
      footerFade={false}
      topGap={16}
      gap={24}
    >
      <View style={styles.header}>
        <Txt variant="displayM">{title}</Txt>
        <Txt variant="bodyM" tone="secondary">
          {body}
        </Txt>
      </View>
      {children}
    </Screen>
  );
}

/** A section's cards (`bg/surface`, r24, 0.5pt hairline), rows clipped to the corners. */
export function SetupCard({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return <View style={[styles.card, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>{children}</View>;
}

type RowProps = {
  /** A 22pt glyph in `icon/primary` (`icon/brand` with `brand`), or any leading view (a Vehicle Glyph, Elena's photo). */
  icon?: IconName;
  brand?: boolean;
  leading?: ReactNode;
  title: string;
  /** Title/XS for the card's main row (the car, the payout account); Label/L otherwise. */
  big?: boolean;
  detail: string;
  /** Lets the detail wrap (Documents' insurance note). */
  lines?: number;
  trailing?: ReactNode;
  /** Vertical padding: 12 (Documents), 14 (ride types, payout rows) or 16 (the main rows). */
  pad?: number;
  divider?: boolean;
};

/** One row: the glyph, the text (2 apart), the trailing piece, 12 apart; 16pt sides. */
export function SetupRow({ icon, brand, leading, title, big, detail, lines = 1, trailing, pad = 14, divider }: RowProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.row, { paddingVertical: pad }, divider && { borderBottomWidth: 0.5, borderBottomColor: colors.border.default }]}>
      {leading ?? (icon ? <Icon name={icon} size={22} color={brand ? colors.icon.brand : colors.icon.primary} /> : null)}
      <View style={styles.text}>
        <Txt variant={big ? 'titleXS' : 'labelL'} numberOfLines={1}>
          {title}
        </Txt>
        <Txt variant="bodyS" tone="secondary" numberOfLines={lines}>
          {detail}
        </Txt>
      </View>
      {trailing}
    </View>
  );
}

/** "Approved": a 16pt `check-circle` Fill in `icon/brand` and Meta/S, 4 apart. */
export function Approved({ label }: { label: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.status}>
      <Icon name="check-circle-fill" size={16} color={colors.icon.brand} />
      <Txt variant="metaS" tone="secondary">
        {label}
      </Txt>
    </View>
  );
}

/** A Label/M link in `text/brand` ("Edit", "Change"); its screen isn't designed, so it only answers the tap. */
export function RowLink({ label, onPress }: { label: string; onPress?: () => void }) {
  return (
    <Pressable onPress={withHaptic(onPress ?? (() => {}))} hitSlop={12} accessibilityRole="button" style={({ pressed }) => pressed && styles.pressed}>
      <Txt variant="labelM" tone="brand">
        {label}
      </Txt>
    </Pressable>
  );
}

/** A note under the cards: an 18pt glyph in `icon/secondary` and Body/S, 8 apart (the Driving sheets' note). */
export { IconNote as SetupNote } from './driving';

const styles = StyleSheet.create({
  pressed: { opacity: 0.6 },
  header: { gap: 8 },
  card: { borderRadius: 24, borderWidth: 0.5, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16 },
  text: { flex: 1, gap: 2 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
