import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, FocusStatusBar, Icon, IconButton, ListRow, LogoGlyph, Radio, Txt, type IconName } from '@/components';
import { appleSheet, signIn } from '@/data/auth';
import { withHaptic } from '@/motion/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { FIGMA_STATUS_BAR } from './launch';

/**
 * Auth's pieces (Figma page 2:8, Fri Nov 20, 4:20–4:24 PM), and the few that Onboarding shares: the title block, the small labels over
 * cards, the tertiary notes, Sign in itself (so the Apple sheet can rise over it) and the Sign in with Apple sheet.
 */

/** A screen's Display/M title over its Body/M line (`text/secondary`), 8 apart (Figma `Title` + `Body`). */
export function IntroTitle({ title, body, align, style }: { title: string; body?: string; align?: 'center'; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.intro, align === 'center' && styles.centered, style]}>
      <Txt variant="displayM" align={align} accessibilityRole="header">
        {title}
      </Txt>
      {body ? (
        <Txt variant="bodyM" tone="secondary" align={align}>
          {body}
        </Txt>
      ) : null}
    </View>
  );
}

/** The small label over a card ("Last ride", "Trusted contact"): Meta/S `text/secondary`, 6pt above it. */
export function CardLabel({ children }: { children: string }) {
  return (
    <Txt variant="metaS" tone="secondary" style={styles.label}>
      {children}
    </Txt>
  );
}

/** A quiet line under a card ("Beckon will never call or text…"): a 16pt `icon/tertiary` glyph and Meta/S `text/tertiary`, 8 apart. */
export function NoteLine({ icon, children, gap = 8 }: { icon: IconName; children: string; gap?: number }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.note, { gap }]}>
      <Icon name={icon} size={16} color={colors.icon.tertiary} />
      <Txt variant="metaS" tone="tertiary" style={styles.flex}>
        {children}
      </Txt>
    </View>
  );
}

/**
 * A surface card for rows (r24 by default, 16pt sides, the 0.5pt hairline): `pad` is Figma's space over the first and under the last row.
 * React Native counts the hairline in the layout and Figma doesn't, so the sides give it back: the rows get Figma's width (Onboarding
 * 08's "Wheelchair-accessible rides" fits on one line, as in Figma).
 */
export function RowsBox({ children, pad = 0, radius = 24, style }: { children: ReactNode; pad?: number; radius?: number; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return <View style={[styles.box, { paddingVertical: pad, borderRadius: radius, backgroundColor: colors.bg.surface, borderColor: colors.border.default }, style]}>{children}</View>;
}

/** A 0.5pt `border/default` line between rows in a `RowsBox`, from `inset` (where the text starts) to the card's right padding. */
export function RowDivider({ inset }: { inset: number }) {
  const { colors } = useTheme();
  return <View style={[styles.divider, { marginLeft: inset, backgroundColor: colors.border.default }]} />;
}

/** Sign in's moves under the Apple sheet (Figma 04): the logo rises 94pt and the title 98pt, the body fades. */
const RISE = { logo: 94, title: 98 } as const;

type SignInProps = {
  onApple?: () => void;
  onPhone?: () => void;
  /** 0 → 1 as the Sign in with Apple sheet rises over the screen (Auth · 04): the logo and title move up into view, the body fades. */
  progress?: SharedValue<number>;
};

/**
 * Auth · 01 Sign in (Figma Light 10014:13922, Dark 12021:2802, 4:20 PM): the 80pt Logo Glyph at y 204, "Sign in to Beckon" (Display/M) 28pt
 * under it, the Body/M line 8pt lower (40pt sides), and at the foot "Continue with Apple" (Inverse, the Apple logo) over "Continue with
 * phone" (Secondary, lifted), 12 apart, and the terms (Body/S `text/tertiary`) 14 below, 16pt above the home indicator. No Primary.
 */
export function SignInView({ onApple, onPhone, progress }: SignInProps) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const still = useSharedValue(0);
  const p = progress ?? still;
  const top = insets.top - FIGMA_STATUS_BAR;
  const logo = useAnimatedStyle(() => ({ transform: [{ translateY: -RISE.logo * p.value }] }));
  const title = useAnimatedStyle(() => ({ transform: [{ translateY: -RISE.title * p.value }] }));
  const body = useAnimatedStyle(() => ({ opacity: 1 - p.value, transform: [{ translateY: -RISE.title * p.value }] }));
  return (
    <View style={[styles.fill, { backgroundColor: colors.bg.canvas }]}>
      <FocusStatusBar style={isDark ? 'light' : 'dark'} />
      <Animated.View style={[styles.logo, { top: top + 204 }, logo]}>
        <LogoGlyph size={80} />
      </Animated.View>
      <Animated.View style={[styles.signTitle, { top: top + 312 }, title]}>
        <Txt variant="displayM" align="center" accessibilityRole="header">
          {signIn.title}
        </Txt>
      </Animated.View>
      <Animated.View style={[styles.signBody, { top: top + 354 }, body]}>
        <Txt variant="bodyM" tone="secondary" align="center">
          {signIn.body}
        </Txt>
      </Animated.View>
      <View style={[styles.signActions, { bottom: insets.bottom + 16 }]}>
        <Button label={signIn.apple} variant="inverse" leadingIcon="apple-logo" block onPress={onApple} />
        <Button label={signIn.phone} variant="secondary" leadingIcon="phone" block onPress={onPhone} style={styles.second} />
        <Txt variant="bodyS" tone="tertiary" align="center" style={styles.terms}>
          {signIn.terms}
        </Txt>
      </View>
    </View>
  );
}

/** Figma: the sheet runs from y 300 to the bottom of the 874pt frame. */
export const APPLE_SHEET_HEIGHT = 574;

/** One email choice in the Apple sheet: the Radio, the label (Body/M) and its detail (Meta/S `text/secondary`), 50pt. */
function EmailChoice({ label, detail, selected, onPress }: { label: string; detail: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={withHaptic(onPress, 'tick')} accessibilityRole="radio" aria-checked={selected} style={({ pressed }) => [styles.choice, pressed && styles.pressed]}>
      <Radio selected={selected} />
      <Txt variant="bodyM" style={styles.flex} numberOfLines={1}>
        {label}
      </Txt>
      <Txt variant="metaS" tone="secondary" numberOfLines={1}>
        {detail}
      </Txt>
    </Pressable>
  );
}

type AppleSheetProps = {
  /** Share My Email (`true`) or Hide My Email. */
  share: boolean;
  onShare: (share: boolean) => void;
  onClose: () => void;
  onContinue: () => void;
  /** 0 → 1 as the sheet rises from below the screen. */
  progress: SharedValue<number>;
};

/**
 * Auth · 04 Apple sign-in's sheet (Figma `Sheet · Sign in with Apple`): the system sheet on `bg/canvas` with 32pt top corners and no
 * grabber; in Dark it takes the kit's Bottom Sheet fill and edge (`bg/surface`, the 0.5pt `border/default` hairline), so its top shows
 * on the dimmed black screen. The Apple logo and "Sign in with Apple" (Title/XS) with a plain close button, the 56pt Logo Glyph, "Use your Apple Account to
 * sign in to Beckon.", the account card (Maya Okafor; Share My Email / Hide My Email) and Continue (Inverse) at y 726.
 */
export function AppleSheet({ share, onShare, onClose, onContinue, progress }: AppleSheetProps) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const height = APPLE_SHEET_HEIGHT - 34 + insets.bottom;
  const rise = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - progress.value) * height }] }));
  return (
    <Animated.View style={[styles.sheet, { height, backgroundColor: isDark ? colors.bg.surface : colors.bg.canvas }, isDark && [styles.sheetEdge, { borderColor: colors.border.default }], rise]}>
      <View style={styles.sheetHead}>
        <Icon name="apple-logo" size={20} />
        <Txt variant="titleXS" style={styles.flex}>
          {appleSheet.title}
        </Txt>
        <IconButton icon="x" variant="plain" size="small" accessibilityLabel="Close" onPress={onClose} />
      </View>
      <View style={styles.sheetMark}>
        <LogoGlyph size={56} />
      </View>
      <Txt variant="bodyM" tone="secondary" align="center" style={styles.sheetBody}>
        {appleSheet.body}
      </Txt>
      <RowsBox style={styles.sheetCard}>
        <ListRow icon="user" label={appleSheet.name} />
        <EmailChoice label={appleSheet.share.label} detail={appleSheet.share.detail} selected={share} onPress={() => onShare(true)} />
        <RowDivider inset={34} />
        <EmailChoice label={appleSheet.hide.label} detail={appleSheet.hide.detail} selected={!share} onPress={() => onShare(false)} />
      </RowsBox>
      <Button label={appleSheet.continue} variant="inverse" block onPress={onContinue} style={styles.sheetContinue} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  flex: { flex: 1 },
  intro: { gap: 8 },
  centered: { alignItems: 'center' },
  label: { marginBottom: 6 },
  note: { flexDirection: 'row', alignItems: 'center' },
  box: { borderWidth: 0.5, paddingHorizontal: 16 - 0.5 },
  divider: { height: 0.5 },
  logo: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  signTitle: { position: 'absolute', left: 20, right: 20 },
  signBody: { position: 'absolute', left: 40, right: 40 },
  signActions: { position: 'absolute', left: 20, right: 20 },
  second: { marginTop: 12 },
  terms: { marginTop: 14, paddingHorizontal: 20 },
  choice: { height: 50, flexDirection: 'row', alignItems: 'center', gap: 12 },
  pressed: { opacity: 0.6 },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 32, borderTopRightRadius: 32, paddingHorizontal: 20 },
  // As BottomSheet: the hairline runs round the top and sides (the bottom edge is off screen).
  sheetEdge: { borderWidth: 0.5, borderBottomWidth: 0 },
  sheetHead: { marginTop: 16, height: 36, flexDirection: 'row', alignItems: 'center', gap: 6 },
  sheetMark: { marginTop: 16, alignItems: 'center' },
  sheetBody: { marginTop: 16, paddingHorizontal: 20 },
  sheetCard: { marginTop: 24 },
  sheetContinue: { marginTop: 62 },
});
