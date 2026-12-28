import { useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Txt } from '@/components';
import { images } from '@/data/images';
import { launchHref, welcomeActions, welcomePages, type WelcomePageKey } from '@/data/launch';
import { AskHero, FIGMA_STATUS_BAR, PagerDots, PhotoHeader, PhotoStatusBar, RidesHero } from '@/features/launch';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Launch · 02 Welcome · 03 Rides in minutes · 04 Ask Beckon (`/launch/welcome`, `?page=1|2|3`; Figma Light 10014:12478 / 12509 / 12548,
 * Dark 12021:2283 / 2298 / 2319, 4:19 PM): one pager, swiped or turned by its dots. Each page has its hero (the dusk skyline under the
 * status bar; the map card and Ride Type Tiles; the Ask Beckon exchange and two prompts), the dots at y 532, the Display/L title at 556
 * and its Body/L line 12pt below. "Get started" (Primary) sets up a new rider (Onboarding); "I have an account" (Ghost) signs in.
 */
export default function Welcome() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { page } = useLocalSearchParams<{ page?: string }>();
  const initial = Math.min(Math.max((Number(page) || 1) - 1, 0), welcomePages.length - 1);
  const [active, setActive] = useState(initial);
  const scroller = useRef<ScrollViewInstance>(null);
  const placed = useRef(false);
  // Figma's y positions are measured on its 54pt status bar: shift them by the device's own.
  const top = insets.top - FIGMA_STATUS_BAR;

  const turnTo = (index: number) => {
    scroller.current?.scrollTo({ x: index * width, animated: true });
    setActive(index);
  };

  const hero = (key: WelcomePageKey) => {
    switch (key) {
      case 'welcome':
        return <PhotoHeader source={images.photoSeattleDowntownDusk} height={top + 500} />;
      case 'rides':
        return (
          <View style={[styles.hero, { top: top + 118 }]}>
            <RidesHero />
          </View>
        );
      case 'ask':
        return (
          <View style={[styles.hero, { top: top + 116 }]}>
            <AskHero />
          </View>
        );
    }
  };

  return (
    <View style={[styles.fill, { backgroundColor: colors.bg.canvas }]}>
      {/* White over the photo; the theme's own on the other pages. */}
      <PhotoStatusBar style={active === 0 || isDark ? 'light' : 'dark'} />
      <ScrollView
        ref={scroller}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        contentOffset={{ x: initial * width, y: 0 }}
        onLayout={() => {
          // iOS opens at `contentOffset`; elsewhere turn to the linked page once laid out.
          if (placed.current) return;
          placed.current = true;
          if (Platform.OS !== 'ios' && initial > 0) scroller.current?.scrollTo({ x: initial * width, animated: false });
        }}
        onScroll={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / width);
          if (index !== active && index >= 0 && index < welcomePages.length) setActive(index);
        }}
        style={styles.fill}
      >
        {welcomePages.map((p) => (
          <View key={p.key} style={{ width }} accessibilityLabel={p.name}>
            {hero(p.key)}
            <View style={[styles.text, { top: top + 556 }]}>
              <Txt variant="displayL" accessibilityRole="header">
                {p.title}
              </Txt>
              <Txt variant="bodyL" tone="secondary">
                {p.body}
              </Txt>
            </View>
          </View>
        ))}
      </ScrollView>
      <View style={[styles.dots, { top: top + 532 }]}>
        <PagerDots count={welcomePages.length} active={active} onSelect={turnTo} />
      </View>
      <View style={[styles.actions, { bottom: insets.bottom + 8 }]}>
        <Button label={welcomeActions.start} block onPress={() => router.push(launchHref.getStarted)} />
        <Button label={welcomeActions.account} variant="ghost" size="medium" style={styles.center} onPress={() => router.push(launchHref.signIn)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  hero: { position: 'absolute', left: 20, right: 20 },
  text: { position: 'absolute', left: 20, right: 20, gap: 12 },
  dots: { position: 'absolute', left: 20 },
  actions: { position: 'absolute', left: 20, right: 20, gap: 6 },
  center: { alignSelf: 'center' },
});
