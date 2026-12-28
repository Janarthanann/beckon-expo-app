import { useEffect, useState, type ReactNode } from 'react';
import { Dimensions, Keyboard, Platform, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/theme/ThemeProvider';
import { FocusStatusBar } from './FocusStatusBar';
import { ScrollEdge } from './ScrollEdge';

type Props = {
  children: ReactNode;
  /** Fixed bar under the status bar (a `NavBar` or `OnboardingHeader`). */
  header?: ReactNode;
  /** Fixed actions above the home indicator ("Continue", "Confirm Standard"). */
  footer?: ReactNode;
  /** Gap between footer items: 8 between two buttons, 4 under a button with a link or fine print. */
  footerGap?: number;
  /** Space between the footer and the home indicator: 8, 16 on some screens, 0 under a text link. */
  footerBottom?: number;
  /** Figma `Bottom bar`: a 0.5pt `border/default` hairline over the footer, 16pt above its first item. */
  footerBar?: boolean;
  /** Fade the content into the footer (Figma `Scroll Edge`, Above button). Off: a solid 24pt `Footer` band, no fade. */
  footerFade?: boolean;
  /** Draw no band at all: the actions sit straight on the screen (content that never runs under them). */
  footerGround?: boolean;
  /** Where the band starts above the first footer item: 24 (Figma `Footer`), less over a summary card. */
  footerBand?: number;
  /**
   * Forms: while the keyboard is up, the footer rides on top of it (its home-indicator inset folds away under the keyboard, so the
   * actions sit `footerBottom` above the keys) and the column gets the keyboard's height as extra scroll room. Follows the keyboard's
   * own animation (iOS `keyboardWillChangeFrame`; Android show / hide). No effect on the web.
   */
  avoidKeyboard?: boolean;
  scroll?: boolean;
  /** Pause scrolling (while a row is dragged). */
  scrollEnabled?: boolean;
  /** Space between the status bar (or header) and the content. */
  topGap?: number;
  /** Space below the content. Tab screens pass `TAB_BAR_CLEARANCE`. */
  bottomGap?: number;
  /** Add the home-indicator inset below the content (off for tab screens, the bar covers it). */
  bottomInset?: boolean;
  gutter?: number;
  /** Auto-layout gap between sections. */
  gap?: number;
  /** Screen background; defaults to `bg/canvas`. */
  background?: string;
  /** Figma `Scroll Edge` (Home indicator): fade the content out over the last 44pt above the home indicator. */
  bottomEdge?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  /** Drawn behind the column's content and scrolling with it, from the very top of the screen (a photo or glow behind a hero). */
  backdrop?: ReactNode;
};

/**
 * Screen shell: canvas background, safe areas, status-bar color for the active Color mode,
 * optional fixed header and footer around a scrolling column. Without a header the column scrolls to the screen's top, so the ground
 * stays behind the status bar (`ScrollEdge type="statusBar"`), as the tab bar's Scroll Edge does at the bottom.
 */
export function Screen({
  children,
  header,
  footer,
  footerGap = 8,
  footerBottom = 8,
  footerBar = false,
  footerFade = true,
  footerGround = true,
  footerBand = 24,
  avoidKeyboard = false,
  scroll = true,
  scrollEnabled = true,
  topGap = 24,
  bottomGap = 24,
  bottomInset = true,
  gutter = 20,
  gap = 24,
  background,
  bottomEdge = false,
  contentStyle,
  backdrop,
}: Props) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  // The footer floats over the end of the column (Figma `Scroll Edge`, Above button), so the column reserves its height.
  const [footerHeight, setFooterHeight] = useState(0);
  const ground = background ?? colors.bg.canvas;
  const column: StyleProp<ViewStyle> = [
    {
      paddingTop: (header ? 0 : insets.top) + topGap,
      paddingHorizontal: gutter,
      paddingBottom: (bottomInset && !footer ? insets.bottom : 0) + bottomGap + (footer ? footerHeight : 0),
      gap,
    },
    contentStyle,
  ];

  const shell = { flex: 1, backgroundColor: ground };
  const clear = `${ground}00`.length === 9 ? `${ground}00` : 'transparent';
  const lift = useKeyboardLift(avoidKeyboard, insets.bottom);
  const footerLift = useAnimatedStyle(() => ({ transform: [{ translateY: -lift.value }] }));
  const room = useAnimatedStyle(() => ({ height: lift.value }));
  const body = (
    <>
      <FocusStatusBar style={isDark ? 'light' : 'dark'} hidden={false} />
      {header ? <View style={{ paddingTop: insets.top }}>{header}</View> : null}
      {scroll ? (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={column}
          scrollEnabled={scrollEnabled}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={avoidKeyboard ? 'interactive' : 'none'}
        >
          {backdrop}
          {children}
          {avoidKeyboard ? <Animated.View style={room} /> : null}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, column]}>
          {backdrop}
          {children}
        </View>
      )}
      {/* With no header, the column scrolls up to the screen's top: the ground stays behind the status bar (not under a backdrop photo). */}
      {!header && scroll && !backdrop ? <ScrollEdge type="statusBar" color={ground} /> : null}
      {bottomEdge && !footer ? (
        <LinearGradient
          pointerEvents="none"
          colors={[clear, ground, ground]}
          locations={[0, 44 / (insets.bottom + 38), 1]}
          style={[styles.edge, { height: insets.bottom + 38 }]}
        />
      ) : null}
      {footer ? (
        <ScreenFooter
          gap={footerGap}
          bottom={footerBottom}
          bar={footerBar}
          fade={footerFade}
          ground={footerGround}
          band={footerBand}
          gutter={gutter}
          background={ground}
          onHeight={setFooterHeight}
          lift={avoidKeyboard ? footerLift : undefined}
        >
          {footer}
        </ScreenFooter>
      ) : null}
    </>
  );

  return <View style={shell}>{body}</View>;
}

/**
 * How far the keyboard rises above the home-indicator inset (0 while it's down), animated with the keyboard. iOS reports every
 * frame change before it happens (`keyboardWillChangeFrame`, with its duration), Android after; the web has no keyboard events.
 */
export function useKeyboardLift(enabled: boolean, inset: number): SharedValue<number> {
  const lift = useSharedValue(0);
  useEffect(() => {
    if (!enabled || Platform.OS === 'web') return;
    // The iOS keyboard curve, close enough for a footer riding on it.
    const move = (to: number, duration?: number) => {
      lift.value = withTiming(Math.max(0, to), { duration: duration || 250, easing: Easing.bezier(0.17, 0.59, 0.4, 0.77) });
    };
    const subs =
      Platform.OS === 'ios'
        ? [Keyboard.addListener('keyboardWillChangeFrame', (e) => move(Dimensions.get('window').height - e.endCoordinates.screenY - inset, e.duration))]
        : [
            Keyboard.addListener('keyboardDidShow', (e) => move(e.endCoordinates.height - inset, 120)),
            Keyboard.addListener('keyboardDidHide', () => move(0, 120)),
          ];
    return () => subs.forEach((s) => s.remove());
  }, [enabled, inset, lift]);
  return lift;
}

type FooterProps = {
  children: ReactNode;
  gap?: number;
  bottom?: number;
  bar?: boolean;
  fade?: boolean;
  /** Off: no band and no fade behind the actions. */
  ground?: boolean;
  /** The band's top, above the first item (24). */
  band?: number;
  gutter?: number;
  background?: string;
  onHeight?: (height: number) => void;
  /** An animated transform that lifts the footer above the keyboard (`Screen avoidKeyboard`, or `useKeyboardLift` in your own column). */
  lift?: ReturnType<typeof useAnimatedStyle>;
};

/**
 * Actions pinned above the home indicator, over the end of a scrolling column, on a band of the ground that starts
 * 24pt above them. By default a 40pt fade runs into the band (Figma `Scroll Edge`, Above button); `fade={false}` is
 * Figma's plain `Footer` band; `bar` is `Bottom bar`, with its hairline. Screens with their own column use it directly.
 */
export function ScreenFooter({ children, gap = 8, bottom = 8, bar = false, fade = true, ground: drawn = true, band = 24, gutter = 20, background, onHeight, lift }: FooterProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const ground = background ?? colors.bg.canvas;
  const hex = `${ground}00`.length === 9;
  return (
    <Animated.View
      onLayout={onHeight ? (e) => onHeight(e.nativeEvent.layout.height) : undefined}
      style={[
        styles.footer,
        { paddingHorizontal: gutter, paddingTop: 8, paddingBottom: insets.bottom + bottom, gap },
        bar && { paddingTop: 16, borderTopWidth: 0.5, borderTopColor: colors.border.default, backgroundColor: ground },
        lift,
      ]}
    >
      {/*
        The ground starts 24pt above the first action (Figma's `Footer` band, and the solid part of `Scroll Edge`), drawn
        16pt past this box so the layout keeps its 8pt top. With `fade`, the content fades out over the 40pt above it,
        55% at the middle, as in `Scroll Edge` (Above button).
      */}
      {drawn && fade && !bar ? (
        <LinearGradient
          pointerEvents="none"
          colors={hex ? [`${ground}00`, `${ground}8C`, ground] : ['transparent', ground, ground]}
          locations={hex ? [0, 0.5, 1] : [0, 0.999, 1]}
          style={[styles.fade, { top: 8 - band - 40 }]}
        />
      ) : null}
      {drawn && !bar ? <View pointerEvents="none" style={[styles.ground, { top: 8 - band, backgroundColor: ground }]} /> : null}
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  fade: { position: 'absolute', left: 0, right: 0, height: 40 },
  ground: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  edge: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});
