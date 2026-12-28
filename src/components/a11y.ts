import { Platform } from 'react-native';

/**
 * The accessibility role of a pressable card. A card is a `button` when it has a press handler; on the web a `button` role renders a
 * real `<button>`, which can't hold another one, so a card that also holds its own action (a copy button, a Share button,
 * a schedule chip) drops the role there and keeps it on iOS and Android.
 */
export function cardRole(pressable: boolean, holdsAction: boolean) {
  if (!pressable) return undefined;
  return Platform.OS === 'web' && holdsAction ? undefined : ('button' as const);
}
