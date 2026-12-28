import { useLocalSearchParams } from 'expo-router';
import { searchCopy } from '@/data/where';
import { SearchView } from '@/features/where';

/** Where to · 02 Typing "SEA" (Figma Light 12017:12939, Dark 12018:18647). `?q=` sets the query (default "SEA"). */
export default function Typing() {
  const { q } = useLocalSearchParams<{ q?: string }>();
  return <SearchView initialQuery={q ?? searchCopy.story} />;
}
