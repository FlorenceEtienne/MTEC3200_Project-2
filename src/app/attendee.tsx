import { useLocalSearchParams } from 'expo-router';

import { EventFeedScreen } from '@/components/event-feed-screen';

export default function AttendeeHomeScreen() {
  const { name } = useLocalSearchParams<{ name?: string }>();

  return <EventFeedScreen attendeeName={name} />;
}
