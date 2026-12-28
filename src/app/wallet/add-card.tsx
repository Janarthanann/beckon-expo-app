import { useEffect, useRef, useState } from 'react';
import { Dimensions, Keyboard, Platform, ScrollView, StyleSheet, View, type LayoutChangeEvent, type ScrollViewInstance } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Button, Icon, Input, NavBar, Screen, Txt, useKeyboardLift } from '@/components';
import { addCard } from '@/data/wallet';
import { haptics } from '@/motion/haptics';
import { useWallet } from '@/store/useWallet';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Figma's frame is scrolled past the card preview while the keyboard is up (its 176pt and the 14pt gap), so Name on card, Card number,
 * Expires / Security code and ZIP code all show above the button.
 */
const PAST_PREVIEW = 190;

/** Figma: ZIP code ends 20pt above "Your card details are encrypted." (no Scroll Edge here), so the footer's band starts 20pt above it. */
const FOOTER_BAND = 20;
/** The band reaches this far above the footer's box (its 8pt top padding sits inside the band). */
const BAND_OVER_FOOTER = FOOTER_BAND - 8;

/**
 * Payment · 03 Add card (Figma Light 12017:13452, Dark 12018:20123, 5:13 PM), a full-screen modal (Close): the card preview (`bg/inverse`,
 * "Travel card · •••• 6120 · Maya Okafor · 08/29"), Name on card, Card number, Expires and Security code (focused, as Figma), ZIP code
 * (98122), "Your card details are encrypted." and "Add card", which adds the Travel card •• 6120 to the wallet and closes. Figma draws the
 * number pad; here the real keyboard rises, the button rides on it and the form scrolls past the preview, as Figma's frame. iOS's number
 * pad is about 26pt taller than Figma's drawing, so the form scrolls a little further when it needs to: ZIP code always ends above the
 * footer's band, and the field being typed in never scrolls out of sight.
 */
export default function AddCard() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState<string>(addCard.name.value);
  const [number, setNumber] = useState<string>(addCard.number.value);
  const [expires, setExpires] = useState<string>(addCard.expires.value);
  const [code, setCode] = useState<string>(addCard.code.value);
  const [zip, setZip] = useState('');
  const scroller = useRef<ScrollViewInstance>(null);
  // Room under the form for the keyboard (the footer rides on it), so the fields can scroll up above the button.
  const lift = useKeyboardLift(true, insets.bottom);
  const room = useAnimatedStyle(() => ({ height: lift.value }));
  // Where things are in the form (its own coordinates): the scroll view's height, ZIP code's bottom and the focused field's top.
  const viewport = useRef(0);
  const zipBottom = useRef(0);
  const fieldTops = useRef<Record<string, number>>({});
  const focusedTop = useRef<number | null>(null);
  const place = (key: string, e: LayoutChangeEvent) => {
    fieldTops.current[key] = e.nativeEvent.layout.y;
    if (key === 'zip') zipBottom.current = e.nativeEvent.layout.y + e.nativeEvent.layout.height;
  };
  const focus = (key: string) => {
    focusedTop.current = fieldTops.current[key] ?? null;
  };
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const sub = Keyboard.addListener('keyboardDidShow', (e) => {
      // The keyboard's rise over the home indicator lifts the footer; the form shows down to the footer's band.
      const keyboard = Dimensions.get('window').height - e.endCoordinates.screenY - insets.bottom;
      const shown = viewport.current - Math.max(0, keyboard) - BAND_OVER_FOOTER;
      const zip = Math.max(PAST_PREVIEW, zipBottom.current - shown);
      const y = focusedTop.current === null ? zip : Math.min(zip, focusedTop.current);
      scroller.current?.scrollTo({ y, animated: true });
    });
    return () => sub.remove();
  }, [insets.bottom]);
  const add = () => {
    haptics.success();
    useWallet.getState().addTravelCard();
    router.back();
  };
  return (
    <Screen
      header={<NavBar title={addCard.title} leading="close" />}
      scroll={false}
      topGap={0}
      bottomGap={0}
      gap={0}
      avoidKeyboard
      footerGap={12}
      footerBottom={10}
      footerFade={false}
      footerBand={FOOTER_BAND}
      footer={
        <>
          <View style={styles.secure}>
            <Icon name="lock-simple" size={14} color={colors.icon.secondary} />
            <Txt variant="metaS" tone="secondary">
              {addCard.secure}
            </Txt>
          </View>
          <Button label={addCard.button} block onPress={add} />
        </>
      }
    >
      <ScrollView
        ref={scroller}
        onLayout={(e) => (viewport.current = e.nativeEvent.layout.height)}
        style={styles.scroll}
        contentContainerStyle={styles.form}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[styles.preview, { backgroundColor: colors.bg.inverse }]}
          accessible
          accessibilityLabel={`${addCard.preview.label}, ${addCard.preview.number}, ${addCard.preview.name}, expires ${addCard.preview.expires}`}
        >
          <View style={styles.previewTop}>
            <Txt variant="labelM" tone="onInverse">
              {addCard.preview.label}
            </Txt>
            <View style={[styles.chip, { borderColor: colors.text.onInverse }]} />
          </View>
          <View style={styles.previewBottom}>
            <Txt variant="numberS" tone="onInverse">
              {addCard.preview.number}
            </Txt>
            <View style={styles.previewMeta}>
              <Txt variant="metaS" tone="onInverse">
                {addCard.preview.name}
              </Txt>
              <Txt variant="metaS" tone="onInverse">
                {addCard.preview.expires}
              </Txt>
            </View>
          </View>
        </View>
        <View onLayout={(e) => place('name', e)}>
          <Input label={addCard.name.label} icon="user" value={name} onChangeText={setName} onFocus={() => focus('name')} clearable autoCapitalize="words" textContentType="name" />
        </View>
        <View onLayout={(e) => place('number', e)}>
          <Input label={addCard.number.label} icon="credit-card" value={number} onChangeText={setNumber} onFocus={() => focus('number')} clearable keyboardType="number-pad" />
        </View>
        <View style={styles.pair} onLayout={(e) => place('pair', e)}>
          <View style={styles.flex}>
            <Input label={addCard.expires.label} value={expires} onChangeText={setExpires} onFocus={() => focus('pair')} clearable keyboardType="number-pad" />
          </View>
          <View style={styles.flex}>
            <Input label={addCard.code.label} value={code} onChangeText={setCode} onFocus={() => focus('pair')} clearable keyboardType="number-pad" autoFocus />
          </View>
        </View>
        <View onLayout={(e) => place('zip', e)}>
          <Input label={addCard.zip.label} placeholder={addCard.zip.placeholder} value={zip} onChangeText={setZip} onFocus={() => focus('zip')} keyboardType="number-pad" textContentType="postalCode" />
        </View>
        <Animated.View style={room} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { flex: 1 },
  form: { paddingTop: 12, paddingBottom: 24, gap: 14 },
  preview: { height: 176, borderRadius: 20, paddingVertical: 20, paddingHorizontal: 22, justifyContent: 'space-between' },
  previewTop: { height: 26, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chip: { width: 34, height: 26, borderRadius: 6, borderWidth: 1, opacity: 0.6 },
  previewBottom: { gap: 4 },
  previewMeta: { flexDirection: 'row', justifyContent: 'space-between' },
  pair: { flexDirection: 'row', gap: 12 },
  secure: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
});
