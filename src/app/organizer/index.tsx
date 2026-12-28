import { EventFeedScreen } from '@/components/event-feed-screen';
import { useLocalSearchParams } from 'expo-router';

export default function OrganizerHomeScreen() {
  const { name } = useLocalSearchParams<{ name?: string }>();
  return <EventFeedScreen accountType="organizer" organizerName={name} />;
}
