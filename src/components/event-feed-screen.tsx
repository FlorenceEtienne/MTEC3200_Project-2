import { SymbolView } from 'expo-symbols';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabInset, MaxContentWidth } from '@/constants/theme';
import { formatEventTime } from '../../lib/event-format';
import { sampleEvents, type EventCategory } from '../../lib/sample-data';

const categories = ['All events', 'Workshops', 'Gatherings', 'Social'];
const categoryByFilter: Record<string, EventCategory | null> = {
  'All events': null,
  Workshops: 'Workshop',
  Gatherings: 'Gathering',
  Social: 'Social',
};

const palette = {
  background: '#f7f6f0',
  surface: '#ffffff',
  ink: '#172c26',
  muted: '#65736d',
  line: '#d9dfd7',
  accent: '#d9f28a',
  accentDark: '#9fc94d',
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(`${date}T12:00:00`));
}

function formatMonthDay(date: string) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(
    new Date(`${date}T12:00:00`)
  );
}

function getCategoryIcon(category: EventCategory) {
  if (category === 'Workshop') return 'scissors';
  if (category === 'Social') return 'cup.and.saucer';
  return 'sparkles';
}

type EventFeedScreenProps = {
  attendeeName?: string;
  organizerName?: string;
  accountType?: 'attendee' | 'organizer';
};

export function EventFeedScreen({ attendeeName, organizerName, accountType }: EventFeedScreenProps) {
  const [activeCategory, setActiveCategory] = useState('All events');
  const [menuOpen, setMenuOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isOrganizer = accountType === 'organizer';
  const isGuest = !isOrganizer && !attendeeName;
  const profileName = isOrganizer
    ? organizerName?.trim() || 'Maya Rivera'
    : attendeeName?.trim() || 'Guest attendee';

  const filteredEvents = useMemo(() => {
    const category = categoryByFilter[activeCategory];
    return sampleEvents.filter(
      (event) => event.publicationStatus === 'published' && (!category || event.category === category)
    );
  }, [activeCategory]);

  const contentPadding = width >= MaxContentWidth ? (width - MaxContentWidth) / 2 : 20;

  function openEvent(eventId: number) {
    router.push({
      pathname: '/event/[id]',
      params: {
        id: String(eventId),
        ...(attendeeName ? { attendeeName } : {}),
        ...(isOrganizer ? { viewerType: 'organizer' } : {}),
        ...(organizerName ? { organizerName } : {}),
      },
    });
  }

  return (
    <View style={[styles.screen, { backgroundColor: palette.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.brandRow}>
          <View style={styles.brand}>
            <SymbolView
              tintColor={palette.ink}
              name={{ ios: 'ticket', android: 'confirmation_number', web: 'confirmation_number' }}
              size={20}
            />
            <Text style={styles.brandText}>PocketShare</Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open account menu"
            onPress={() => setMenuOpen(true)}
            style={({ pressed }) => [
              styles.menuButton,
              pressed && styles.pressed,
            ]}>
            <SymbolView
              tintColor={palette.ink}
              name={{ ios: 'line.3.horizontal', android: 'menu', web: 'menu' }}
              size={20}
            />
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: contentPadding,
            paddingBottom: insets.bottom + BottomTabInset + 24,
            maxWidth: width >= MaxContentWidth ? MaxContentWidth : width,
            alignSelf: 'center',
          },
        ]}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>
          {isOrganizer ? 'ORGANIZER / DISCOVER' : 'ATTENDEE / DISCOVER'}
        </Text>
        <Text style={styles.title}>Campus events</Text>
        <Text style={styles.subtitle}>
          Find something worth stepping out for.
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryRow}>
          {categories.map((category) => {
            const isActive = activeCategory === category;
            return (
              <Pressable
                key={category}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                onPress={() => setActiveCategory(category)}
                style={({ pressed }) => [
                  styles.categoryChip,
                  {
                    backgroundColor: isActive ? palette.ink : '#e8ece5',
                  },
                  pressed && styles.pressed,
                ]}>
                <Text
                  style={[
                    styles.categoryText,
                    { color: isActive ? '#ffffff' : palette.ink },
                  ]}>
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.weekHeader}>
          <Text style={styles.weekTitle}>THIS WEEK</Text>
          <Text style={styles.weekDate}>
            {filteredEvents.length > 0
              ? `${formatMonthDay(filteredEvents[0].date)} – ${formatMonthDay(filteredEvents[filteredEvents.length - 1].date)}`
              : ''}
          </Text>
        </View>

        {filteredEvents.map((event, index) => {
          const featured = index === 0;
          return (
            <Pressable
              key={event.id}
              accessibilityRole="button"
              accessibilityLabel={`Open ${event.title} event`}
              onPress={() => openEvent(event.id)}
              style={({ pressed }) => [
                styles.eventCard,
                featured ? styles.featuredCard : styles.compactCard,
                pressed && styles.pressed,
              ]}>
              {event.cardBackgroundUrl ? (
                <Image
                  source={{ uri: event.cardBackgroundUrl }}
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                />
              ) : null}
              {event.cardBackgroundUrl ? (
                <View style={styles.cardBackgroundOverlay} />
              ) : null}
              {featured ? (
                <View style={styles.featuredArtwork}>
                  {event.mediaType !== 'video' && event.mediaUrl ? (
                    <Image
                      source={{ uri: event.mediaUrl }}
                      style={StyleSheet.absoluteFill}
                      contentFit="cover"
                    />
                  ) : null}
                  {event.mediaType !== 'video' && event.mediaUrl ? (
                    <View style={styles.featuredMediaOverlay} />
                  ) : null}
                  <View style={styles.artGrid}>
                    {Array.from({ length: 6 }, (_, line) => (
                      <View
                        key={`grid-${line}`}
                        style={[
                          styles.gridLine,
                          line < 3
                            ? { left: `${25 + line * 25}%`, top: 0, bottom: 0, width: 1 }
                            : { top: `${25 + (line - 3) * 25}%`, left: 0, right: 0, height: 1 },
                        ]}
                      />
                    ))}
                  </View>
                  <View style={styles.artCopy}>
                    <Text style={styles.artOrganizer}>{event.organizer.toUpperCase()}</Text>
                    <Text style={styles.artTitle}>{event.title}</Text>
                    <Text style={styles.artVolume}>CAMPUS WORKSHOP</Text>
                  </View>
                  <SymbolView
                    tintColor="#294c39"
                    name={{ ios: 'asterisk', android: 'flare', web: 'flare' }}
                    size={80}
                    style={styles.artSymbol}
                  />
                </View>
              ) : (
                <View
                  style={[
                    styles.compactIcon,
                    { backgroundColor: event.category === 'Social' ? '#f7e6d8' : '#ebe5f6' },
                  ]}>
                  {event.mediaType === 'image' || event.mediaType === 'gif' ? (
                    <Image
                      source={{ uri: event.mediaUrl ?? event.flyerUrl ?? '' }}
                      style={styles.compactMediaPreview}
                      contentFit="cover"
                    />
                  ) : event.mediaType === 'video' ? (
                    <View style={styles.compactVideoPreview}>
                      <SymbolView
                        tintColor="#ffffff"
                        name={{ ios: 'play.circle.fill', android: 'play_circle', web: 'play_circle' }}
                        size={27}
                      />
                    </View>
                  ) : (
                    <SymbolView
                      tintColor={event.category === 'Social' ? '#965636' : '#665786'}
                      name={{
                        ios: getCategoryIcon(event.category),
                        android: event.category === 'Social' ? 'coffee' : 'auto_awesome',
                        web: event.category === 'Social' ? 'coffee' : 'auto_awesome',
                      }}
                      size={25}
                    />
                  )}
                </View>
              )}

              <View style={featured ? styles.featuredDetails : styles.compactDetails}>
                <View style={styles.eventHeadingRow}>
                  <View style={styles.eventHeading}>
                    <Text style={styles.eventCategory}>{event.category.toUpperCase()}</Text>
                    <Text style={featured ? styles.featuredEventTitle : styles.compactEventTitle}>
                      {event.title}
                    </Text>
                  </View>
                  {event.share && (
                    <View style={styles.views}>
                      <SymbolView
                        tintColor={palette.muted}
                        name={{ ios: 'eye', android: 'visibility', web: 'visibility' }}
                        size={13}
                      />
                      <Text style={styles.viewText}>{event.share.viewCount}</Text>
                    </View>
                  )}
                </View>
                <View style={styles.cardDetailRow}>
                  <SymbolView
                    tintColor={palette.muted}
                    name={{ ios: 'calendar', android: 'calendar_today', web: 'calendar_today' }}
                    size={13}
                  />
                  <Text style={styles.cardDetailText}>
                    {formatDate(event.date)}, {formatEventTime(event.startTime)}
                  </Text>
                </View>
                <View style={styles.cardDetailRow}>
                  <SymbolView
                    tintColor={palette.muted}
                    name={{ ios: 'mappin', android: 'location_on', web: 'location_on' }}
                    size={13}
                  />
                  <Text style={styles.cardDetailText}>{event.location}</Text>
                </View>
              </View>
            </Pressable>
          );
        })}
        {filteredEvents.length === 0 && (
          <Text style={styles.emptyMessage}>No events in this category yet.</Text>
        )}
      </ScrollView>

      {menuOpen && (
        <View style={styles.menuBackdrop}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close account menu"
            onPress={() => setMenuOpen(false)}
            style={styles.menuBackdropTapTarget}
          />
          <View style={styles.menuPanel}>
            <View style={styles.menuPanelHeader}>
              <Text style={styles.menuTitle}>Menu</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close menu"
                onPress={() => setMenuOpen(false)}
                style={styles.closeButton}>
                <Text style={styles.closeText}>×</Text>
              </Pressable>
            </View>

            <View style={styles.profileRow}>
              <View style={styles.profileIcon}>
                <SymbolView
                  tintColor={palette.ink}
                  name={{ ios: 'person', android: 'person', web: 'person' }}
                  size={18}
                />
              </View>
              <View>
                <Text style={styles.profileName}>
                  {profileName}
                </Text>
                <Text style={styles.profileType}>
                  {isOrganizer
                    ? 'Organizer account'
                    : attendeeName
                      ? 'Attendee account'
                      : 'Guest attendee'}
                </Text>
              </View>
            </View>

            {!isGuest ? (
              <>
                <Text style={styles.menuSection}>YOUR ACTIVITY</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Recently viewed events"
                  onPress={() => {
                    setMenuOpen(false);
                    router.push({
                      pathname: '/events/recent',
                      params: isOrganizer
                        ? { viewerType: 'organizer' }
                        : attendeeName
                          ? { attendeeName }
                          : {},
                    } as never);
                  }}
                  style={styles.menuItem}>
                  <SymbolView
                    tintColor={palette.ink}
                    name={{ ios: 'clock.arrow.circlepath', android: 'history', web: 'history' }}
                    size={17}
                  />
                  <Text style={styles.menuItemText}>Recently viewed</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={isOrganizer ? 'Your events' : 'Saved events'}
                  onPress={() => {
                    setMenuOpen(false);
                    if (isOrganizer) {
                      router.push({
                        pathname: '/organizer/events',
                        params: organizerName ? { name: organizerName } : {},
                      } as never);
                      return;
                    }
                    router.push({
                      pathname: '/events/saved',
                      params: attendeeName ? { attendeeName } : {},
                    } as never);
                  }}
                  style={[styles.menuItem, styles.menuItemSecondary]}>
                  <SymbolView
                    tintColor={palette.ink}
                    name={{
                      ios: isOrganizer ? 'calendar' : 'bookmark',
                      android: isOrganizer ? 'calendar_today' : 'bookmark',
                      web: isOrganizer ? 'calendar_today' : 'bookmark',
                    }}
                    size={17}
                  />
                  <Text style={styles.menuItemText}>
                    {isOrganizer ? 'Your events' : 'Saved events'}
                  </Text>
                </Pressable>
              </>
            ) : null}

            <Text style={styles.menuSection}>ACCOUNT</Text>
            {isOrganizer || attendeeName ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Log out"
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
            ) : (
              <>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Create account"
                  onPress={() => {
                    setMenuOpen(false);
                    router.push({ pathname: '/account', params: { intent: 'signup' } } as never);
                  }}
                  style={styles.menuItem}>
                  <SymbolView
                    tintColor={palette.ink}
                    name={{ ios: 'person.badge.plus', android: 'person_add', web: 'person_add' }}
                    size={17}
                  />
                  <Text style={styles.menuItemText}>Create account</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Log in"
                  onPress={() => {
                    setMenuOpen(false);
                    router.push({ pathname: '/account', params: { intent: 'login' } } as never);
                  }}
                  style={[styles.menuItem, styles.menuItemSecondary]}>
                  <SymbolView
                    tintColor={palette.ink}
                    name={{ ios: 'arrow.right.circle', android: 'login', web: 'login' }}
                    size={17}
                  />
                  <Text style={styles.menuItemText}>Log in</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    height: 96,
    paddingHorizontal: 20,
    justifyContent: 'flex-end',
  },
  brandRow: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandText: {
    color: palette.ink,
    fontSize: 20,
    fontWeight: '800',
  },
  menuButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#e8ece5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    width: '100%',
    paddingTop: 22,
  },
  eyebrow: {
    color: palette.muted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 7,
  },
  title: {
    color: palette.ink,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '800',
  },
  subtitle: {
    color: palette.muted,
    fontSize: 14,
    marginTop: 4,
  },
  categoryRow: {
    gap: 8,
    paddingTop: 18,
    paddingBottom: 18,
  },
  categoryChip: {
    height: 34,
    paddingHorizontal: 12,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '700',
  },
  weekHeader: {
    height: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  weekTitle: {
    color: palette.muted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  weekDate: {
    color: palette.muted,
    fontSize: 12,
  },
  eventCard: {
    backgroundColor: palette.surface,
    borderColor: palette.line,
    borderRadius: 13,
    borderWidth: 1,
    marginTop: 12,
    overflow: 'hidden',
  },
  featuredCard: {},
  compactCard: {
    minHeight: 96,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  featuredArtwork: {
    minHeight: 148,
    backgroundColor: palette.accent,
    padding: 14,
    overflow: 'hidden',
    justifyContent: 'space-between',
    zIndex: 2,
  },
  cardBackgroundOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(247, 246, 240, 0.42)',
    zIndex: 1,
  },
  featuredMediaOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(23, 44, 38, 0.28)',
  },
  artGrid: {
    ...StyleSheet.absoluteFill,
    opacity: 0.24,
  },
  gridLine: {
    position: 'absolute',
    backgroundColor: '#7eac43',
  },
  artCopy: {
    zIndex: 1,
    maxWidth: '70%',
  },
  artOrganizer: {
    color: palette.ink,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  artTitle: {
    color: palette.ink,
    fontSize: 26,
    lineHeight: 29,
    fontWeight: '900',
    marginTop: 12,
  },
  artVolume: {
    color: palette.ink,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 8,
  },
  artSymbol: {
    position: 'absolute',
    right: 18,
    top: 28,
  },
  featuredDetails: {
    padding: 13,
    zIndex: 2,
  },
  compactDetails: {
    flex: 1,
    minHeight: 74,
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    zIndex: 2,
  },
  compactIcon: {
    width: 46,
    height: 46,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
    zIndex: 2,
    overflow: 'hidden',
  },
  compactMediaPreview: {
    width: 46,
    height: 46,
  },
  compactVideoPreview: {
    width: 46,
    height: 46,
    backgroundColor: '#665786',
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventHeadingRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  eventHeading: {
    flex: 1,
  },
  eventCategory: {
    color: palette.muted,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  featuredEventTitle: {
    color: palette.ink,
    fontSize: 19,
    lineHeight: 23,
    fontWeight: '800',
    marginTop: 3,
  },
  compactEventTitle: {
    color: palette.ink,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '800',
    marginTop: 2,
  },
  views: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 8,
  },
  viewText: {
    color: palette.muted,
    fontSize: 11,
  },
  cardDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 5,
  },
  cardDetailText: {
    color: palette.muted,
    fontSize: 11,
  },
  emptyMessage: {
    color: palette.muted,
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 32,
  },
  pressed: {
    opacity: 0.72,
  },
  menuBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(23, 32, 42, 0.24)',
    alignItems: 'flex-end',
  },
  menuBackdropTapTarget: {
    ...StyleSheet.absoluteFill,
  },
  menuPanel: {
    width: '76%',
    height: '100%',
    paddingTop: 24,
    paddingHorizontal: 18,
    backgroundColor: palette.background,
  },
  menuPanelHeader: {
    height: 48,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  menuTitle: {
    color: palette.ink,
    fontSize: 24,
    fontWeight: '800',
  },
  closeButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: palette.ink,
    fontSize: 28,
  },
  profileRow: {
    height: 74,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  profileIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#e8ece5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileName: {
    color: palette.ink,
    fontSize: 14,
    fontWeight: '800',
  },
  profileType: {
    color: palette.muted,
    fontSize: 12,
  },
  menuSection: {
    color: palette.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginTop: 12,
    marginBottom: 8,
  },
  menuItem: {
    height: 44,
    borderRadius: 9,
    backgroundColor: palette.accent,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 12,
  },
  menuItemSecondary: {
    marginTop: 8,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.line,
  },
  menuItemText: {
    color: palette.ink,
    fontSize: 13,
    fontWeight: '800',
  },
  logoutButton: {
    position: 'absolute',
    bottom: 32,
    left: 18,
    right: 18,
    height: 44,
    borderRadius: 9,
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 12,
  },
  logoutText: {
    color: '#b44545',
    fontSize: 13,
    fontWeight: '800',
  },
});
