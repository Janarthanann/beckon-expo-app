import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { StatusBar, type StatusBarProps } from 'expo-status-bar';

/**
 * A screen's status bar, mounted afresh each time its screen comes into focus. React Native merges every mounted `StatusBar` in the
 * order they mounted (the last one wins), and a screen underneath can mount its own again while another sits on top (a view that
 * swaps, a screen that wakes), so a plain `StatusBar` can lose to a screen the rider can't see: dark text on a dark map, or the device's
 * clock over a Lock Screen preview. Remounting on focus keeps the focused screen's on top. Every screen draws its status bar with it.
 */
export function FocusStatusBar(props: StatusBarProps) {
  const [mount, setMount] = useState(0);
  useFocusEffect(
    useCallback(() => {
      setMount((m) => m + 1);
    }, []),
  );
  return <StatusBar key={mount} {...props} />;
}
