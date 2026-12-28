import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Avatar,
  Button,
  Icon,
  ListRow,
  MapAttribution,
  MapMarker,
  MapPin,
  OnboardingHeader,
  osm,
  OsmMap,
  Screen,
  Txt,
} from '@/components';
import { images } from '@/data/images';
import { businessStep, liveStep, locationStep, ONBOARDING_STEPS, safetyStep } from '@/data/onboarding';
import { withHaptic } from '@/motion/haptics';
import { useOnboarding } from '@/store/useOnboarding';
import { useTheme } from '@/theme/ThemeProvider';
import { IntroTitle } from './auth';
import { LiveActivity } from './widgets';

/**
 * Onboarding's pieces (Figma page 2:9, Sun Nov 8, 8:12–8:21 PM): the screen frame every step shares, the Location map card, the trusted
 * contact and ride PIN cards, the Lakeline Studio card and the Lock Screen preview (with the iOS Extras' Live Activity).
 */

/** Back out of a step; a step opened cold has the kit picker underneath. */
export function useStepBack() {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace('/'));
}

type FrameProps = {
  /** Figma `Onboarding Header` Step (1–14). */
  step: number;
  title: string;
  body: string;
  /** The main button (Primary) and where it, "Not now" and "Skip" go. */
  cta: string;
  next: Href;
  /** "Not now" (Ghost) under the main button: the main button then sits at y 726, otherwise at 776. */
  notNow?: string;
  /** The header's "Skip". */
  skip?: boolean;
  children: ReactNode;
};

/**
 * An onboarding step (Figma Onboarding 01–09): the Onboarding Header (back, the progress of Figma's 14 steps, an optional Skip), the
 * Display/M title over its Body/M line at y 122, the step's content 24pt below, and the main button (with "Not now" under it) above the
 * home indicator.
 */
export function OnboardingFrame({ step, title, body, cta, next, notNow, skip, children }: FrameProps) {
  const router = useRouter();
  const back = useStepBack();
  const go = () => router.push(next);
  return (
    <Screen
      header={<OnboardingHeader step={step} steps={ONBOARDING_STEPS} onBack={back} onSkip={skip ? go : undefined} />}
      topGap={16}
      gap={0}
      footerGap={6}
      // Figma draws no Scroll Edge here: a fade would wash the bottom of a card that ends near the buttons (09's Lock Screen).
      footerFade={false}
      footer={
        <>
          <Button label={cta} block onPress={go} />
          {notNow ? <Button label={notNow} variant="ghost" size="medium" style={styles.center} onPress={go} /> : null}
        </>
      }
    >
      <IntroTitle title={title} body={body} />
      <View style={styles.content}>{children}</View>
    </Screen>
  );
}

/** Where 01 Location's card looks onto Map · Capitol Hill · 520 (map points of its top-left corner). */
const LOCATION_WINDOW = { x: 40, y: 154 } as const;

/**
 * 01 Location's map card (362 × 300, r24, no hairline: a map): Map · Capitol Hill · 520 through a window, Maya's blue dot at her door
 * (the kit's one "You" spot on Capitol Hill, as Home 01) with "1123 E Pine St" over it, and the map credit at (12, 280).
 */
export function LocationMapCard() {
  const { colors } = useTheme();
  const you = osm.capitolHill.places.you;
  const [x, y] = you;
  return (
    <View style={[styles.mapCard, { backgroundColor: colors.map.land }]}>
      <View style={[styles.mapWindow, { left: -LOCATION_WINDOW.x, top: -LOCATION_WINDOW.y }]}>
        <OsmMap area="capitolHill520" attribution={false}>
          <MapMarker at={you}>
            <MapPin kind="you" />
          </MapMarker>
          <MapMarker at={[x + 0.5, y - 31]}>
            <MapPin kind="eta" label={locationStep.address} />
          </MapMarker>
        </OsmMap>
      </View>
      <View pointerEvents="none" style={styles.mapCredit}>
        <MapAttribution />
      </View>
    </View>
  );
}

/** A card with 16pt sides (r20, the hairline), for 06 Safety's two cards. */
function SmallCard({ children, padding }: { children: ReactNode; padding: { top: number; bottom: number } }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.smallCard, { paddingTop: padding.top, paddingBottom: padding.bottom, backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
      {children}
    </View>
  );
}

/** 06 Safety, the trusted contact: Jordan's 40pt photo, his name (Label/L) and "Brother · Can follow rides you share", and the blue check. */
export function TrustedContactCard({ onPress }: { onPress?: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable onPress={withHaptic(onPress)} disabled={!onPress} accessibilityRole="button" style={({ pressed }) => pressed && styles.pressed}>
      <SmallCard padding={{ top: 16, bottom: 16 }}>
        <View style={styles.contact}>
          <Avatar size="m" photo={images.avatarJordan} />
          <View style={styles.flex}>
            <Txt variant="labelL">{safetyStep.contact.name}</Txt>
            <Txt variant="metaS" tone="secondary" numberOfLines={1}>
              {safetyStep.contact.detail}
            </Txt>
          </View>
          <Icon name="check-circle-fill" size={24} color={colors.icon.brand} />
        </View>
      </SmallCard>
    </Pressable>
  );
}

/** 06 Safety, the ride PIN: "Ask for a ride PIN" (switch) with its caption under the label. */
export function RidePinCard() {
  const ridePin = useOnboarding((s) => s.ridePin);
  const setRidePin = useOnboarding((s) => s.setRidePin);
  return (
    <SmallCard padding={{ top: 0, bottom: 16 }}>
      <ListRow icon="lock-simple" label={safetyStep.pinRow} on={ridePin} onToggle={setRidePin} />
      <Txt variant="metaS" tone="tertiary" style={styles.pinCaption}>
        {safetyStep.pinCaption}
      </Txt>
    </SmallCard>
  );
}

/**
 * 07 Business profile's card (362 × 336, r24, the hairline): the Lakeline Studio photo (160pt, a 96pt scrim to black 60% under the
 * name), "Lakeline Studio" (Title/M) and "Business profile" in white, then Office, Billing and Receipts with their values.
 */
export function BusinessCard() {
  const { colors } = useTheme();
  return (
    <View style={[styles.business, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
      <View style={styles.businessPhoto}>
        <Image source={images.photoLakelineStudio} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityIgnoresInvertColors />
        <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.6)']} style={styles.businessScrim} />
        <View style={styles.businessName}>
          <Txt variant="titleM" color="#FFFFFF">
            {businessStep.name}
          </Txt>
          <Txt variant="metaS" color="rgba(255,255,255,0.9)">
            {businessStep.detail}
          </Txt>
        </View>
      </View>
      <View style={styles.businessRows}>
        {businessStep.rows.map((r, i) => (
          <ListRow key={r.label} icon={r.icon} label={r.label} value={r.value} chevron={false} divider={i < businessStep.rows.length - 1} />
        ))}
      </View>
    </View>
  );
}

/** Figma's `Live Activity` is 370 wide; the Lock Screen preview shows it at 91%. */
const ACTIVITY = { width: 370, scale: 0.9135 } as const;

/**
 * 09 Live Activities' Lock Screen preview (362 × 440, r32): the rainy-windshield wallpaper under a black 50% dim, the lock, "Friday,
 * November 20" (Label/L) and the 4:26 clock (Number/XL) in white, and the iOS Extras' `LiveActivity` (State Driver arriving: Elena 2 min
 * away, PIN 2814) at 91% near the bottom (x 12, y 265).
 */
export function LockScreenPreview() {
  return (
    <View style={styles.lock}>
      <Image source={images.photoRainyWindshield} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityIgnoresInvertColors />
      <View style={[StyleSheet.absoluteFill, styles.lockDim]} />
      <View style={styles.lockIcon}>
        <Icon name="lock-simple" size={18} color="#FFFFFF" />
      </View>
      <Txt variant="labelL" color="rgba(255,255,255,0.9)" align="center" style={styles.lockDate}>
        {liveStep.lockScreen.date}
      </Txt>
      <Txt variant="numberXL" color="#FFFFFF" align="center" style={styles.lockClock}>
        {liveStep.lockScreen.clock}
      </Txt>
      <View style={styles.activitySlot}>
        <View style={styles.activityScaled}>
          <LiveActivity state="arriving" />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignSelf: 'center' },
  content: { marginTop: 24 },
  pressed: { opacity: 0.7 },
  mapCard: { height: 300, borderRadius: 24, overflow: 'hidden' },
  mapWindow: { position: 'absolute', width: 402, height: 520 },
  mapCredit: { position: 'absolute', left: 12, top: 280 },
  smallCard: { borderRadius: 20, borderWidth: 0.5, paddingHorizontal: 16 },
  contact: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pinCaption: { marginTop: -6, marginLeft: 44 },
  business: { borderRadius: 24, borderWidth: 0.5, overflow: 'hidden' },
  businessPhoto: { height: 160 },
  businessScrim: { position: 'absolute', left: 0, right: 0, top: 64, height: 96 },
  businessName: { position: 'absolute', left: 16, top: 102 },
  businessRows: { paddingHorizontal: 16, paddingVertical: 4 },
  lock: { height: 440, borderRadius: 32, overflow: 'hidden' },
  // A scrim on the photo (black 50%), the same in Light and Dark.
  lockDim: { backgroundColor: 'rgba(0,0,0,0.5)' },
  lockIcon: { position: 'absolute', top: 22, left: 0, right: 0, alignItems: 'center' },
  lockDate: { position: 'absolute', top: 50, left: 0, right: 0 },
  lockClock: { position: 'absolute', top: 70, left: 0, right: 0 },
  activitySlot: { position: 'absolute', left: 12, top: 265, width: ACTIVITY.width * ACTIVITY.scale },
  activityScaled: { width: ACTIVITY.width, transformOrigin: 'top left', transform: [{ scale: ACTIVITY.scale }] },
});
