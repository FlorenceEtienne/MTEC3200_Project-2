import { SymbolView } from 'expo-symbols';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabInset } from '@/constants/theme';
import {
  loadOrganizerEventReports,
  markEventReportReviewed,
  type EventReport,
} from '../../../lib/event-activity-store';
import { formatEventTime } from '../../../lib/event-format';
import { sampleEvents, type SampleEvent } from '../../../lib/sample-data';
import { deletePersistedEvent } from '../../../lib/event-store';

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

export default function OrganizerDashboard() {
  const { name } = useLocalSearchParams<{ name?: string }>();
  const organizerName = name?.trim() || 'Maya Rivera';
  const insets = useSafeAreaInsets();
  const [menuOpen, setMenuOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState<SampleEvent | null>(null);
  const [eventReports, setEventReports] = useState<EventReport[]>([]);
  const [reportError, setReportError] = useState('');
  const publishedEvents = sampleEvents.filter((event) => event.publicationStatus === 'published');
  const yourEvents = publishedEvents.filter((event) => event.createdBy === 'maya-rivera');
  const otherEvents = publishedEvents.filter((event) => event.createdBy === 'other-organizer');

  useFocusEffect(
    useCallback(() => {
      let isCurrent = true;
      setReportError('');
      loadOrganizerEventReports('maya-rivera')
        .then((reports) => {
          if (isCurrent) setEventReports(reports);
        })
        .catch((error: unknown) => {
          if (isCurrent) {
            setReportError(
              error instanceof Error ? error.message : 'Event reports could not be loaded.'
            );
          }
        });

      return () => {
        isCurrent = false;
      };
    }, [])
  );

  function deleteEvent() {
    if (!eventToDelete) return;
    deletePersistedEvent(eventToDelete.id);
    setEventToDelete(null);
  }

  async function markReportReviewed(report: EventReport) {
    setReportError('');
    try {
      await markEventReportReviewed(report.id, 'maya-rivera');
      setEventReports((reports) =>
        reports.map((currentReport) =>
          currentReport.id === report.id ? { ...currentReport, status: 'reviewed' } : currentReport
        )
      );
    } catch (error) {
      setReportError(
        error instanceof Error ? error.message : 'This report could not be marked as reviewed.'
      );
    }
  }

  return (
    <View style={[styles.screen, { backgroundColor: palette.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.brandRow}>
          <Text style={styles.brandText}>PocketShare</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open organizer menu"
            onPress={() => setMenuOpen(true)}
            style={styles.menuButton}>
            <SymbolView
              tintColor={palette.ink}
              name={{ ios: 'line.3.horizontal', android: 'menu', web: 'menu' }}
              size={20}
            />
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + BottomTabInset + 24 },
        ]}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>ORGANIZER / WORKSPACE</Text>
        <Text style={styles.title}>Your events</Text>
        <Text style={styles.subtitle}>Manage what&apos;s coming up on campus.</Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Create event"
          onPress={() =>
            router.push({
              pathname: '/organizer/editor',
              params: { organizerName },
            } as never)
          }
          style={styles.createButton}>
          <Text style={styles.createIcon}>+</Text>
          <Text style={styles.createText}>Create event</Text>
        </Pressable>

        <Text style={styles.sectionTitle}>EVENT REPORTS</Text>
        <Text style={styles.eventCount}>
          {eventReports.filter((report) => report.status === 'new').length} new
        </Text>
        {reportError ? (
          <Text accessibilityLiveRegion="polite" style={styles.reportError}>
            {reportError}
          </Text>
        ) : null}
        {eventReports.length === 0 && !reportError ? (
          <Text style={styles.emptyMessage}>No reports have been submitted for your events.</Text>
        ) : null}
        {eventReports.map((report) => (
          <View key={report.id} style={styles.reportCard}>
            <View style={styles.reportHeader}>
              <Text style={styles.reportEventTitle}>{report.eventTitle}</Text>
              <Text
                style={[
                  styles.reportStatus,
                  report.status === 'reviewed' && styles.reportStatusReviewed,
                ]}>
                {report.status === 'new' ? 'NEW' : 'REVIEWED'}
              </Text>
            </View>
            <Text style={styles.reportReason}>{report.reason}</Text>
            {report.details ? <Text style={styles.reportDetails}>{report.details}</Text> : null}
            <Text style={styles.reportDate}>
              Submitted {new Intl.DateTimeFormat('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
              }).format(new Date(report.submittedAt))}
              {` · ${report.submittedBy}`}
            </Text>
            {report.status === 'new' ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Mark report for ${report.eventTitle} as reviewed`}
                onPress={() => markReportReviewed(report)}
                style={({ pressed }) => [styles.reviewButton, pressed && styles.pressed]}>
                <Text style={styles.reviewButtonText}>Mark as reviewed</Text>
              </Pressable>
            ) : null}
          </View>
        ))}

        <Text style={styles.sectionTitle}>YOUR PUBLISHED EVENTS</Text>
        <Text style={styles.eventCount}>
          {yourEvents.length} {yourEvents.length === 1 ? 'event' : 'events'}
        </Text>

        {yourEvents.map((event) => (
          <View key={event.id} style={styles.eventCard}>
            {event.category === 'Workshop' ? (
              <View style={[styles.artwork, { backgroundColor: palette.accent }]}>
                <Text style={styles.artOrganizer}>{event.organizer.toUpperCase()}</Text>
                <Text style={styles.artTitle}>{event.title}</Text>
                <SymbolView
                  tintColor="#294c39"
                  name={{ ios: 'asterisk', android: 'flare', web: 'flare' }}
                  size={72}
                  style={styles.artSymbol}
                />
              </View>
            ) : (
              <View style={[styles.artwork, styles.compactArtwork]}>
                <SymbolView
                  tintColor={event.category === 'Social' ? '#965636' : '#665786'}
                  name={{
                    ios: event.category === 'Social' ? 'cup.and.saucer' : 'sparkles',
                    android: event.category === 'Social' ? 'coffee' : 'auto_awesome',
                    web: event.category === 'Social' ? 'coffee' : 'auto_awesome',
                  }}
                  size={32}
                />
              </View>
            )}

            <View style={styles.cardDetails}>
              <View style={styles.cardCopy}>
                <Text style={styles.cardTitle}>{event.title}</Text>
                <View style={styles.cardLine}>
                  <SymbolView
                    tintColor={palette.muted}
                    name={{ ios: 'calendar', android: 'calendar_today', web: 'calendar_today' }}
                    size={13}
                  />
                  <Text style={styles.cardText}>
                    {formatDate(event.date)}, {formatEventTime(event.startTime)}
                  </Text>
                </View>
                <View style={styles.cardLine}>
                  <SymbolView
                    tintColor={palette.muted}
                    name={{ ios: 'mappin', android: 'location_on', web: 'location_on' }}
                    size={13}
                  />
                  <Text style={styles.cardText}>{event.location}</Text>
                </View>
              </View>

              <View style={styles.cardActions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${event.title}`}
                  onPress={() =>
                    router.push({
                      pathname: '/organizer/editor',
                      params: { id: String(event.id), organizerName },
                    } as never)
                  }
                  style={styles.actionButton}>
                  <SymbolView
                    tintColor={palette.ink}
                    name={{ ios: 'pencil', android: 'edit', web: 'edit' }}
                    size={16}
                  />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${event.title}`}
                  onPress={() => setEventToDelete(event)}
                  style={[styles.actionButton, styles.deleteButton]}>
                  <SymbolView
                    tintColor="#b44545"
                    name={{ ios: 'trash', android: 'delete', web: 'delete' }}
                    size={16}
                  />
                </Pressable>
              </View>
            </View>
          </View>
        ))}

        {yourEvents.length === 0 && (
          <Text style={styles.emptyMessage}>You have no published events yet.</Text>
        )}

        {otherEvents.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, styles.otherSectionTitle]}>
              FROM OTHER ORGANIZERS
            </Text>
            {otherEvents.map((event) => (
              <View key={`other-${event.id}`} style={styles.eventCard}>
                {event.category === 'Workshop' ? (
                  <View style={[styles.artwork, { backgroundColor: palette.accent }]}>
                    <Text style={styles.artOrganizer}>{event.organizer.toUpperCase()}</Text>
                    <Text style={styles.artTitle}>{event.title}</Text>
                  </View>
                ) : (
                  <View style={[styles.artwork, styles.compactArtwork]}>
                    <SymbolView
                      tintColor={event.category === 'Social' ? '#965636' : '#665786'}
                      name={{
                        ios: event.category === 'Social' ? 'cup.and.saucer' : 'sparkles',
                        android: event.category === 'Social' ? 'coffee' : 'auto_awesome',
                        web: event.category === 'Social' ? 'coffee' : 'auto_awesome',
                      }}
                      size={32}
                    />
                  </View>
                )}

                <View style={styles.cardDetails}>
                  <View style={styles.cardCopy}>
                    <Text style={styles.cardTitle}>{event.title}</Text>
                    <View style={styles.cardLine}>
                      <SymbolView
                        tintColor={palette.muted}
                        name={{ ios: 'calendar', android: 'calendar_today', web: 'calendar_today' }}
                        size={13}
                      />
                      <Text style={styles.cardText}>
                        {formatDate(event.date)}, {formatEventTime(event.startTime)}
                      </Text>
                    </View>
                    <View style={styles.cardLine}>
                      <SymbolView
                        tintColor={palette.muted}
                        name={{ ios: 'mappin', android: 'location_on', web: 'location_on' }}
                        size={13}
                      />
                      <Text style={styles.cardText}>{event.location}</Text>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </>
        )}
      </ScrollView>

      {menuOpen && (
        <View style={styles.menuBackdrop}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close organizer menu"
            onPress={() => setMenuOpen(false)}
            style={styles.menuBackdropTapTarget}
          />
          <View style={styles.menuPanel}>
            <View style={styles.menuHeader}>
              <Text style={styles.menuTitle}>Menu</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close menu"
                onPress={() => setMenuOpen(false)}>
                <Text style={styles.closeText}>×</Text>
              </Pressable>
            </View>
            <View style={styles.profileRow}>
              <View style={styles.profileIcon}>
                <SymbolView
                  tintColor={palette.ink}
                  name={{ ios: 'calendar', android: 'calendar_today', web: 'calendar_today' }}
                  size={18}
                />
              </View>
              <View>
                <Text style={styles.profileName}>{organizerName}</Text>
                <Text style={styles.profileType}>Organizer account</Text>
              </View>
            </View>
            <Text style={styles.menuSection}>WORKSPACE</Text>
            <View style={styles.menuActive}>
              <SymbolView
                tintColor={palette.ink}
                name={{ ios: 'calendar', android: 'calendar_today', web: 'calendar_today' }}
                size={17}
              />
              <Text style={styles.menuActiveText}>Your events</Text>
            </View>
            <Text style={styles.menuSection}>ACTIVITY</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Recently viewed events"
              onPress={() => {
                setMenuOpen(false);
                router.push({
                  pathname: '/events/recent',
                  params: { viewerType: 'organizer' },
                } as never);
              }}
              style={styles.menuAction}>
              <SymbolView
                tintColor={palette.ink}
                name={{ ios: 'clock.arrow.circlepath', android: 'history', web: 'history' }}
                size={17}
              />
              <Text style={styles.menuActionText}>Recently viewed</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Browse campus events"
              onPress={() => {
                setMenuOpen(false);
                router.replace({
                  pathname: '/organizer',
                  params: { name: organizerName },
                } as never);
              }}
              style={[styles.menuAction, styles.menuActionSecondary]}>
              <SymbolView
                tintColor={palette.ink}
                name={{ ios: 'square.grid.2x2', android: 'dashboard', web: 'dashboard' }}
                size={17}
              />
              <Text style={styles.menuActionText}>Browse campus events</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setMenuOpen(false);
                router.replace('/');
              }}
              style={styles.logoutButton}>
              <SymbolView
                tintColor="#b44545"
                name={{ ios: 'rectangle.portrait.and.arrow.right', android: 'logout', web: 'logout' }}
                size={17}
              />
              <Text style={styles.logoutText}>Log out</Text>
            </Pressable>
          </View>
        </View>
      )}

      <Modal visible={eventToDelete !== null} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.confirmationCard}>
            <View style={styles.confirmIcon}>
              <SymbolView
                tintColor="#b44545"
                name={{ ios: 'trash', android: 'delete', web: 'delete' }}
                size={20}
              />
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close delete confirmation"
              onPress={() => setEventToDelete(null)}
              style={styles.modalClose}>
              <Text style={styles.modalCloseText}>×</Text>
            </Pressable>
            <Text style={styles.confirmTitle}>Delete event?</Text>
            <Text style={styles.confirmMessage}>
              &quot;{eventToDelete?.title}&quot; will be removed from the events feed. This can&apos;t be undone.
            </Text>
            <View style={styles.confirmActions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setEventToDelete(null)}
                style={styles.cancelButton}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={deleteEvent}
                style={styles.confirmDeleteButton}>
                <Text style={styles.confirmDeleteText}>Delete event</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { height: 96, paddingHorizontal: 20, justifyContent: 'flex-end' },
  brandRow: { height: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brandText: { color: palette.ink, fontSize: 20, fontWeight: '800' },
  menuButton: { width: 38, height: 38, borderRadius: 10, backgroundColor: '#e8ece5', alignItems: 'center', justifyContent: 'center' },
  content: { width: '100%', maxWidth: 800, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 22 },
  eyebrow: { color: palette.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  title: { color: palette.ink, fontSize: 32, lineHeight: 38, fontWeight: '800', marginTop: 7 },
  subtitle: { color: palette.muted, fontSize: 14, marginTop: 4 },
  createButton: { height: 44, borderRadius: 8, backgroundColor: palette.accent, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, marginTop: 18 },
  createIcon: { color: palette.ink, fontSize: 18, lineHeight: 20 },
  createText: { color: palette.ink, fontSize: 13, fontWeight: '800' },
  sectionTitle: { color: palette.muted, fontSize: 10, fontWeight: '800', letterSpacing: 0.8, marginTop: 20 },
  otherSectionTitle: { marginTop: 28 },
  eventCount: { color: palette.muted, fontSize: 12, position: 'absolute', right: 20, marginTop: 20 },
  eventCard: { backgroundColor: palette.surface, borderColor: palette.line, borderWidth: 1, borderRadius: 12, marginTop: 12, overflow: 'hidden' },
  pressed: { opacity: 0.72 },
  reportCard: { backgroundColor: palette.surface, borderColor: palette.line, borderWidth: 1, borderRadius: 12, marginTop: 12, padding: 14 },
  reportHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  reportEventTitle: { flex: 1, color: palette.ink, fontSize: 14, fontWeight: '800' },
  reportStatus: { color: '#9b3c36', fontSize: 9, fontWeight: '800', letterSpacing: 0.6 },
  reportStatusReviewed: { color: palette.muted },
  reportReason: { color: palette.ink, fontSize: 13, fontWeight: '700', marginTop: 8 },
  reportDetails: { color: palette.muted, fontSize: 12, lineHeight: 18, marginTop: 6 },
  reportDate: { color: palette.muted, fontSize: 10, marginTop: 8 },
  reportError: { color: '#b42318', fontSize: 12, lineHeight: 18, marginTop: 8 },
  reviewButton: { height: 38, borderRadius: 8, backgroundColor: '#e8ece5', alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  reviewButtonText: { color: palette.ink, fontSize: 12, fontWeight: '800' },
  artwork: { height: 148, backgroundColor: '#ebe5f6', padding: 14, justifyContent: 'space-between', overflow: 'hidden' },
  compactArtwork: { height: 78, justifyContent: 'center', paddingLeft: 18 },
  artOrganizer: { color: palette.ink, fontSize: 9, fontWeight: '800', letterSpacing: 0.7 },
  artTitle: { maxWidth: '68%', color: palette.ink, fontSize: 24, lineHeight: 27, fontWeight: '900' },
  artSymbol: { position: 'absolute', right: 18, top: 26 },
  cardDetails: { minHeight: 84, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10 },
  cardCopy: { flex: 1 },
  cardTitle: { color: palette.ink, fontSize: 15, fontWeight: '800', marginBottom: 5 },
  cardLine: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 },
  cardText: { color: palette.muted, fontSize: 11 },
  cardActions: { flexDirection: 'row', gap: 7, marginLeft: 8 },
  actionButton: { width: 38, height: 38, borderRadius: 8, backgroundColor: '#e8ece5', alignItems: 'center', justifyContent: 'center' },
  deleteButton: { backgroundColor: '#f5e3e1' },
  emptyMessage: { color: palette.muted, textAlign: 'center', marginTop: 32 },
  menuBackdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(23,32,42,0.24)', alignItems: 'flex-end' },
  menuBackdropTapTarget: { ...StyleSheet.absoluteFill },
  menuPanel: { width: '76%', height: '100%', backgroundColor: palette.background, paddingTop: 24, paddingHorizontal: 18 },
  menuHeader: { height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  menuTitle: { color: palette.ink, fontSize: 24, fontWeight: '800' },
  closeText: { color: palette.ink, fontSize: 28 },
  profileRow: { height: 74, flexDirection: 'row', alignItems: 'center', gap: 10 },
  profileIcon: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#e8ece5', alignItems: 'center', justifyContent: 'center' },
  profileName: { color: palette.ink, fontSize: 14, fontWeight: '800' },
  profileType: { color: palette.muted, fontSize: 12 },
  menuSection: { color: palette.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.8, marginTop: 12, marginBottom: 8 },
  menuActive: { height: 44, borderRadius: 9, backgroundColor: palette.accent, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 12 },
  menuActiveText: { color: palette.ink, fontSize: 13, fontWeight: '800' },
  menuAction: { height: 44, borderRadius: 9, backgroundColor: palette.accent, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 12 },
  menuActionSecondary: { marginTop: 8, backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line },
  menuActionText: { color: palette.ink, fontSize: 13, fontWeight: '800' },
  logoutButton: { position: 'absolute', bottom: 32, left: 18, right: 18, height: 44, borderRadius: 9, backgroundColor: '#ffffff', flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 12 },
  logoutText: { color: '#b44545', fontSize: 13, fontWeight: '800' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(23,32,42,0.45)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  confirmationCard: { width: '100%', maxWidth: 360, backgroundColor: palette.surface, borderRadius: 14, padding: 18 },
  confirmIcon: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#f5e3e1', alignItems: 'center', justifyContent: 'center' },
  modalClose: { position: 'absolute', right: 12, top: 12, width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  modalCloseText: { color: palette.ink, fontSize: 24 },
  confirmTitle: { color: palette.ink, fontSize: 20, fontWeight: '800', marginTop: 14 },
  confirmMessage: { color: palette.muted, fontSize: 13, lineHeight: 19, marginTop: 8 },
  confirmActions: { flexDirection: 'row', gap: 10, marginTop: 18 },
  cancelButton: { flex: 1, height: 44, borderRadius: 8, backgroundColor: '#e8ece5', alignItems: 'center', justifyContent: 'center' },
  cancelText: { color: palette.ink, fontSize: 13, fontWeight: '800' },
  confirmDeleteButton: { flex: 1, height: 44, borderRadius: 8, backgroundColor: '#c74b4b', alignItems: 'center', justifyContent: 'center' },
  confirmDeleteText: { color: '#ffffff', fontSize: 13, fontWeight: '800' },
});
