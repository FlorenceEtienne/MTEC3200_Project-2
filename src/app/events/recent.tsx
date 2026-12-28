import { useLocalSearchParams } from 'expo-router';

import { EventCollectionScreen } from '@/components/event-collection-screen';

export default function RecentlyViewedEventsScreen() {
  const { attendeeName } = useLocalSearchParams<{ attendeeName?: string }>();
  return <EventCollectionScreen mode="recent" attendeeName={attendeeName} />;
}
