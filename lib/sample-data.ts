export type EventCategory = 'Workshop' | 'Gathering' | 'Social';
export type PublicationStatus = 'draft' | 'published';
export type ReminderTiming = 'day-before' | 'morning-of';
export type EventCreator = 'maya-rivera' | 'other-organizer';
export type EventMediaType = 'image' | 'gif' | 'video';

export type Reminder = {
  /** Identifies the event that will trigger the reminder. */
  eventId: number;
  /** Controls whether the reminder is sent the day before or the morning of the event. */
  timing: ReminderTiming;
};

export type Share = {
  /** Identifies the event being shared. */
  eventId: number;
  /** Records how the user shared the event. */
  channel: 'copy-link' | 'share-sheet';
  /** Counts views reached through this sharing activity. */
  viewCount: number;
};

export type SampleEvent = {
  /** A unique identifier used to reference this event in reminders and shares. */
  id: number;
  /** A short, scannable name that helps attendees identify the event quickly. */
  title: string;
  /** The event date shown in the app. */
  date: string;
  /** The event's starting time in 24-hour format. */
  startTime: string;
  /** The on-campus location where attendees should go. */
  location: string;
  /** Groups the event so attendees can browse or filter the feed. */
  category: EventCategory;
  /** A concise explanation of the event's activities and value. */
  description: string;
  /** An optional flyer or image URL for the event card and sharing. */
  flyerUrl: string | null;
  /** The type of optional media shown with the event. */
  mediaType: EventMediaType | null;
  /** A URL for optional event media, including an image, GIF, or video. */
  mediaUrl: string | null;
  /** An optional themed background image URL used on event cards. */
  cardBackgroundUrl: string | null;
  /** An optional themed background image URL used on event details. */
  detailBackgroundUrl: string | null;
  /** An optional external registration or information link. */
  externalLink: string | null;
  /** The approved campus organization or department publishing the event. */
  organizer: string;
  /** Identifies whether the signed-in organizer or another organizer created the event. */
  createdBy: EventCreator;
  /** Controls whether the event is visible in the attendee feed. */
  publicationStatus: PublicationStatus;
  /** Records when the organizer first created the event record. */
  createdAt: string;
  /** Records when the organizer most recently updated the event record. */
  updatedAt: string;
  /** Tracks whether the attendee's event task is complete. */
  done: boolean;
  /** An optional reminder preference for the attendee. */
  reminder: Reminder | null;
  /** Optional sharing activity associated with the attendee. */
  share: Share | null;
};

export const sampleEvents: SampleEvent[] = [
  {
    id: 1,
    title: 'Cut. Paste. Create.',
    date: '2027-03-11',
    startTime: '16:00',
    location: 'Namm Hall, Room 104',
    category: 'Workshop',
    description:
      'Learn basic zine-making, make a mini publication, and meet peers interested in design.',
    flyerUrl: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=85',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=85',
    cardBackgroundUrl: null,
    detailBackgroundUrl: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1400&q=85',
    externalLink: null,
    organizer: 'City Tech Art and Design Club',
    createdBy: 'maya-rivera',
    publicationStatus: 'published',
    createdAt: '2027-02-20T14:30:00-05:00',
    updatedAt: '2027-03-08T09:15:00-05:00',
    done: true,
    reminder: { eventId: 1, timing: 'morning-of' },
    share: { eventId: 1, channel: 'copy-link', viewCount: 128 },
  },
  {
    id: 2,
    title: 'Courtyard Coffee',
    date: '2027-03-12',
    startTime: '10:00',
    location: 'Library Quad',
    category: 'Social',
    description:
      'Drop in for free coffee, casual conversation, and a chance to connect with students across majors.',
    flyerUrl: 'https://media.giphy.com/media/26BRv0ThflsHCqDrG/giphy.gif',
    mediaType: 'gif',
    mediaUrl: 'https://media.giphy.com/media/26BRv0ThflsHCqDrG/giphy.gif',
    cardBackgroundUrl: null,
    detailBackgroundUrl: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1400&q=85',
    externalLink: null,
    organizer: 'Student Life Office',
    createdBy: 'other-organizer',
    publicationStatus: 'published',
    createdAt: '2027-02-22T11:00:00-05:00',
    updatedAt: '2027-03-09T13:45:00-05:00',
    done: false,
    reminder: { eventId: 2, timing: 'day-before' },
    share: { eventId: 2, channel: 'share-sheet', viewCount: 88 },
  },
  {
    id: 3,
    title: 'Film on the Lawn',
    date: '2027-03-13',
    startTime: '19:30',
    location: 'Arts Lawn',
    category: 'Gathering',
    description:
      'Watch an independent short-film showcase outdoors and join a short discussion after the screening.',
    flyerUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    mediaType: 'video',
    mediaUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    cardBackgroundUrl: null,
    detailBackgroundUrl: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1400&q=85',
    externalLink: 'https://example.org/city-tech-film-night',
    organizer: 'Campus Film Society',
    createdBy: 'other-organizer',
    publicationStatus: 'published',
    createdAt: '2027-02-25T16:20:00-05:00',
    updatedAt: '2027-03-10T10:05:00-05:00',
    done: false,
    reminder: null,
    share: { eventId: 3, channel: 'share-sheet', viewCount: 203 },
  },
];
