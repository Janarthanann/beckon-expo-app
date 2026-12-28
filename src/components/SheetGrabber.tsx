import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';

/** Figma `Sheet Grabber`: 36 × 5 handle at the top of a sheet. */
export function SheetGrabber() {
  const { colors } = useTheme();
  return <View style={{ alignSelf: 'center', width: 36, height: 5, borderRadius: 3, backgroundColor: colors.border.strong }} />;
}
