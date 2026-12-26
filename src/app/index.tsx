import { SymbolView } from 'expo-symbols';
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
import { useTheme } from '@/hooks/use-theme';

type EventCategory = 'Workshop' | 'Gathering' | 'Social';

type CampusEvent = {
  id: number;
  title: string;
  date: string;
  time: string;
  location: string;
  category: EventCategory;
  views: number;
  accent: string;
};

const categories = ['All events', 'Workshops', 'Gatherings', 'Social'];

const campusEvents: CampusEvent[] = [
  {
    id: 1,
    title: 'Cut. Paste. Create.',
    date: 'Mar 11',
    time: '4:00 PM',
    location: 'Namm Hall',
    category: 'Workshop',
    views: 128,
    accent: '#d9ee8b',
  },
  {
    id: 2,
    title: 'Courtyard Coffee',
    date: 'Fri, Mar 12',
    time: '10:00 AM',
    location: 'Library Quad',
    category: 'Social',
    views: 88,
    accent: '#ececec',
  },
  {
    id: 3,
    title: 'Film on the Lawn',
    date: 'Sat, Mar 13',
    time: '7:30 PM',
    location: 'Arts Lawn',
    category: 'Gathering',
    views: 203,
    accent: '#ececec',
  },
];

export default function HomeScreen() {
  const [activeCategory, setActiveCategory] = useState('All events');
  const [menuOpen, setMenuOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const theme = useTheme();

  const filteredEvents = useMemo(() => {
    if (activeCategory === 'All events') return campusEvents;
    const category = activeCategory.replace(/s$/, '') as EventCategory;
    return campusEvents.filter((event) => event.category === category);
  }, [activeCategory]);

  const contentPadding = width >= MaxContentWidth ? (width - MaxContentWidth) / 2 : 20;

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.brandRow}>
          <View style={styles.brand}>
            <SymbolView
              tintColor={theme.text}
              name={{ ios: 'ticket', android: 'confirmation_number', web: 'confirmation_number' }}
              size={20}
            />
            <Text style={[styles.brandText, { color: theme.text }]}>campusloop</Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open account menu"
            onPress={() => setMenuOpen(true)}
            style={({ pressed }) => [
              styles.menuButton,
              { backgroundColor: theme.backgroundElement },
              pressed && styles.pressed,
            ]}>
            <Text style={[styles.menuIcon, { color: theme.text }]}>☰</Text>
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
        <Text style={[styles.eyebrow, { color: theme.textSecondary }]}>ATTENDEE / DISCOVER</Text>
        <Text style={[styles.title, { color: theme.text }]}>Campus events</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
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
                    backgroundColor: isActive ? '#d9ee8b' : theme.backgroundElement,
                  },
                  pressed && styles.pressed,
                ]}>
                <Text
                  style={[
                    styles.categoryText,
                    { color: isActive ? '#17202a' : theme.textSecondary },
                  ]}>
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.weekHeader}>
          <Text style={[styles.weekTitle, { color: theme.text }]}>THIS WEEK</Text>
          <Text style={[styles.weekDate, { color: theme.textSecondary }]}>Mar 11–13</Text>
        </View>

        {filteredEvents.map((event) => (
          <Pressable
            key={event.id}
            accessibilityRole="button"
            accessibilityLabel={`Open ${event.title} event`}
            onPress={() => {}}
            style={({ pressed }) => [
              styles.eventCard,
              {
                backgroundColor: event.accent,
                borderColor: event.accent === '#ececec' ? theme.backgroundSelected : event.accent,
              },
              pressed && styles.pressed,
            ]}>
            <View style={styles.cardHeader}>
              <Text style={styles.eventCategory}>{event.category.toUpperCase()}</Text>
              <View style={styles.views}>
                <SymbolView
                  tintColor="#637080"
                  name={{ ios: 'eye', android: 'visibility', web: 'visibility' }}
                  size={13}
                />
                <Text style={styles.viewText}>{event.views}</Text>
              </View>
            </View>

            <Text style={styles.eventTitle}>{event.title}</Text>

            <View style={styles.cardDetailRow}>
              <SymbolView
                tintColor="#637080"
                name={{ ios: 'calendar', android: 'calendar_today', web: 'calendar_today' }}
                size={14}
              />
              <Text style={styles.cardDetailText}>
                {event.date}, {event.time}
              </Text>
            </View>

            <View style={styles.cardDetailRow}>
              <SymbolView
                tintColor="#637080"
                name={{ ios: 'mappin', android: 'location_on', web: 'location_on' }}
                size={14}
              />
              <Text style={styles.cardDetailText}>{event.location}</Text>
            </View>

            {event.title === 'Cut. Paste. Create.' && (
              <View style={styles.cardMark} />
            )}
          </Pressable>
        ))}
      </ScrollView>

      {menuOpen && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close account menu"
          onPress={() => setMenuOpen(false)}
          style={styles.menuBackdrop}>
          <Pressable
            accessibilityRole="menu"
            onPress={(event) => event.stopPropagation()}
            style={[styles.menuPanel, { backgroundColor: theme.background }]}>
            <View style={styles.menuPanelHeader}>
              <Text style={[styles.menuTitle, { color: theme.text }]}>Menu</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close menu"
                onPress={() => setMenuOpen(false)}
                style={styles.closeButton}>
                <Text style={[styles.closeText, { color: theme.text }]}>×</Text>
              </Pressable>
            </View>

            <View style={styles.profileRow}>
              <View style={styles.profileIcon}>
                <SymbolView
                  tintColor="#6d7580"
                  name={{ ios: 'person', android: 'person', web: 'person' }}
                  size={18}
                />
              </View>
              <View>
                <Text style={[styles.profileName, { color: theme.text }]}>Leo Santos</Text>
                <Text style={[styles.profileType, { color: theme.textSecondary }]}>
                  Attendee account
                </Text>
              </View>
            </View>

            <Text style={[styles.menuSection, { color: theme.textSecondary }]}>WORKSPACE</Text>
            <Pressable style={[styles.menuItem, { backgroundColor: '#d9ee8b' }]}>
              <SymbolView
                tintColor="#1f2933"
                name={{ ios: 'ticket', android: 'confirmation_number', web: 'confirmation_number' }}
                size={17}
              />
              <Text style={styles.menuItemText}>Campus events</Text>
            </Pressable>
          </Pressable>
        </Pressable>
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
    borderBottomWidth: 1,
    borderBottomColor: '#eceef0',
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
    fontSize: 20,
    fontWeight: '800',
  },
  menuButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuIcon: {
    fontSize: 22,
    lineHeight: 22,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    width: '100%',
    paddingTop: 22,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 7,
  },
  title: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '800',
  },
  subtitle: {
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
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  weekDate: {
    fontSize: 12,
  },
  eventCard: {
    minHeight: 154,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 10,
    padding: 14,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  eventCategory: {
    color: '#637080',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  views: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewText: {
    color: '#637080',
    fontSize: 11,
  },
  eventTitle: {
    color: '#17202a',
    fontSize: 24,
    lineHeight: 28,
    fontWeight: '800',
    maxWidth: '72%',
    marginTop: 12,
  },
  cardDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 7,
  },
  cardDetailText: {
    color: '#637080',
    fontSize: 12,
  },
  cardMark: {
    position: 'absolute',
    right: 28,
    top: 22,
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 14,
    borderColor: '#9bc65b',
    transform: [{ rotate: '18deg' }],
  },
  pressed: {
    opacity: 0.72,
  },
  menuBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(23, 32, 42, 0.24)',
    alignItems: 'flex-end',
  },
  menuPanel: {
    width: '76%',
    height: '100%',
    paddingTop: 24,
    paddingHorizontal: 18,
  },
  menuPanelHeader: {
    height: 48,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  menuTitle: {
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
    backgroundColor: '#f0f1f3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileName: {
    fontSize: 14,
    fontWeight: '800',
  },
  profileType: {
    fontSize: 12,
  },
  menuSection: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginTop: 12,
    marginBottom: 8,
  },
  menuItem: {
    height: 44,
    borderRadius: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 12,
  },
  menuItemText: {
    color: '#17202a',
    fontSize: 13,
    fontWeight: '800',
  },
});
