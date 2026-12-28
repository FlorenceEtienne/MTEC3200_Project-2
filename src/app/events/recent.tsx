import { useLocalSearchParams } from 'expo-router';

import { EventCollectionScreen } from '@/components/event-collection-screen';

export default function RecentlyViewedEventsScreen() {
  const { attendeeName, viewerType } = useLocalSearchParams<{
    attendeeName?: string;
    viewerType?: string;
  }>();
  return (
    <EventCollectionScreen
      mode="recent"
      attendeeName={attendeeName}
      viewerType={viewerType === 'organizer' ? 'organizer' : 'attendee'}
    />
  );
}
