import { SymbolView } from 'expo-symbols';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabInset, MaxContentWidth } from '@/constants/theme';
import { sampleEvents } from '../../../lib/sample-data';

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
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date(`${date}T12:00:00`));
}

function formatTime(time: string) {
  const [hours, minutes] = time.split(':').map(Number);
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(2027, 0, 1, hours, minutes));
}

export default function EventDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const event = sampleEvents.find((item) => item.id === Number(id));
  const insets = useSafeAreaInsets();

  if (!event) {
    return (
      <View style={[styles.screen, styles.centered]}>
        <Text style={styles.emptyTitle}>Event not found</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.back()}
          style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>Back to events</Text>
        </Pressable>
      </View>
    );
  }

  const accent = event.category === 'Workshop' ? palette.accent : '#e8ece5';

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to event feed"
          onPress={() => router.back()}
          style={styles.backButton}>
          <SymbolView
            tintColor={palette.ink}
            name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
            size={21}
          />
        </Pressable>
        <Text style={styles.brandText}>campusloop</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + BottomTabInset + 24 },
        ]}>
        <View style={[styles.hero, { backgroundColor: accent }]}>
          <Text style={styles.category}>{event.organizer.toUpperCase()}</Text>
          <Text style={styles.eventTitle}>{event.title}</Text>
          <Text style={styles.heroCategory}>{event.category.toUpperCase()}</Text>
          {event.category === 'Workshop' && (
            <SymbolView
              tintColor="#294c39"
              name={{ ios: 'asterisk', android: 'flare', web: 'flare' }}
              size={84}
              style={styles.cardMark}
            />
          )}
        </View>

        <View style={styles.details}>
          <Text style={styles.sectionEyebrow}>EVENT DETAILS</Text>

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <SymbolView
                tintColor={palette.muted}
                name={{ ios: 'calendar', android: 'calendar_today', web: 'calendar_today' }}
                size={17}
              />
            </View>
            <View style={styles.detailCopy}>
              <Text style={styles.detailLabel}>DATE & TIME</Text>
              <Text style={styles.detailValue}>
                {formatDate(event.date)} at {formatTime(event.startTime)}
              </Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <SymbolView
                tintColor={palette.muted}
                name={{ ios: 'mappin', android: 'location_on', web: 'location_on' }}
                size={17}
              />
            </View>
            <View style={styles.detailCopy}>
              <Text style={styles.detailLabel}>LOCATION</Text>
              <Text style={styles.detailValue}>{event.location}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <SymbolView
                tintColor={palette.muted}
                name={{ ios: 'person.2', android: 'groups', web: 'groups' }}
                size={17}
              />
            </View>
            <View style={styles.detailCopy}>
              <Text style={styles.detailLabel}>HOSTED BY</Text>
              <Text style={styles.detailValue}>{event.organizer}</Text>
            </View>
          </View>

          <Text style={styles.descriptionTitle}>What to expect</Text>
          <Text style={styles.description}>
            {event.description}
          </Text>

          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.pressed,
            ]}>
            <SymbolView
              tintColor="#ffffff"
              name={{ ios: 'calendar.badge.plus', android: 'event', web: 'event' }}
              size={17}
            />
            <Text style={styles.primaryButtonText}>Add to calendar</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.pressed,
            ]}>
            <SymbolView
              tintColor={palette.ink}
              name={{ ios: 'bell', android: 'notifications', web: 'notifications' }}
              size={17}
            />
            <Text style={styles.secondaryButtonText}>Get a reminder</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [styles.shareButton, pressed && styles.pressed]}>
            <SymbolView
              tintColor={palette.ink}
              name={{ ios: 'square.and.arrow.up', android: 'share', web: 'share' }}
              size={17}
            />
            <Text style={styles.shareButtonText}>Share this event</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    height: 96,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 38,
    height: 54,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  brandText: {
    color: palette.ink,
    fontSize: 20,
    fontWeight: '800',
  },
  headerSpacer: {
    width: 38,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  hero: {
    minHeight: 196,
    margin: 20,
    borderRadius: 14,
    padding: 18,
    overflow: 'hidden',
  },
  category: {
    color: palette.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
    maxWidth: '72%',
  },
  eventTitle: {
    color: palette.ink,
    fontSize: 30,
    lineHeight: 35,
    fontWeight: '800',
    maxWidth: '72%',
    marginTop: 20,
  },
  heroCategory: {
    color: palette.ink,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 8,
  },
  cardMark: {
    position: 'absolute',
    right: 18,
    top: 48,
  },
  details: {
    paddingHorizontal: 20,
  },
  sectionEyebrow: {
    color: palette.muted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 62,
    borderBottomWidth: 1,
    borderBottomColor: palette.line,
  },
  detailIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#e8ece5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailCopy: {
    flex: 1,
    marginLeft: 12,
  },
  detailLabel: {
    color: palette.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  detailValue: {
    color: palette.ink,
    fontSize: 15,
    fontWeight: '700',
  },
  descriptionTitle: {
    color: palette.ink,
    fontSize: 20,
    fontWeight: '800',
    marginTop: 18,
  },
  description: {
    color: palette.muted,
    fontSize: 15,
    lineHeight: 23,
    marginTop: 8,
  },
  primaryButton: {
    height: 50,
    borderRadius: 10,
    backgroundColor: palette.ink,
    flexDirection: 'row',
    gap: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryButton: {
    height: 50,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: palette.line,
    flexDirection: 'row',
    gap: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  secondaryButtonText: {
    color: palette.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  shareButton: {
    height: 50,
    borderRadius: 10,
    backgroundColor: palette.accent,
    flexDirection: 'row',
    gap: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  shareButtonText: {
    color: palette.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.72,
  },
  emptyTitle: {
    color: palette.ink,
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 16,
  },
});
