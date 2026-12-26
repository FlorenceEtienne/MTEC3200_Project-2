# PRD: PocketShare

## Summary

PocketShare is a mobile-first event discovery app that helps students and employees quickly find, understand, save, and share relevant campus or workplace events.

## Problem

**Problem statement:**

Students and employees miss relevant campus and workplace events because institutional announcements are buried in high-volume email channels, presented as dense text, or disconnected from peer networks. They need to retrieve the date, time, location, and event value quickly, often shortly before the event.

**How might we:**

How might we present concise, visually scannable event information and low-friction reminders and sharing tools so people can notice and act on relevant events without digging through crowded channels?

## Research

- **Participants:** 5 students or employees, with experience receiving campus or workplace announcements through email, flyers, social media, links, and in-person conversations.
- **Key findings:**
  - Email or Outlook is the primary source of institutional event information for most participants.
  - Participants notice events more easily when the title, date, time, location, and value are visually clear and concise.
  - People often revisit event information shortly before an event to confirm logistics or receive a reminder.
- **What surprised us:** Several participants described being able to find and share event information only through peers or repeated reminders, even when institutions believed they were broadcasting it widely.

Supporting files: interviews, synthesis, journey map, affinity wall, and comparative analysis in `docs/`.

## Users

**Attendee**

- **Who they are:** A student or employee looking for events that are relevant to their interests or schedule.
- **Goal:** Quickly decide whether to attend, retrieve logistics, save the event, and share it with peers.
- **Context:** On a phone, during short breaks or after receiving an email, flyer, QR code, or peer recommendation.

**Organizer**

- **Who they are:** A campus or workplace representative who publishes and manages events for an organization or department.
- **Goal:** Publish clear event details once and keep them accurate and easy to share.
- **Context:** On a phone or desktop while creating or updating event information.

## Platform

- **Platform:** Mobile-first native app, built with Expo and React Native.
- **Why:** The project research emphasizes quick mobile retrieval, QR code or link access, calendar saving, AirDrop, messaging, and social sharing. The existing app is an Expo project, and the wireframes are designed for a phone-sized interface.

## Core flow

The one flow that must work from start to finish.

1. The attendee opens PocketShare and browses an event feed.
2. The attendee opens an event card and reviews the title, date, time, location, category, and description.
3. The attendee saves the event to the device calendar or sets a reminder.
4. The attendee shares the event through a copyable link or downloadable flyer image.

## Screens

**Event feed**

- **User type:** Attendee
- **Purpose:** Surface relevant upcoming events in a scannable feed.
- **Elements:** Page title, category filters, weekly grouping, event cards, and account menu.
- **Main action:** Open an event.
- **Leads to:** Event details.

**Event details**

- **User type:** Attendee
- **Purpose:** Provide all essential event information at a glance.
- **Elements:** Title, date, time, location, category, description, event link or flyer, and attendance actions.
- **Main action:** Add the event to a calendar, set a reminder, or share it.
- **Leads to:** Calendar, reminder, or sharing flow.

**Create account / Log in**

- **User type:** Attendee or organizer
- **Purpose:** Identify the user and tailor account capabilities.
- **Elements:** Account type selection, name, campus email, and password.
- **Main action:** Create an account or log in.
- **Leads to:** Event feed for attendees or event management for organizers.

**Your events / Organizer dashboard**

- **User type:** Organizer
- **Purpose:** Let organizers manage events they have published.
- **Elements:** Published event cards, create event action, edit action, and delete action.
- **Main action:** Create or edit an event.
- **Leads to:** Event editor or delete confirmation.

**Event editor**

- **User type:** Organizer
- **Purpose:** Create or update event information.
- **Elements:** Title, date, time, location, category, description, flyer or image, and event link.
- **Main action:** Publish or save the event.
- **Leads to:** Organizer dashboard.

**Share event**

- **User type:** Attendee
- **Purpose:** Share event information through the user's preferred channel.
- **Elements:** Event summary, copyable link, and share or download options.
- **Main action:** Copy or share the event link.
- **Leads to:** The user's external sharing destination.

## Features

**Must-have (MVP):**

- Standardized, scannable event cards showing title, date, time, location, category, and key value or activities.
- Event detail screen with a clear logistics summary.
- One-click calendar export or device calendar integration.
- Optional day-before or morning-of reminders.
- Copyable event links and downloadable or shareable flyer images.
- Attendee account creation and login.
- Organizer account creation, login, event creation, editing, and deletion.
- Basic event feed and category browsing.

**Nice to have, but not MVP:**

- Personalized topic or interest filtering.
- Native social media formatting for Instagram and digital campus screens.
- Weekly digest mode.
- Event viewing counts or organizer reporting.

**Out of scope:**

- In-app messaging and public comment threads.
- User profiles or a full social networking experience.
- Paid registration, ticketing, and attendance hardware.
- Replacing institutional email or learning management systems.

## Data

- **Event:** Title, date, start time, location, category, description, flyer or image, optional external link, organizer, publication status, and timestamps.
- **User:** Name, campus email, password or authentication reference, account type, and optional interest preferences.
- **Reminder:** Event reference, reminder timing, delivery status, and user reference.
- **Share:** Event reference, share channel or copied-link action, and optional view count.

## Technical requirements

- Expo and React Native mobile application.
- Responsive layouts for supported iOS and Android device sizes.
- Authentication for attendee and organizer accounts.
- Persistent event and user data in a database or backend service.
- Calendar integration or `.ics` export for supported platforms.
- Local or push notification support for opt-in reminders.
- Image upload or storage for organizer-provided flyers.
- Copy-to-clipboard and native share-sheet support.
- Accessible text, controls, labels, and tap targets.

## Success criteria

- A person outside the team completes the core flow without help.
- An attendee can identify the date, time, location, and event value from an event card in under 10 seconds.
- An attendee can open an event and add it to the device calendar or set a reminder successfully.
- An attendee can copy or share an event link successfully.
- An organizer can create, publish, edit, and delete an event successfully.
- At least 4 of 5 usability test participants complete the core flow without assistance.

## Milestones

**Milestone 1: Home and event feed**

- **What gets built:** App shell, event feed, category filters, and event card layout.
- **Done when:** A user can open the app and browse published events by category.

**Milestone 2: Event details and account access**

- **What gets built:** Event detail screen, attendee and organizer account selection, and basic login or sign-up screens.
- **Done when:** A user can create or log in to an account and open an event to view its logistics.

**Milestone 3: Calendar, reminders, and sharing**

- **What gets built:** Calendar export or integration, opt-in reminders, copyable links, and native sharing.
- **Done when:** An attendee can save, remind, and share an event end to end.

**Milestone 4: Organizer event management**

- **What gets built:** Organizer dashboard, event editor, publish action, edit action, and delete confirmation.
- **Done when:** An organizer can create, update, and remove an event that appears in the attendee feed.

**Milestone 5: MVP validation**

- **What gets built:** Data persistence, final navigation, image and link handling, and usability fixes.
- **Done when:** Test participants outside the team complete the core flow and the MVP success criteria are met.

## Assumptions and risks

- **Riskiest assumption:** Busy students and employees will adopt a new event link or calendar workflow instead of continuing to ignore institutional announcements.
- Event information may remain fragmented across Outlook, posters, social media, and peer channels unless an organizer or institution supplies accurate data.
- Organizers may view creating another event entry as extra work unless publishing is fast and the benefits are clear.
- Some users may not opt in to notifications or may not have calendar integrations available on every device.
- Interest filtering must not hide potentially relevant events or become too complex for the MVP.

## Open questions

- Should the MVP use an existing institution database or require organizers to enter events manually? Yes. Mainly that of New York City College of Technology (CUNY).
- Should accounts use campus email verification, or is an external authentication provider sufficient? Only the campus email verification. For this prototype any email works.
- Which calendar and notification behavior should be supported on iOS and Android? Both iOS and Android.
- Should the app launch with curated sample events or require an organizer to seed the first feed? I would prefer requiring an organizer to seed the first feed because data will be added.
- How will organizers be approved and prevented from publishing duplicate or misleading events? There will be a waitlist or approval list where each organizer need to go through either the associated department, a student body governer, or other organizations' leaders.
