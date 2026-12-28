import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, ChatBubble, Chip, Composer, FocusStatusBar, IconButton, Txt, useKeyboardLift } from '@/components';
import { driverChat, tripHref } from '@/data/driving';
import { images } from '@/data/images';
import { haptics } from '@/motion/haptics';
import { useShift, type TripStep } from '@/store/useShift';
import { useTheme } from '@/theme/ThemeProvider';

/** The trip steps on the way to the pickup, and on the trip itself (before it ends, the chat shows its first four lines). */
const PICKUP: TripStep[] = ['request', 'toPickup', 'arrived'];
const ON_TRIP: TripStep[] = ['onTrip', 'departures', 'dropOff'];

/**
 * Driver · Driving 10 Chat with Maya (`/driver/trip/chat`; Figma Light 18093:29461, Dark 18097:1260, 4:56 PM): the rider's Your ride 10
 * conversation from Elena's side (her lines on the right, Driver · Outgoing; Maya's on the left with her photo, Rider · Incoming), stamped
 * "Today 4:25 PM" and "4:55 PM", "Read 4:56 PM" under Elena's last line; the header (Back, Maya, "Trip ended 4:54 PM", Call), the quick
 * replies and the composer ("Message Maya"). Opened during the trip (the rider row's Message), it shows the first four lines with the
 * pickup or trip line under her name. A quick reply or a typed message is sent as Elena's; the composer rides on the keyboard.
 */
export default function ChatWithMaya() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const step = useShift((s) => s.step);
  const tripDone = useShift((s) => s.tripDone);
  const [sent, setSent] = useState<string[]>([]);
  const scroll = useRef<ScrollViewInstance>(null);
  const lift = useKeyboardLift(true, insets.bottom);
  const footerLift = useAnimatedStyle(() => ({ transform: [{ translateY: -lift.value }] }));
  const room = useAnimatedStyle(() => ({ height: lift.value }));

  const during = !tripDone && (PICKUP.includes(step) || ON_TRIP.includes(step));
  const lines = during ? driverChat.lines.slice(0, 4) : driverChat.lines;
  const subtitle = during ? (PICKUP.includes(step) ? driverChat.pickup : driverChat.onTrip) : driverChat.ended;
  const send = (text: string) => {
    haptics.tap();
    setSent((s) => [...s, text]);
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 60);
  };

  return (
    <View style={[styles.fill, { backgroundColor: colors.bg.canvas }]}>
      <FocusStatusBar style={isDark ? 'light' : 'dark'} />
      <View style={[styles.header, { paddingTop: insets.top + 8, borderBottomColor: colors.border.default }]}>
        <IconButton icon="caret-left" accessibilityLabel="Back" onPress={() => (router.canGoBack() ? router.back() : router.dismissTo(tripHref.drive))} />
        <Avatar size="m" photo={images.avatarMaya} />
        <View style={styles.who}>
          <Txt variant="labelL">{driverChat.name}</Txt>
          <Txt variant="bodyS" tone="secondary" numberOfLines={1}>
            {subtitle}
          </Txt>
        </View>
        <IconButton icon="phone" accessibilityLabel={driverChat.call} onPress={() => haptics.tap()} />
      </View>
      <ScrollView
        ref={scroll}
        style={styles.fill}
        contentContainerStyle={styles.messages}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
      >
        {lines.map((line, i) => {
          const stamp = driverChat.stamps[line.at];
          const showStamp = stamp && (i === 0 || lines[i - 1].at !== line.at);
          const mine = line.from === 'elena';
          return (
            <View key={i} style={styles.group}>
              {showStamp ? (
                <Txt variant="metaS" tone="tertiary" align="center" style={styles.stamp}>
                  {stamp}
                </Txt>
              ) : null}
              <View style={mine ? styles.right : styles.left}>
                <ChatBubble side={mine ? 'driver' : 'rider'} direction={mine ? 'outgoing' : 'incoming'} avatar={mine ? undefined : images.avatarMaya}>
                  {line.text}
                </ChatBubble>
              </View>
            </View>
          );
        })}
        {!during && sent.length === 0 ? (
          <Txt variant="metaS" tone="tertiary" align="right">
            {driverChat.read}
          </Txt>
        ) : null}
        {sent.map((text, i) => (
          <View key={`sent-${i}`} style={styles.right}>
            <ChatBubble side="driver" direction="outgoing">
              {text}
            </ChatBubble>
          </View>
        ))}
        <Animated.View style={room} />
      </ScrollView>
      <Animated.View style={[styles.footer, { paddingBottom: insets.bottom + 8, backgroundColor: colors.bg.canvas }, footerLift]}>
        <View style={styles.quick}>
          {driverChat.quickReplies.map((q) => (
            <Chip key={q} label={q} size="large" onPress={() => send(q)} />
          ))}
        </View>
        <Composer placeholder={driverChat.placeholder} fieldLabel={driverChat.placeholder} micLabel="Dictate a message" onSend={send} onMic={() => haptics.tap()} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 0.5 },
  who: { flex: 1, gap: 2 },
  messages: { paddingTop: 22, paddingHorizontal: 20, paddingBottom: 16, gap: 8 },
  group: { gap: 8 },
  stamp: { paddingTop: 8, paddingBottom: 4 },
  right: { flexDirection: 'row', justifyContent: 'flex-end' },
  left: { flexDirection: 'row' },
  footer: { paddingTop: 12, paddingHorizontal: 16, gap: 12 },
  quick: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
});
