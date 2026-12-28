import { SymbolView } from 'expo-symbols';
import { Image } from 'expo-image';
import { VideoView, useVideoPlayer } from 'expo-video';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
  Linking,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabInset, MaxContentWidth } from '@/constants/theme';
import {
  EVENT_REPORT_REASONS,
  isEventBookmarked,
  recordRecentEventView,
  submitEventReport,
  toggleEventBookmark,
  type EventReportReason,
} from '../../../lib/event-activity-store';
import { formatEventTime } from '../../../lib/event-format';
import { sampleEvents } from '../../../lib/sample-data';
import { updatePersistedEvent } from '../../../lib/event-store';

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

function EventVideo({
  source,
  accessibilityLabel,
}: {
  source: string;
  accessibilityLabel: string;
}) {
  const player = useVideoPlayer(source);

  return (
    <VideoView
      player={player}
      nativeControls
      contentFit="contain"
      accessibilityLabel={accessibilityLabel}
      style={StyleSheet.absoluteFill}
    />
  );
}

export default function EventDetailsScreen() {
  const { id, attendeeName, viewerType, organizerName } = useLocalSearchParams<{
    id: string;
    attendeeName?: string;
    viewerType?: string;
    organizerName?: string;
  }>();
  const event = sampleEvents.find((item) => item.id === Number(id));
  const eventId = event?.id;
  const insets = useSafeAreaInsets();
  const [activeSheet, setActiveSheet] = useState<
    'calendar' | 'reminder' | 'share' | 'report' | null
  >(null);
  const [reminderTiming, setReminderTiming] = useState<'day-before' | 'morning-of' | null>(
    event?.reminder?.timing ?? null
  );
  const [savedMessage, setSavedMessage] = useState('');
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [bookmarkedEventId, setBookmarkedEventId] = useState<number | null>(null);
  const [activityError, setActivityError] = useState('');
  const [reportReason, setReportReason] = useState<EventReportReason | null>(null);
  const [reportDetails, setReportDetails] = useState('');
  const [reportError, setReportError] = useState('');
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);

  useEffect(() => {
    if (eventId === undefined) return;

    let isCurrent = true;
    Promise.all([isEventBookmarked(eventId), recordRecentEventView(eventId)])
      .then(([bookmarked]) => {
        if (isCurrent) {
          setIsBookmarked(bookmarked);
          setBookmarkedEventId(eventId);
          setActivityError('');
        }
      })
      .catch((error: unknown) => {
        if (isCurrent) {
          setActivityError(
            error instanceof Error ? error.message : 'Event activity could not be saved.'
          );
          setBookmarkedEventId(eventId);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [eventId]);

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

  const activeEvent = event;
  const isOrganizerView = viewerType === 'organizer';
  const activityReady = bookmarkedEventId === activeEvent.id;
  const accent = activeEvent.category === 'Workshop' ? palette.accent : '#e8ece5';
  const eventMediaUrl = activeEvent.mediaUrl ?? activeEvent.flyerUrl;

  const eventLink = activeEvent.externalLink ?? `https://pocketshare.example/events/${activeEvent.id}`;

  async function toggleBookmark() {
    setActivityError('');
    try {
      const bookmarked = await toggleEventBookmark(activeEvent.id);
      setIsBookmarked(bookmarked);
      setSavedMessage(bookmarked ? 'Event saved' : 'Event removed from saved events');
    } catch (error) {
      setActivityError(error instanceof Error ? error.message : 'This event could not be saved.');
    }
  }

  async function reportEvent() {
    if (!reportReason) {
      setReportError('Choose a reason for reporting this event.');
      return;
    }

    setIsSubmittingReport(true);
    setReportError('');
    try {
      await submitEventReport({
        eventId: activeEvent.id,
        eventTitle: activeEvent.title,
        organizerId: activeEvent.createdBy,
        submittedBy: isOrganizerView
          ? organizerName?.trim() || 'Maya Rivera'
          : attendeeName?.trim() || 'Guest attendee',
        reason: reportReason,
        details: reportDetails,
      });
      setActiveSheet(null);
      setReportReason(null);
      setReportDetails('');
      setSavedMessage('Report sent to the event organizer');
    } catch (error) {
      setReportError(
        error instanceof Error ? error.message : 'Your report could not be submitted.'
      );
    } finally {
      setIsSubmittingReport(false);
    }
  }

  async function copyEventLink() {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(eventLink);
      setSavedMessage('Event link copied');
    } else {
      await Share.share({
        title: activeEvent.title,
        message: `${activeEvent.title}\n${formatDate(activeEvent.date)} at ${formatEventTime(activeEvent.startTime)}\n${activeEvent.location}\n${eventLink}`,
        url: eventLink,
      });
    }
    updatePersistedEvent(activeEvent.id, {
      share: {
        eventId: activeEvent.id,
        channel: 'copy-link',
        viewCount: (activeEvent.share?.viewCount ?? 0) + 1,
      },
    });
    setActiveSheet(null);
  }

  async function shareEvent() {
    await Share.share({
      title: activeEvent.title,
      message: `${activeEvent.title}\n${formatDate(activeEvent.date)} at ${formatEventTime(activeEvent.startTime)}\n${activeEvent.location}\n${activeEvent.description}\n${eventLink}`,
      url: eventLink,
    });
    updatePersistedEvent(activeEvent.id, {
      share: {
        eventId: activeEvent.id,
        channel: 'share-sheet',
        viewCount: (activeEvent.share?.viewCount ?? 0) + 1,
      },
    });
    setActiveSheet(null);
  }

  function saveToCalendar() {
    const start = new Date(`${activeEvent.date}T${activeEvent.startTime}:00`);
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    const toCalendarValue = (date: Date) =>
      date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const calendar = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      `DTSTART:${toCalendarValue(start)}`,
      `DTEND:${toCalendarValue(end)}`,
      `SUMMARY:${activeEvent.title}`,
      `DESCRIPTION:${activeEvent.description}`,
      `LOCATION:${activeEvent.location}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    if (Platform.OS === 'web') {
      const blob = new Blob([calendar], { type: 'text/calendar;charset=utf-8' });
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `${activeEvent.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.ics`;
      link.click();
      URL.revokeObjectURL(downloadUrl);
    } else {
      Share.share({
        title: `Add ${activeEvent.title} to calendar`,
        message: calendar,
      });
    }
    setSavedMessage('Calendar file ready');
    setActiveSheet(null);
  }

  function setReminder(timing: 'day-before' | 'morning-of') {
    setReminderTiming(timing);
    updatePersistedEvent(activeEvent.id, {
      reminder: { eventId: activeEvent.id, timing },
    });
    setSavedMessage(
      timing === 'day-before'
        ? 'Reminder set for the day before'
        : 'Reminder set for the morning of the event'
    );
    setActiveSheet(null);
  }

  return (
    <View style={styles.screen}>
      {activeEvent.detailBackgroundUrl ? (
        <>
          <Image
            source={{ uri: activeEvent.detailBackgroundUrl }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
          />
          <View style={styles.detailBackgroundOverlay} />
        </>
      ) : null}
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
        <Text style={styles.brandText}>PocketShare</Text>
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
                {formatDate(event.date)} at {formatEventTime(event.startTime)}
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

          {eventMediaUrl && activeEvent.mediaType ? (
            <View style={styles.mediaFrame}>
              {activeEvent.mediaType === 'video' ? (
                <EventVideo
                  source={eventMediaUrl}
                  accessibilityLabel={`Video for ${activeEvent.title}`}
                />
              ) : (
                <Image
                  source={{ uri: eventMediaUrl }}
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                  accessibilityLabel={`${activeEvent.mediaType} for ${activeEvent.title}`}
                />
              )}
            </View>
          ) : null}

          {!isOrganizerView && activeEvent.externalLink ? (
            <View style={styles.linkRow}>
              <Pressable
                accessibilityRole="button"
                onPress={() => Linking.openURL(activeEvent.externalLink as string)}
                style={({ pressed }) => [
                  styles.linkButton,
                  pressed && styles.pressed,
                ]}>
                <SymbolView
                  tintColor={palette.ink}
                  name={{ ios: 'link', android: 'link', web: 'link' }}
                  size={17}
                />
                <Text style={styles.linkButtonText}>Open event link</Text>
              </Pressable>
            </View>
          ) : null}

          {!isOrganizerView ? (
            <>
              <Pressable
                accessibilityRole="button"
                onPress={() => setActiveSheet('calendar')}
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
                onPress={() => setActiveSheet('reminder')}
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
                onPress={() => setActiveSheet('share')}
                style={({ pressed }) => [styles.shareButton, pressed && styles.pressed]}>
                <SymbolView
                  tintColor={palette.ink}
                  name={{ ios: 'square.and.arrow.up', android: 'share', web: 'share' }}
                  size={17}
                />
                <Text style={styles.shareButtonText}>Share this event</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={isBookmarked ? 'Remove bookmark' : 'Bookmark this event'}
                accessibilityState={{ selected: isBookmarked }}
                disabled={!activityReady}
                onPress={toggleBookmark}
                style={({ pressed }) => [
                  styles.bookmarkButton,
                  !activityReady && styles.disabled,
                  pressed && styles.pressed,
                ]}>
                <SymbolView
                  tintColor={palette.ink}
                  name={{
                    ios: isBookmarked ? 'bookmark.fill' : 'bookmark',
                    android: 'bookmark',
                    web: 'bookmark',
                  }}
                  size={17}
                />
                <Text style={styles.bookmarkButtonText}>
                  {isBookmarked ? 'Saved to your events' : 'Save this event'}
                </Text>
              </Pressable>
              {activityError ? (
                <Text accessibilityLiveRegion="polite" style={styles.activityError}>
                  {activityError}
                </Text>
              ) : null}
            </>
          ) : null}

          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setReportReason(null);
              setReportDetails('');
              setReportError('');
              setActiveSheet('report');
            }}
            style={({ pressed }) => [styles.reportButton, pressed && styles.pressed]}>
            <SymbolView
              tintColor="#9b3c36"
              name={{ ios: 'exclamationmark.bubble', android: 'flag', web: 'flag' }}
              size={17}
            />
            <Text style={styles.reportButtonText}>Report this event</Text>
          </Pressable>
        </View>
      </ScrollView>

      {savedMessage ? (
        <View style={styles.toast}>
          <Text style={styles.toastText}>{savedMessage}</Text>
        </View>
      ) : null}

      <Modal
        visible={activeSheet !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveSheet(null)}>
        <View style={styles.sheetBackdrop}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close action"
            onPress={() => setActiveSheet(null)}
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.sheet, { paddingBottom: insets.bottom + 18 }]}>
            <View style={styles.sheetHandle} />

            {activeSheet === 'calendar' && (
              <>
                <Text style={styles.sheetEyebrow}>CALENDAR</Text>
                <Text style={styles.sheetTitle}>Your calendar file is ready</Text>
                <Text style={styles.sheetDescription}>
                  Add {event.title} to your calendar with all of the event details included.
                </Text>
                <View style={styles.sheetSummary}>
                  <Text style={styles.sheetSummaryTitle}>{event.title}</Text>
                  <Text style={styles.sheetSummaryText}>
                    {formatDate(event.date)} at {formatEventTime(event.startTime)}
                  </Text>
                  <Text style={styles.sheetSummaryText}>{event.location}</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={saveToCalendar}
                  style={({ pressed }) => [styles.sheetPrimary, pressed && styles.pressed]}>
                  <Text style={styles.sheetPrimaryText}>Download calendar file</Text>
                </Pressable>
              </>
            )}

            {activeSheet === 'reminder' && (
              <>
                <Text style={styles.sheetEyebrow}>REMINDER</Text>
                <Text style={styles.sheetTitle}>Get a reminder</Text>
                <Text style={styles.sheetDescription}>
                  Choose when you want to receive a reminder for this event.
                </Text>
                {([
                  ['day-before', 'Day before', 'A reminder at 6:00 PM'],
                  ['morning-of', 'Morning of', 'A reminder at 9:00 AM'],
                ] as const).map(([timing, title, subtitle]) => (
                  <Pressable
                    key={timing}
                    accessibilityRole="button"
                    accessibilityState={{ selected: reminderTiming === timing }}
                    onPress={() => setReminder(timing)}
                    style={({ pressed }) => [
                      styles.reminderOption,
                      reminderTiming === timing && styles.reminderOptionSelected,
                      pressed && styles.pressed,
                    ]}>
                    <View>
                      <Text style={styles.reminderTitle}>{title}</Text>
                      <Text style={styles.reminderSubtitle}>{subtitle}</Text>
                    </View>
                    <View
                      style={[
                        styles.radio,
                        reminderTiming === timing && styles.radioSelected,
                      ]}
                    />
                  </Pressable>
                ))}
              </>
            )}

            {activeSheet === 'share' && (
              <>
                <Text style={styles.sheetEyebrow}>SHARE EVENT</Text>
                <Text style={styles.sheetTitle}>Share this event</Text>
                <Text style={styles.sheetDescription}>
                  Send the event details or copy a link to keep for later.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={copyEventLink}
                  style={({ pressed }) => [styles.shareOption, pressed && styles.pressed]}>
                  <SymbolView
                    tintColor={palette.ink}
                    name={{ ios: 'link', android: 'link', web: 'link' }}
                    size={20}
                  />
                  <View style={styles.shareOptionCopy}>
                    <Text style={styles.shareOptionTitle}>Copy event link</Text>
                    <Text style={styles.shareOptionSubtitle}>{eventLink}</Text>
                  </View>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={shareEvent}
                  style={({ pressed }) => [styles.shareOption, pressed && styles.pressed]}>
                  <SymbolView
                    tintColor={palette.ink}
                    name={{ ios: 'square.and.arrow.up', android: 'share', web: 'share' }}
                    size={20}
                  />
                  <View style={styles.shareOptionCopy}>
                    <Text style={styles.shareOptionTitle}>Share through another app</Text>
                    <Text style={styles.shareOptionSubtitle}>Messages, email, and more</Text>
                  </View>
                </Pressable>
              </>
            )}

            {activeSheet === 'report' && (
              <>
                <ScrollView
                  style={styles.reportScroll}
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}>
                  <Text style={styles.sheetEyebrow}>EVENT REPORT</Text>
                  <Text style={styles.sheetTitle}>Report this event</Text>
                  <Text style={styles.sheetDescription}>
                    Your report will be sent to {activeEvent.organizer} for review.
                  </Text>
                  {EVENT_REPORT_REASONS.map((reason) => (
                    <Pressable
                      key={reason}
                      accessibilityRole="button"
                      accessibilityState={{ selected: reportReason === reason }}
                      onPress={() => setReportReason(reason)}
                      style={[
                        styles.reportReason,
                        reportReason === reason && styles.reportReasonSelected,
                      ]}>
                      <Text style={styles.reportReasonText}>{reason}</Text>
                      <View
                        style={[
                          styles.radio,
                          reportReason === reason && styles.radioSelected,
                        ]}
                      />
                    </Pressable>
                  ))}
                  <TextInput
                    accessibilityLabel="Additional report details"
                    value={reportDetails}
                    onChangeText={setReportDetails}
                    placeholder="Add details (optional)"
                    placeholderTextColor={palette.muted}
                    multiline
                    textAlignVertical="top"
                    style={styles.reportInput}
                  />
                  {reportError ? (
                    <Text accessibilityLiveRegion="polite" style={styles.reportError}>
                      {reportError}
                    </Text>
                  ) : null}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ disabled: isSubmittingReport }}
                    disabled={isSubmittingReport}
                    onPress={reportEvent}
                    style={({ pressed }) => [
                      styles.sheetPrimary,
                      isSubmittingReport && styles.disabled,
                      pressed && styles.pressed,
                    ]}>
                    <Text style={styles.sheetPrimaryText}>
                      {isSubmittingReport ? 'Submitting...' : 'Submit report'}
                    </Text>
                  </Pressable>
                </ScrollView>
              </>
            )}

            <Pressable
              accessibilityRole="button"
              onPress={() => setActiveSheet(null)}
              style={styles.sheetClose}>
              <Text style={styles.sheetCloseText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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
  detailBackgroundOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(247, 246, 240, 0.82)',
    zIndex: 1,
  },
  header: {
    height: 96,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    zIndex: 3,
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
    zIndex: 2,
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
    zIndex: 2,
  },
  eventTitle: {
    color: palette.ink,
    fontSize: 30,
    lineHeight: 35,
    fontWeight: '800',
    maxWidth: '72%',
    marginTop: 20,
    zIndex: 2,
  },
  heroCategory: {
    color: palette.ink,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 8,
    zIndex: 2,
  },
  cardMark: {
    position: 'absolute',
    right: 18,
    top: 48,
    zIndex: 2,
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
  mediaFrame: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 12,
    backgroundColor: palette.ink,
    marginTop: 16,
    overflow: 'hidden',
  },
  linkRow: {
    gap: 8,
    marginTop: 14,
  },
  linkButton: {
    minHeight: 46,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  linkButtonText: {
    color: palette.ink,
    fontSize: 14,
    fontWeight: '800',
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
  bookmarkButton: {
    height: 50,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.surface,
    flexDirection: 'row',
    gap: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  bookmarkButtonText: {
    color: palette.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  reportButton: {
    height: 48,
    borderRadius: 10,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  reportButtonText: {
    color: '#9b3c36',
    fontSize: 14,
    fontWeight: '800',
  },
  activityError: {
    color: '#b42318',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  pressed: {
    opacity: 0.72,
  },
  toast: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 18,
    minHeight: 48,
    borderRadius: 10,
    backgroundColor: palette.ink,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  toastText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(23, 44, 38, 0.32)',
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    backgroundColor: palette.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: palette.line,
    marginBottom: 20,
  },
  sheetEyebrow: {
    color: palette.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  sheetTitle: {
    color: palette.ink,
    fontSize: 25,
    lineHeight: 30,
    fontWeight: '800',
    marginTop: 6,
  },
  sheetDescription: {
    color: palette.muted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },
  sheetSummary: {
    borderRadius: 11,
    backgroundColor: '#eef3e9',
    padding: 14,
    marginTop: 16,
  },
  sheetSummaryTitle: {
    color: palette.ink,
    fontSize: 16,
    fontWeight: '800',
  },
  sheetSummaryText: {
    color: palette.muted,
    fontSize: 13,
    marginTop: 5,
  },
  sheetPrimary: {
    height: 52,
    borderRadius: 10,
    backgroundColor: palette.ink,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  sheetPrimaryText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
  reportReason: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: 9,
    backgroundColor: palette.surface,
    marginTop: 8,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reportReasonSelected: {
    borderColor: palette.ink,
    backgroundColor: '#eef3e9',
  },
  reportReasonText: {
    color: palette.ink,
    fontSize: 13,
    fontWeight: '700',
  },
  reportScroll: {
    maxHeight: '80%',
  },
  reportInput: {
    minHeight: 84,
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: 9,
    backgroundColor: palette.surface,
    color: palette.ink,
    fontSize: 14,
    padding: 12,
    marginTop: 10,
  },
  reportError: {
    color: '#b42318',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
  },
  disabled: {
    opacity: 0.6,
  },
  reminderOption: {
    minHeight: 66,
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: 10,
    backgroundColor: palette.surface,
    marginTop: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reminderOptionSelected: {
    borderColor: palette.ink,
    backgroundColor: '#eef3e9',
  },
  reminderTitle: {
    color: palette.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  reminderSubtitle: {
    color: palette.muted,
    fontSize: 12,
    marginTop: 3,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: palette.line,
  },
  radioSelected: {
    borderWidth: 6,
    borderColor: palette.ink,
  },
  shareOption: {
    minHeight: 66,
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: 10,
    backgroundColor: palette.surface,
    marginTop: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  shareOptionCopy: {
    flex: 1,
    marginLeft: 12,
  },
  shareOptionTitle: {
    color: palette.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  shareOptionSubtitle: {
    color: palette.muted,
    fontSize: 11,
    marginTop: 3,
  },
  sheetClose: {
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  sheetCloseText: {
    color: palette.muted,
    fontSize: 13,
    fontWeight: '800',
  },
  emptyTitle: {
    color: palette.ink,
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 16,
  },
});
