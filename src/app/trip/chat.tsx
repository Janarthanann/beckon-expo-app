import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Banner, ChatBubble, Chip, Composer, IconButton, NavBar, Screen, Txt } from '@/components';
import { images } from '@/data/images';
import { tripChat } from '@/data/trip';
import { haptics, withHaptic } from '@/motion/haptics';

/**
 * Your ride · 10 Chat with Elena (Figma Light 18085:2943, Dark 18085:2933; 4:26 PM): "Elena arrives in 2 min · CDR 2471" under the nav
 * bar, then the conversation from 4:25 at the bottom (Elena incoming with her photo, Maya outgoing; Read 4:26 PM), the quick replies and
 * the composer. The same lines as the driver's Chat with Maya (`story.chat`). A quick reply or a typed message is sent as Maya's; Call
 * and the mic only answer the tap.
 */
export default function ChatWithElena() {
  const [sent, setSent] = useState<string[]>([]);
  const send = (text: string) => setSent((s) => [...s, text]);
  return (
    <Screen
      header={
        <View style={styles.header}>
          <NavBar title={tripChat.title} right={<IconButton icon="phone" accessibilityLabel={`Call ${tripChat.title}`} onPress={haptics.tap} />} />
          <Banner variant="pill" icon="car-fill" title={tripChat.banner.title} detail={tripChat.banner.detail} style={styles.banner} />
        </View>
      }
      topGap={0}
      gap={10}
      bottomGap={12}
      contentStyle={styles.thread}
      avoidKeyboard
      footerGap={12}
      footerBottom={12}
      // A short solid band over the quick replies, no fade: the thread ends just above them (Read 4:26 PM stays crisp).
      footerFade={false}
      footerBand={12}
      footer={
        <>
          <View style={styles.replies}>
            {tripChat.quickReplies.map((reply) => (
              <Chip key={reply} label={reply} size="large" onPress={withHaptic(() => send(reply))} />
            ))}
          </View>
          <Composer placeholder={tripChat.placeholder} fieldLabel={tripChat.placeholder} micLabel="Dictate a message" onSend={send} onMic={haptics.tap} />
        </>
      }
    >
      <Txt variant="metaS" tone="tertiary" align="center">
        {tripChat.stamp}
      </Txt>
      {tripChat.lines.map((line) =>
        line.from === 'elena' ? (
          <ChatBubble key={line.text} side="driver" avatar={images.avatarElena}>
            {line.text}
          </ChatBubble>
        ) : (
          <ChatBubble key={line.text} side="rider" direction="outgoing">
            {line.text}
          </ChatBubble>
        ),
      )}
      <Txt variant="metaS" tone="tertiary" align="right">
        {tripChat.read}
      </Txt>
      {sent.map((text, i) => (
        <ChatBubble key={`sent-${i}`} side="rider" direction="outgoing">
          {text}
        </ChatBubble>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 6 },
  banner: { alignSelf: 'center' },
  // The conversation sits at the bottom, over the quick replies, as in a messages app.
  thread: { flexGrow: 1, justifyContent: 'flex-end' },
  replies: { flexDirection: 'row', gap: 8 },
});
