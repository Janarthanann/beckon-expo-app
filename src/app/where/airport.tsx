import { useLocalSearchParams } from 'expo-router';
import { AirportView } from '@/features/where';

/**
 * Where to · 07 Airport details (Figma Light 12018:13980, Dark 12018:18872): SEA Departures, Upper Drive. `?level=arrivals` picks Arrivals
 * (the SEA Arrivals result).
 */
export default function AirportDetails() {
  const { level } = useLocalSearchParams<{ level?: string }>();
  return <AirportView level={level === 'arrivals' ? 'arrivals' : 'departures'} />;
}
