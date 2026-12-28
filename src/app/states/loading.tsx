import { useLocalSearchParams } from 'expo-router';
import type { LoadingNext } from '@/data/home';
import { LoadingView } from '@/features/home';

const NEXT: LoadingNext[] = ['back', 'home', 'first-visit', 'offline', 'location-off', 'late-night'];

/**
 * Home · 07 Loading (Figma Light 12018:17881, Dark 12018:23148): fades in over the tabs. `?next=` (set by Locate, Try again and Turn on
 * Location) hands over after a moment; a plain link holds the bones.
 */
export default function Loading() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  return <LoadingView next={NEXT.find((n) => n === next)} />;
}
