import { SymbolView } from 'expo-symbols';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabInset, MaxContentWidth } from '@/constants/theme';
import { formatEventTime } from '../../lib/event-format';
import {
  loadRecentEventIds,
  loadSavedEventIds,
  toggleEventBookmark,
} from '../../lib/event-activity-store';
import { sampleEvents, type SampleEvent } from '../../lib/sample-data';

type EventCollectionMode = 'recent' | 'saved';

type EventCollectionScreenProps = {
  mode: EventCollectionMode;
  attendeeName?: string;
  viewerType?: 'attendee' | 'organizer';
};

const palette = {
  background: '#f7f6f0',
  surface: '#ffffff',
  ink: '#172c26',
  muted: '#65736d',
  line: '#d9dfd7',
  accent: '#d9f28a',
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${date}T12:00:00`));
}

export function EventCollectionScreen({
  mode,
  attendeeName,
  viewerType,
}: EventCollectionScreenProps) {
  const [eventIds, setEventIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const insets = useSafeAreaInsets();
  const isRecent = mode === 'recent';
  const title = isRecent ? 'Recently viewed' : 'Saved events';

  useFocusEffect(
    useCallback(() => {
      let isCurrent = true;
      setLoading(true);
      setErrorMessage('');

      const loadEventIds = isRecent ? loadRecentEventIds : loadSavedEventIds;
      loadEventIds()
        .then((ids) => {
          if (isCurrent) setEventIds(ids);
        })
        .catch((error: unknown) => {
          if (isCurrent) {
            setErrorMessage(
              error instanceof Error ? error.message : 'Events could not be loaded.'
            );
          }
        })
        .finally(() => {
          if (isCurrent) setLoading(false);
        });

      return () => {
        isCurrent = false;
      };
    }, [isRecent])
  );

  const events = eventIds
    .map((eventId) => sampleEvents.find((event) => event.id === eventId))
    .filter((event): event is SampleEvent => event?.publicationStatus === 'published');

  async function removeBookmark(eventId: number) {
    setErrorMessage('');
    try {
      await toggleEventBookmark(eventId);
      setEventIds((currentIds) => currentIds.filter((currentId) => currentId !== eventId));
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'This event could not be removed from saved events.'
      );
    }
  }

  function openEvent(eventId: number) {
    router.push({
      pathname: '/event/[id]',
      params: attendeeName
        ? {
            id: String(eventId),
            attendeeName,
            ...(viewerType === 'organizer' ? { viewerType } : {}),
          }
        : {
            id: String(eventId),
            ...(viewerType === 'organizer' ? { viewerType } : {}),
          },
    });
  }

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to campus events"
          onPress={() => router.back()}
          style={styles.backButton}>
          <SymbolView
            tintColor={palette.ink}
            name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
            size={21}
          />
        </Pressable>
        <Text style={styles.brandText}>PocketShare</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + BottomTabInset + 24 },
        ]}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>ATTENDEE / YOUR EVENTS</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>
          {isRecent
            ? 'Pick up where you left off.'
            : 'Your bookmarked events, all in one place.'}
        </Text>

        {events.map((event) => (
          <View key={event.id} style={styles.eventCard}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Open ${event.title} event`}
              onPress={() => openEvent(event.id)}
              style={({ pressed }) => [styles.eventContent, pressed && styles.pressed]}>
              <View
                style={[
                  styles.eventIcon,
                  { backgroundColor: event.category === 'Workshop' ? palette.accent : '#e8ece5' },
                ]}>
                <SymbolView
                  tintColor={palette.ink}
                  name={{
                    ios: event.category === 'Social' ? 'cup.and.saucer' : 'sparkles',
                    android: event.category === 'Social' ? 'coffee' : 'auto_awesome',
                    web: event.category === 'Social' ? 'coffee' : 'auto_awesome',
                  }}
                  size={20}
                />
              </View>
              <View style={styles.eventCopy}>
                <Text style={styles.eventCategory}>{event.category.toUpperCase()}</Text>
                <Text style={styles.eventTitle}>{event.title}</Text>
                <View style={styles.eventLine}>
                  <SymbolView
                    tintColor={palette.muted}
                    name={{ ios: 'calendar', android: 'calendar_today', web: 'calendar_today' }}
                    size={13}
                  />
                  <Text style={styles.eventMeta}>
                    {formatDate(event.date)} · {formatEventTime(event.startTime)}
                  </Text>
                </View>
                <View style={styles.eventLine}>
                  <SymbolView
                    tintColor={palette.muted}
                    name={{ ios: 'mappin', android: 'location_on', web: 'location_on' }}
                    size={13}
                  />
                  <Text style={styles.eventMeta}>{event.location}</Text>
                </View>
              </View>
            </Pressable>
            {!isRecent ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove ${event.title} from saved events`}
                onPress={() => removeBookmark(event.id)}
                style={styles.removeButton}>
                <SymbolView
                  tintColor={palette.ink}
                  name={{ ios: 'bookmark.fill', android: 'bookmark', web: 'bookmark' }}
                  size={18}
                />
              </Pressable>
            ) : null}
          </View>
        ))}

        {!loading && events.length === 0 && !errorMessage ? (
          <Text style={styles.emptyMessage}>
            {isRecent ? 'No events have been viewed yet.' : 'No saved events yet.'}
          </Text>
        ) : null}
        {loading ? <Text style={styles.emptyMessage}>Loading events...</Text> : null}
        {errorMessage ? (
          <Text accessibilityLiveRegion="polite" style={styles.errorMessage}>
            {errorMessage}
          </Text>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  header: {
    height: 96,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  backButton: { width: 38, height: 54, alignItems: 'flex-start', justifyContent: 'center' },
  brandText: { color: palette.ink, fontSize: 20, fontWeight: '800' },
  headerSpacer: { width: 38 },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 22,
  },
  eyebrow: { color: palette.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  title: { color: palette.ink, fontSize: 32, lineHeight: 38, fontWeight: '800', marginTop: 7 },
  subtitle: { color: palette.muted, fontSize: 14, marginTop: 4, marginBottom: 8 },
  eventCard: {
    minHeight: 100,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: 12,
    marginTop: 12,
    paddingHorizontal: 10,
  },
  eventContent: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  eventIcon: {
    width: 48,
    height: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventCopy: { flex: 1, marginLeft: 12 },
  eventCategory: { color: palette.muted, fontSize: 8, fontWeight: '800', letterSpacing: 0.7 },
  eventTitle: { color: palette.ink, fontSize: 14, fontWeight: '800', marginTop: 2 },
  eventLine: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
  eventMeta: { color: palette.muted, fontSize: 11 },
  removeButton: {
    width: 40,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  emptyMessage: { color: palette.muted, fontSize: 14, textAlign: 'center', paddingVertical: 32 },
  errorMessage: { color: '#b42318', fontSize: 13, lineHeight: 19, marginTop: 16 },
  pressed: { opacity: 0.72 },
});
