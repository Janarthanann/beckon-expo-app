import { useLocalSearchParams } from 'expo-router';
import { resultsCopy } from '@/data/where';
import { NoResultsView } from '@/features/where';

/** Where to · 09 No results (Figma Light 12018:17595, Dark 12018:19013): a search that finds nothing. `?q=` (default "Lakeline Studoi"). */
export default function NoResults() {
  const { q } = useLocalSearchParams<{ q?: string }>();
  return <NoResultsView query={q ?? resultsCopy.noneQuery} />;
}
