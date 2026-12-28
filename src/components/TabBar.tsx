import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { haptics } from '@/motion/haptics';
import { useReduceMotion } from '@/motion/timing';
import { useTheme } from '@/theme/ThemeProvider';
import { Glass } from './Glass';
import { Icon, type IconName } from './Icon';
import { Txt } from './Txt';

/** The rider app's tabs (Figma `Tab Bar` 24:131, Active = Home | Activity | Wallet | Account). */
export type TabKey = 'home' | 'activity' | 'wallet' | 'account';
/** The driver app's tabs (Figma `Driver Tab Bar` 18067:805, Active = Drive | Earnings | Inbox | Account). */
export type DriverTabKey = 'drive' | 'earnings' | 'inbox' | 'account';

/** Each rider tab's address. */
export const TAB_ROUTES = { home: '/home', activity: '/activity', wallet: '/wallet', account: '/account' } as const;
/** Each driver tab's address. */
export const DRIVER_TAB_ROUTES = { drive: '/driver/drive', earnings: '/driver/earnings', inbox: '/driver/inbox', account: '/driver/account' } as const;

type TabDef<K extends string> = { key: K; label: string; icon: IconName; activeIcon: IconName };

export const TABS: TabDef<TabKey>[] = [
  { key: 'home', label: 'Home', icon: 'house', activeIcon: 'house-fill' },
  { key: 'activity', label: 'Activity', icon: 'receipt', activeIcon: 'receipt-fill' },
  { key: 'wallet', label: 'Wallet', icon: 'wallet', activeIcon: 'wallet-fill' },
  { key: 'account', label: 'Account', icon: 'user', activeIcon: 'user-fill' },
];

export const DRIVER_TABS: TabDef<DriverTabKey>[] = [
  { key: 'drive', label: 'Drive', icon: 'car', activeIcon: 'car-fill' },
  { key: 'earnings', label: 'Earnings', icon: 'chart-bar', activeIcon: 'chart-bar-fill' },
  { key: 'inbox', label: 'Inbox', icon: 'tray', activeIcon: 'tray-fill' },
  { key: 'account', label: 'Account', icon: 'user', activeIcon: 'user-fill' },
];

/** Figma places both bars at x 20, y 779 on the 874pt iPhone: 31pt above the bottom edge. */
export const TAB_BAR_BOTTOM = 31;
/** The Live Bar floats 12pt above the tab bar (Figma y 703). */
export const LIVE_BAR_BOTTOM = TAB_BAR_BOTTOM + 64 + 12;
/** Space a scrolling tab screen leaves under its content so nothing hides behind the bar. */
export const TAB_BAR_CLEARANCE = 120;
/** The same while the Live Bar shows (its 64 + 12 more). */
export const LIVE_BAR_CLEARANCE = TAB_BAR_CLEARANCE + 76;

/** An inactive tab's slot; the pill around the active one: 14 + icon 24 + 8 + label + 16 wide, 44 tall (10 above and below). */
const SLOT = 48;
const PILL_SIDES = 14 + 24 + 8 + 16;
/** The pill's spring between tabs: quick, a hint of overshoot. */
const SPRING = { damping: 20, stiffness: 260, mass: 0.9 } as const;

type Props =
  | { app?: 'rider'; active: TabKey; onSelect: (key: TabKey) => void }
  | { app: 'driver'; active: DriverTabKey; onSelect: (key: DriverTabKey) => void };

/**
 * Figma `Tab Bar` 24:131 (rider) and `Driver Tab Bar` 18067:805, the kit's house style: a floating 362 × 64 glass capsule (`bg/glass` at
 * 72% over a 24pt background blur, 0.5pt `border/strong` hairline, 0 8 24 black 10% shadow, r32), 20pt from the sides and 31pt above
 * the bottom edge (Figma y 779). Inside (10pt side padding, space-between) the active tab is an inverse pill (`bg/inverse`, r22) with its
 * Fill icon (24, `icon/on-inverse`) and its name (SemiBold 13, `text/on-inverse`), 8 apart; the others show only their icon (24,
 * `icon/tertiary`) in a 48pt slot, the name kept for VoiceOver. No blue anywhere in the bar, and no Bag button.
 * Changing tabs springs the pill from the old tab to the new one (at once with Reduce Motion) with a light haptic.
 */
export function TabBar(props: Props) {
  const { colors, effects } = useTheme();
  const tabs = (props.app === 'driver' ? DRIVER_TABS : TABS) as TabDef<string>[];
  const select = props.onSelect as (key: string) => void;
  return (
    <View pointerEvents="box-none" style={styles.wrap}>
      <View style={[styles.pillWrap, effects.shadowFloat]}>
        <Glass radius={32} opacity={0.72} hairline={colors.border.strong} style={styles.bar}>
          {tabs.map((tab) => (
            <Tab
              key={tab.key}
              tab={tab}
              on={tab.key === props.active}
              onPress={() => {
                if (tab.key !== props.active) haptics.tap();
                select(tab.key);
              }}
            />
          ))}
        </Glass>
      </View>
    </View>
  );
}

/** One tab: a slot that widens into the pill when active (its label measured, so each pill fits its name). */
function Tab({ tab, on, onPress }: { tab: TabDef<string>; on: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  const reduced = useReduceMotion();
  // Label widths at Label/M until measured: close enough that the first frame doesn't jump.
  const [label, setLabel] = useState(tab.label.length * 7.4);
  const shown = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    shown.value = reduced ? (on ? 1 : 0) : withSpring(on ? 1 : 0, SPRING);
  }, [on, reduced, shown]);
  const slot = useAnimatedStyle(() => ({
    width: SLOT + shown.value * (PILL_SIDES + label - SLOT),
    paddingLeft: 12 + 2 * shown.value,
  }));
  const pill = useAnimatedStyle(() => ({ opacity: Math.max(0, Math.min(1, shown.value)) }));
  const name = useAnimatedStyle(() => ({ opacity: Math.max(0, Math.min(1, shown.value * 1.4 - 0.4)) }));
  return (
    <Pressable onPress={onPress} accessibilityRole="tab" aria-selected={on} accessibilityLabel={tab.label} style={styles.press}>
      <Animated.View style={[styles.slot, slot]}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.pill, { backgroundColor: colors.bg.inverse }, pill]} />
        {/* In a View, so on the web it stacks above the (absolute) pill as it does on iOS. */}
        <View>
          <Icon name={on ? tab.activeIcon : tab.icon} size={24} color={on ? colors.icon.onInverse : colors.icon.tertiary} />
        </View>
        <Animated.View style={[styles.label, name]} onLayout={(e) => setLabel(Math.ceil(e.nativeEvent.layout.width))}>
          <Txt variant="labelM" tone="onInverse" numberOfLines={1}>
            {tab.label}
          </Txt>
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

/**
 * The tab bar on a screen pushed over the tabs that keeps it in Figma. These live in the root stack (rider) or the driver stack, so a
 * tab first closes them, then switches.
 */
export function PushedTabBar(props: { app?: 'rider'; active?: TabKey } | { app: 'driver'; active?: DriverTabKey }) {
  const router = useRouter();
  if (props.app === 'driver') {
    return <TabBar app="driver" active={props.active ?? 'drive'} onSelect={(key) => router.dismissTo(DRIVER_TAB_ROUTES[key])} />;
  }
  return <TabBar active={props.active ?? 'home'} onSelect={(key) => router.dismissTo(TAB_ROUTES[key])} />;
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 20, right: 20, bottom: TAB_BAR_BOTTOM, flexDirection: 'row' },
  pillWrap: { flex: 1, borderRadius: 32 },
  bar: {
    height: 64,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  press: { height: 44, justifyContent: 'center' },
  slot: { height: 44, borderRadius: 22, overflow: 'hidden', flexDirection: 'row', alignItems: 'center' },
  pill: { borderRadius: 22 },
  // The name sits 8 after the icon at its own width; the slot clips it while it's narrow.
  label: { position: 'absolute', left: 14 + 24 + 8, flexDirection: 'row' },
});
