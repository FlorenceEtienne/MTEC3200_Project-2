import { SymbolView } from 'expo-symbols';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabInset } from '@/constants/theme';
import { isValidEventTime } from '../../../lib/event-format';
import { sampleEvents, type EventCategory, type EventMediaType } from '../../../lib/sample-data';
import { addPersistedEvent, updatePersistedEvent } from '../../../lib/event-store';

const palette = {
  background: '#f7f6f0',
  surface: '#ffffff',
  ink: '#172c26',
  muted: '#65736d',
  line: '#d9dfd7',
};

const categories: EventCategory[] = ['Workshop', 'Gathering', 'Social'];

export default function EventEditorScreen() {
  const { id, organizerName } = useLocalSearchParams<{ id?: string; organizerName?: string }>();
  const resolvedOrganizerName = organizerName?.trim() || 'Maya Rivera';
  const existingEvent = useMemo(
    () => sampleEvents.find((event) => event.id === Number(id)),
    [id]
  );
  const isEditing = Boolean(existingEvent);
  const insets = useSafeAreaInsets();

  const [title, setTitle] = useState(existingEvent?.title ?? '');
  const [date, setDate] = useState(existingEvent?.date ?? '');
  const [time, setTime] = useState(existingEvent?.startTime ?? '');
  const [timeError, setTimeError] = useState('');
  const [location, setLocation] = useState(existingEvent?.location ?? '');
  const [category, setCategory] = useState<EventCategory>(existingEvent?.category ?? 'Workshop');
  const [description, setDescription] = useState(existingEvent?.description ?? '');
  const [mediaType, setMediaType] = useState<EventMediaType | null>(existingEvent?.mediaType ?? null);
  const [mediaUrl, setMediaUrl] = useState(existingEvent?.mediaUrl ?? existingEvent?.flyerUrl ?? '');
  const [cardBackgroundUrl, setCardBackgroundUrl] = useState(existingEvent?.cardBackgroundUrl ?? '');
  const [detailBackgroundUrl, setDetailBackgroundUrl] = useState(existingEvent?.detailBackgroundUrl ?? '');
  const [externalLink, setExternalLink] = useState(existingEvent?.externalLink ?? '');

  function saveEvent() {
    if (!title.trim() || !date.trim() || !time.trim() || !location.trim()) return;
    if (!isValidEventTime(time)) {
      setTimeError('Enter a valid time in 24-hour HH:MM format.');
      return;
    }
    setTimeError('');

    if (existingEvent) {
      updatePersistedEvent(existingEvent.id, {
        title: title.trim(),
        date: date.trim(),
        startTime: time.trim(),
        location: location.trim(),
        category,
        description: description.trim(),
        flyerUrl: mediaType !== 'video' ? mediaUrl.trim() || null : existingEvent.flyerUrl,
        mediaType,
        mediaUrl: mediaUrl.trim() || null,
        cardBackgroundUrl: cardBackgroundUrl.trim() || null,
        detailBackgroundUrl: detailBackgroundUrl.trim() || null,
        externalLink: externalLink.trim() || null,
        updatedAt: new Date().toISOString(),
      });
    } else {
      const nextId = sampleEvents.reduce((maximum, event) => Math.max(maximum, event.id), 0) + 1;
      const now = new Date().toISOString();
      addPersistedEvent({
        id: nextId,
        title: title.trim(),
        date: date.trim(),
        startTime: time.trim(),
        location: location.trim(),
        category,
        description: description.trim(),
        flyerUrl: mediaType !== 'video' ? mediaUrl.trim() || null : null,
        mediaType,
        mediaUrl: mediaUrl.trim() || null,
        cardBackgroundUrl: cardBackgroundUrl.trim() || null,
        detailBackgroundUrl: detailBackgroundUrl.trim() || null,
        externalLink: externalLink.trim() || null,
        organizer: resolvedOrganizerName,
        createdBy: 'maya-rivera',
        publicationStatus: 'published',
        createdAt: now,
        updatedAt: now,
        done: false,
        reminder: null,
        share: null,
      });
    }
    router.replace({
      pathname: '/organizer/events',
      params: { name: resolvedOrganizerName },
    } as never);
  }

  return (
    <View style={[styles.screen, { backgroundColor: palette.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to your events"
          onPress={() => router.back()}
          style={styles.backButton}>
          <SymbolView
            tintColor={palette.ink}
            name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
            size={21}
          />
        </Pressable>
        <Text style={styles.headerTitle}>{isEditing ? 'Event editor' : 'Event editor'}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + BottomTabInset + 24 },
        ]}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>ORGANIZER / EVENT EDITOR</Text>
        <Text style={styles.title}>{isEditing ? 'Edit event' : 'Create event'}</Text>
        <Text style={styles.subtitle}>
          {isEditing
            ? 'Update the details shown in the events feed.'
            : 'Add the details attendees need at a glance.'}
        </Text>

        <View style={styles.field}>
          <Text style={styles.label}>Event title</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="e.g., The Zine Lab"
            placeholderTextColor="#9aa1a9"
            style={styles.input}
          />
        </View>

        <View style={styles.twoColumns}>
          <View style={[styles.field, styles.column]}>
            <Text style={styles.label}>Date</Text>
            <TextInput
              value={date}
              onChangeText={setDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#9aa1a9"
              style={styles.input}
            />
          </View>
          <View style={[styles.field, styles.column]}>
            <Text style={styles.label}>Time</Text>
            <TextInput
              value={time}
              onChangeText={setTime}
              placeholder="16:00"
              placeholderTextColor="#9aa1a9"
              style={styles.input}
            />
            {timeError ? (
              <Text accessibilityLiveRegion="polite" style={styles.validationError}>
                {timeError}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Location</Text>
          <TextInput
            value={location}
            onChangeText={setLocation}
            placeholder="e.g., Arts Studio"
            placeholderTextColor="#9aa1a9"
            style={styles.input}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Category</Text>
          <View style={styles.categoryRow}>
            {categories.map((item) => (
              <Pressable
                key={item}
                accessibilityRole="button"
                accessibilityState={{ selected: category === item }}
                onPress={() => setCategory(item)}
                style={[
                  styles.categoryButton,
                  category === item && styles.categoryButtonSelected,
                ]}>
                <Text
                  style={[
                    styles.categoryText,
                    category === item && styles.categoryTextSelected,
                  ]}>
                  {item}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="What can attendees expect?"
            placeholderTextColor="#9aa1a9"
            multiline
            textAlignVertical="top"
            style={[styles.input, styles.descriptionInput]}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Media type (optional)</Text>
          <View style={styles.categoryRow}>
            {([
              ['image', 'Image'],
              ['gif', 'GIF'],
              ['video', 'Video'],
            ] as const).map(([value, label]) => (
              <Pressable
                key={value}
                accessibilityRole="button"
                accessibilityState={{ selected: mediaType === value }}
                onPress={() => setMediaType(mediaType === value ? null : value)}
                style={[
                  styles.categoryButton,
                  mediaType === value && styles.categoryButtonSelected,
                ]}>
                <Text
                  style={[
                    styles.categoryText,
                    mediaType === value && styles.categoryTextSelected,
                  ]}>
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Image, GIF, or video link (optional)</Text>
          <TextInput
            value={mediaUrl}
            onChangeText={setMediaUrl}
            placeholder="https://"
            placeholderTextColor="#9aa1a9"
            autoCapitalize="none"
            keyboardType="url"
            style={styles.input}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Event card background link (optional)</Text>
          <TextInput
            value={cardBackgroundUrl}
            onChangeText={setCardBackgroundUrl}
            placeholder="https://"
            placeholderTextColor="#9aa1a9"
            autoCapitalize="none"
            keyboardType="url"
            style={styles.input}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Event details background link (optional)</Text>
          <TextInput
            value={detailBackgroundUrl}
            onChangeText={setDetailBackgroundUrl}
            placeholder="https://"
            placeholderTextColor="#9aa1a9"
            autoCapitalize="none"
            keyboardType="url"
            style={styles.input}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Event link (optional)</Text>
          <TextInput
            value={externalLink ?? ''}
            onChangeText={setExternalLink}
            placeholder="https://"
            placeholderTextColor="#9aa1a9"
            autoCapitalize="none"
            keyboardType="url"
            style={styles.input}
          />
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={saveEvent}
          style={styles.saveButton}>
          <SymbolView
            tintColor="#ffffff"
            name={{ ios: 'plus', android: 'add', web: 'add' }}
            size={17}
          />
          <Text style={styles.saveText}>
            {isEditing ? 'Save changes' : 'Publish event'}
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { height: 96, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  backButton: { width: 38, height: 54, alignItems: 'flex-start', justifyContent: 'center' },
  headerTitle: { color: palette.ink, fontSize: 16, fontWeight: '800', height: 54, textAlignVertical: 'center' },
  headerSpacer: { width: 38 },
  content: { width: '100%', maxWidth: 800, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 22 },
  eyebrow: { color: palette.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  title: { color: palette.ink, fontSize: 32, lineHeight: 38, fontWeight: '800', marginTop: 7 },
  subtitle: { color: palette.muted, fontSize: 14, marginTop: 4, marginBottom: 8 },
  field: { marginTop: 14 },
  label: { color: palette.ink, fontSize: 12, fontWeight: '700', marginBottom: 7 },
  validationError: { color: '#b42318', fontSize: 12, marginTop: 6 },
  input: { height: 50, borderWidth: 1, borderColor: palette.line, borderRadius: 9, backgroundColor: palette.surface, paddingHorizontal: 14, color: palette.ink, fontSize: 15 },
  twoColumns: { flexDirection: 'row', gap: 10 },
  column: { flex: 1 },
  categoryRow: { flexDirection: 'row', gap: 8 },
  categoryButton: { flex: 1, height: 42, borderWidth: 1, borderColor: palette.line, borderRadius: 8, backgroundColor: palette.surface, alignItems: 'center', justifyContent: 'center' },
  categoryButtonSelected: { backgroundColor: palette.ink, borderColor: palette.ink },
  categoryText: { color: palette.ink, fontSize: 12, fontWeight: '700' },
  categoryTextSelected: { color: '#ffffff' },
  descriptionInput: { height: 82, paddingTop: 12 },
  saveButton: { height: 52, borderRadius: 10, backgroundColor: palette.ink, marginTop: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  saveText: { color: '#ffffff', fontSize: 15, fontWeight: '800' },
});
