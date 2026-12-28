import { useLocalSearchParams } from 'expo-router';

import { EventCollectionScreen } from '@/components/event-collection-screen';

export default function SavedEventsScreen() {
  const { attendeeName } = useLocalSearchParams<{ attendeeName?: string }>();
  return <EventCollectionScreen mode="saved" attendeeName={attendeeName} />;
}
