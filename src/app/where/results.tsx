import { useLocalSearchParams } from 'expo-router';
import { searchCopy } from '@/data/where';
import { ResultsView } from '@/features/where';

/** Where to · 03 Results (Figma Light 12017:14917, Dark 12018:18709): the keyboard's Search on 02. `?q=` (default "SEA"). */
export default function Results() {
  const { q } = useLocalSearchParams<{ q?: string }>();
  return <ResultsView query={q ?? searchCopy.story} />;
}
