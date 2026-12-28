import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Banner, BottomSheet, Button, Txt } from '@/components';
import { failedSheet } from '@/data/wallet';
import { TileIcon } from '@/features/wallet';
import { haptics } from '@/motion/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { useWallet } from '@/store/useWallet';

/**
 * Payment · 09 Payment failed (Figma Light 12018:15161, Dark 12018:20466, 5:17 PM), a sheet over 05 Beckon Cash: the warning tile, "Your
 * bank declined $25.00 from Card •• 4417, so nothing was added to Beckon Cash.", the "Traveling today? · Some banks pause card payments at
 * airports." banner; "Add $25.00 with Apple Pay" (tops up: Beckon Cash $50.00) and "Try Card •• 4417 again" (closes).
 */
export default function PaymentFailed() {
  const router = useRouter();
  const { colors } = useTheme();
  const applePay = () => {
    haptics.success();
    useWallet.getState().topUpWithApplePay();
    router.back();
  };
  return (
    <BottomSheet title={failedSheet.title} onClose={() => router.back()}>
      <View style={styles.content}>
        <TileIcon icon="warning-circle" size={56} color={colors.icon.danger} />
        <Txt variant="bodyM" tone="secondary">
          {failedSheet.body}
        </Txt>
        <Banner icon="airplane-takeoff" title={failedSheet.banner.title} detail={failedSheet.banner.detail} />
        <View style={styles.actions}>
          <Button label={failedSheet.applePay} block onPress={applePay} />
          <Button label={failedSheet.retry} variant="ghost" block onPress={() => router.back()} />
        </View>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: { gap: 12 },
  actions: { gap: 4 },
});
