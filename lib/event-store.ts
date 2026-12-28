import AsyncStorage from '@react-native-async-storage/async-storage';

import { sampleEvents, type SampleEvent } from './sample-data';

const EVENTS_STORAGE_KEY = 'pocketshare.events.v1';

export async function loadPersistedEvents() {
  try {
    const storedEvents = await AsyncStorage.getItem(EVENTS_STORAGE_KEY);
    if (!storedEvents) return;

    const parsedEvents = JSON.parse(storedEvents) as SampleEvent[];
    if (!Array.isArray(parsedEvents)) return;

    const mergedEvents = parsedEvents.map((storedEvent) => {
      const curatedEvent = sampleEvents.find((event) => event.id === storedEvent.id);
      if (!curatedEvent) return storedEvent;

      return {
        ...curatedEvent,
        ...storedEvent,
        cardBackgroundUrl: null,
        detailBackgroundUrl: storedEvent.detailBackgroundUrl || curatedEvent.detailBackgroundUrl,
      };
    });

    sampleEvents.splice(0, sampleEvents.length, ...mergedEvents);
  } catch {
    // Keep the curated sample data when persisted data is unavailable or invalid.
  }
}

export async function savePersistedEvents() {
  try {
    await AsyncStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(sampleEvents));
  } catch {
    // The in-memory app remains usable if device storage is temporarily unavailable.
  }
}

export function updatePersistedEvent(eventId: number, updates: Partial<SampleEvent>) {
  const eventIndex = sampleEvents.findIndex((event) => event.id === eventId);
  if (eventIndex < 0) return;

  sampleEvents[eventIndex] = { ...sampleEvents[eventIndex], ...updates };
  void savePersistedEvents();
}

export function deletePersistedEvent(eventId: number) {
  const eventIndex = sampleEvents.findIndex((event) => event.id === eventId);
  if (eventIndex < 0) return;

  sampleEvents.splice(eventIndex, 1);
  void savePersistedEvents();
}

export function addPersistedEvent(event: SampleEvent) {
  sampleEvents.push(event);
  void savePersistedEvents();
}
