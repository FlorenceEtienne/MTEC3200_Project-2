import AsyncStorage from '@react-native-async-storage/async-storage';

import type { EventCreator } from './sample-data';

const ACTIVITY_STORAGE_KEY = 'pocketshare.event-activity.v1';

export const EVENT_REPORT_REASONS = [
  'Incorrect event information',
  'Event cancelled or changed',
  'Inappropriate event content',
  'Other',
] as const;

export type EventReportReason = (typeof EVENT_REPORT_REASONS)[number];
export type EventReportStatus = 'new' | 'reviewed';

export type RecentEventView = {
  eventId: number;
  viewedAt: string;
};

export type EventReport = {
  id: string;
  eventId: number;
  eventTitle: string;
  organizerId: EventCreator;
  submittedBy: string;
  reason: EventReportReason;
  details: string;
  submittedAt: string;
  status: EventReportStatus;
};

type EventActivity = {
  savedEventIds: number[];
  recentViews: RecentEventView[];
  reports: EventReport[];
};

let activityQueue: Promise<unknown> = Promise.resolve();

function serializeActivityOperation<T>(operation: () => Promise<T>) {
  const result = activityQueue.then(operation);
  activityQueue = result.then(
    () => undefined,
    () => undefined
  );
  return result;
}

const emptyActivity = (): EventActivity => ({
  savedEventIds: [],
  recentViews: [],
  reports: [],
});

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isRecentEventView(value: unknown): value is RecentEventView {
  return (
    isRecord(value) &&
    typeof value.eventId === 'number' &&
    typeof value.viewedAt === 'string'
  );
}

function isEventReport(value: unknown): value is EventReport {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.eventId === 'number' &&
    typeof value.eventTitle === 'string' &&
    (value.organizerId === 'maya-rivera' || value.organizerId === 'other-organizer') &&
    typeof value.submittedBy === 'string' &&
    EVENT_REPORT_REASONS.includes(value.reason as EventReportReason) &&
    typeof value.details === 'string' &&
    typeof value.submittedAt === 'string' &&
    (value.status === 'new' || value.status === 'reviewed')
  );
}

function parseActivity(value: string): EventActivity {
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw new Error('Saved event activity could not be read. Please clear the app data and try again.');
  }

  if (
    !isRecord(parsed) ||
    !Array.isArray(parsed.savedEventIds) ||
    !parsed.savedEventIds.every((eventId) => typeof eventId === 'number') ||
    !Array.isArray(parsed.recentViews) ||
    !parsed.recentViews.every(isRecentEventView) ||
    !Array.isArray(parsed.reports) ||
    !parsed.reports.every(isEventReport)
  ) {
    throw new Error('Saved event activity has an invalid format.');
  }

  return {
    savedEventIds: parsed.savedEventIds,
    recentViews: parsed.recentViews,
    reports: parsed.reports,
  };
}

async function loadActivity(): Promise<EventActivity> {
  const storedActivity = await AsyncStorage.getItem(ACTIVITY_STORAGE_KEY);
  return storedActivity ? parseActivity(storedActivity) : emptyActivity();
}

async function saveActivity(activity: EventActivity) {
  await AsyncStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(activity));
}

export function loadSavedEventIds() {
  return serializeActivityOperation(async () => {
    const activity = await loadActivity();
    return [...activity.savedEventIds].reverse();
  });
}

export function isEventBookmarked(eventId: number) {
  return serializeActivityOperation(async () => {
    const activity = await loadActivity();
    return activity.savedEventIds.includes(eventId);
  });
}

export function toggleEventBookmark(eventId: number) {
  return serializeActivityOperation(async () => {
    const activity = await loadActivity();
    const isSaved = activity.savedEventIds.includes(eventId);
    activity.savedEventIds = isSaved
      ? activity.savedEventIds.filter((savedEventId) => savedEventId !== eventId)
      : [...activity.savedEventIds, eventId];
    await saveActivity(activity);
    return !isSaved;
  });
}

export function loadRecentEventIds() {
  return serializeActivityOperation(async () => {
    const activity = await loadActivity();
    return activity.recentViews.map((view) => view.eventId);
  });
}

export function recordRecentEventView(eventId: number) {
  return serializeActivityOperation(async () => {
    const activity = await loadActivity();
    activity.recentViews = [
      { eventId, viewedAt: new Date().toISOString() },
      ...activity.recentViews.filter((view) => view.eventId !== eventId),
    ];
    await saveActivity(activity);
  });
}

export function submitEventReport(input: {
  eventId: number;
  eventTitle: string;
  organizerId: EventCreator;
  submittedBy: string;
  reason: EventReportReason;
  details: string;
}) {
  return serializeActivityOperation(async () => {
    const activity = await loadActivity();
    const report: EventReport = {
      ...input,
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      details: input.details.trim(),
      submittedAt: new Date().toISOString(),
      status: 'new',
    };
    activity.reports = [report, ...activity.reports];
    await saveActivity(activity);
    return report;
  });
}

export function loadOrganizerEventReports(organizerId: EventCreator) {
  return serializeActivityOperation(async () => {
    const activity = await loadActivity();
    return activity.reports.filter((report) => report.organizerId === organizerId);
  });
}

export function markEventReportReviewed(reportId: string, organizerId: EventCreator) {
  return serializeActivityOperation(async () => {
    const activity = await loadActivity();
    const report = activity.reports.find(
      (item) => item.id === reportId && item.organizerId === organizerId
    );
    if (!report) throw new Error('This event report could not be found.');

    report.status = 'reviewed';
    await saveActivity(activity);
  });
}
