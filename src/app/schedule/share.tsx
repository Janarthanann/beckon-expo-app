import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomSheet, Button, Checkbox, IconButton, RowCard, Txt } from '@/components';
import { scheduleHref, shareCopy } from '@/data/schedule';
import { PersonRow, ShareBackdrop, useDrawsBackdrop } from '@/features/schedule';
import { haptics } from '@/motion/haptics';
import { useSchedule } from '@/store/useSchedule';

/** The sheet's fixed parts above its content: 8 + the 5pt grabber + 16 + the 36pt header + 16. */
const SHEET_HEAD = 81;

/**
 * Schedule & share · 05 Share trip status (Figma Light 12017:15201, Dark 12018:15487; 4:28 PM, as Elena arrives): the sheet over Your
 * ride. Jordan (Trusted contact, ticked), the live trip link beckon.app/t/7Q2K (copy), what Jordan sees, and "Share with Jordan" (off
 * while he's unticked). Opened from anywhere but Your ride (or by link), it draws the 4:28 map Figma shows behind it and closes to Your
 * ride 03.
 * Presentation: sheet.
 */
export default function ShareTripStatus() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  // Over Your ride (`trip/…`) the sheet shows that screen; opened from anywhere else (or by link) it draws Figma's 4:28 map.
  const cold = useDrawsBackdrop('trip');
  const shareJordan = useSchedule((s) => s.shareJordan);
  const set = useSchedule((s) => s.set);
  const [copied, setCopied] = useState(false);
  const [content, setContent] = useState(0);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);
  const close = () => (cold ? router.replace(scheduleHref.tripHere) : router.back());
  const share = () => {
    haptics.success();
    close();
  };
  return (
    <View style={styles.fill}>
      {cold ? <ShareBackdrop sheetTop={SHEET_HEAD + content + insets.bottom + 6} /> : null}
      <BottomSheet title={shareCopy.title} onClose={close}>
        <View style={styles.content} onLayout={(e) => setContent(e.nativeEvent.layout.height)}>
          <Txt variant="bodyM" tone="secondary">
            {shareCopy.body}
          </Txt>
          <RowCard>
            <PersonRow
              photo="avatarJordan"
              title={shareCopy.contact.title}
              subtitle={shareCopy.contact.subtitle}
              role="checkbox"
              checked={shareJordan}
              trailing={<Checkbox checked={shareJordan} />}
              onPress={() => set({ shareJordan: !shareJordan })}
              style={styles.contact}
            />
          </RowCard>
          <RowCard>
            <PersonRow
              icon="link"
              title={shareCopy.link.title}
              subtitle={shareCopy.link.subtitle}
              trailing={
                <IconButton
                  icon={copied ? 'check' : 'copy'}
                  variant="lifted"
                  size={36}
                  iconSize={18}
                  accessibilityLabel={shareCopy.copy}
                  onPress={() => {
                    haptics.tick();
                    setCopied(true);
                  }}
                />
              }
              style={styles.link}
            />
          </RowCard>
          <Txt variant="metaS" tone="secondary">
            {shareCopy.footnote}
          </Txt>
          <Button label={shareCopy.action} block disabled={!shareJordan} onPress={share} />
        </View>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { gap: 12 },
  contact: { paddingLeft: 12 },
  link: { paddingRight: 12 },
});
