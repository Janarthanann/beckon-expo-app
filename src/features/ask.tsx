import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChatBubble, Composer, IconButton, NavBar, RideOptionRow, Screen, Txt, type RideType } from '@/components';
import { askChrome, askHref, askMatches } from '@/data/ask';
import { haptics } from '@/motion/haptics';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Ask Beckon's pieces (Figma page 2:15): the nav bar (Close, "Ask Beckon", What Beckon knows), the thread (a centred Meta/S timestamp,
 * Maya's inverse bubbles on the right, Beckon's on the left with the Logo Glyph, 14 apart), the cards and small actions under an answer,
 * and the composer (the mic opens Voice; a typed question opens its thread).
 */

/** Close (x) leaves the assistant: back to Home, closing every Ask Beckon screen above it. */
export function useCloseAsk() {
  const router = useRouter();
  return () => router.dismissTo(askHref.home);
}

/** Back to the Ask Beckon screen underneath (Voice's buttons, "Not now"); a screen opened by link goes to 01 Ask instead. */
export function useAskBack() {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace(askHref.ask));
}

/** The composer at the foot of Ask Beckon: the mic opens 04 Voice; a question opens the thread it matches (SEA, Pike Place, Monday…). */
export function AskComposer() {
  const router = useRouter();
  const send = (text: string) => {
    const match = askMatches.find((m) => m.test.test(text));
    if (match) router.push(match.href);
    else haptics.tap();
  };
  return <Composer placeholder={askChrome.placeholder} onSend={send} onMic={() => router.push(askHref.voice)} />;
}

/** Figma `Nav Bar` on Ask Beckon: Close, "Ask Beckon" and the note-pencil, which opens What Beckon knows. */
export function AskNavBar() {
  const router = useRouter();
  const close = useCloseAsk();
  return (
    <NavBar
      title={askChrome.title}
      leading="close"
      onBack={close}
      right={<IconButton icon="note-pencil" accessibilityLabel={askChrome.knowsLabel} onPress={() => router.push(askHref.knows)} />}
    />
  );
}

/**
 * A thread (02, 05, 06, 07): the nav bar, the messages from the top (12 under the bar, 14 apart) and the composer 8pt above the home
 * indicator. `overlay` floats over it (07's toast).
 */
export function AskThread({ children, overlay }: { children: ReactNode; overlay?: ReactNode }) {
  return (
    <View style={styles.fill}>
      <Screen header={<AskNavBar />} topGap={12} gap={14} footer={<AskComposer />} avoidKeyboard>
        {children}
      </Screen>
      {overlay}
    </View>
  );
}

/** The thread's time ("Today 4:23 PM"), Meta/S `text/tertiary`, centred. */
export function Stamp({ children }: { children: string }) {
  return (
    <Txt variant="metaS" tone="tertiary" align="center">
      {children}
    </Txt>
  );
}

/** Maya's message (Chat Bubble, Rider · Outgoing: inverse, on the right). */
export function YouSay({ children }: { children: string }) {
  return (
    <ChatBubble side="rider" direction="outgoing">
      {children}
    </ChatBubble>
  );
}

/** Beckon's answer (Chat Bubble, Assistant · Incoming: the Logo Glyph and a `bg/surface` bubble). */
export function BeckonSays({ children }: { children: string }) {
  return <ChatBubble side="assistant">{children}</ChatBubble>;
}

/** The small buttons under an answer ("Book Standard" Primary, "See plan" Secondary), 8 apart. */
export function ThreadActions({ children }: { children: ReactNode }) {
  return <View style={styles.actions}>{children}</View>;
}

/** The card an answer brings (ride options, the quote): `bg/surface`, r24, hairline, 6pt padding, rows 2 apart. */
export function ThreadCard({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return <View style={[styles.card, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>{children}</View>;
}

type Option = { id: RideType; seats: number; eta: string; price: string };

/** Ride Option Rows on a thread card; a tap picks one (Selected: the `border/brand` ring). */
export function RideOptionsCard({ options, selected, onSelect }: { options: readonly Option[]; selected?: RideType; onSelect?: (id: RideType) => void }) {
  return (
    <ThreadCard>
      {options.map((o) => (
        <RideOptionRow
          key={o.id}
          type={o.id}
          state={o.id === selected ? 'selected' : 'default'}
          seats={o.seats}
          eta={o.eta}
          price={o.price}
          onPress={onSelect ? () => onSelect(o.id) : undefined}
        />
      ))}
    </ThreadCard>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  actions: { flexDirection: 'row', gap: 8 },
  card: { borderRadius: 24, borderWidth: 0.5, padding: 6, gap: 2 },
});
