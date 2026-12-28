# Progress

## 2026-12-26

- Built the PocketShare home and event feed screen in `src/app/index.tsx`.
- Added interactive category filters, a menu panel, weekly grouping, and scannable event cards.
- Added three typed PocketShare sample event records in `lib/sample-data.ts`, including reminder and sharing examples and completed/incomplete task fields.
- Updated the milestone 1 home feed in `src/app/index.tsx` to use `lib/sample-data.ts` and the wireframe-style card layout.
- Built milestone 2 event detail and account access screens in `src/app/event/[id].tsx` and `src/app/account.tsx`, with navigation from the feed and menu.
- Refined milestone 1 and 2 home, event detail, and account layouts to follow both PocketShare wireframes, including flyer-like featured artwork, compact event cards, and the warm cream/forest/lime visual system.
- Removed Expo starter branding from the web tab bar and repositioned it below the app content so it no longer overlays the PocketShare header.
- Moved event and account routes outside the tab navigator so event cards and account actions can navigate to them; added visible account-type selection with separate Create account and Log in actions.

## 2026-12-27

- Added persisted account names for attendee and organizer sign-ups and logins, and propagated organizer names through menus, event reports, the organizer dashboard, and newly created events.
- Renamed visible and share-link branding to PocketShare across event, account, organizer, and collection screens.
- Implemented milestone 6 with persisted event bookmarks and recent views, report submission on event details, organizer report review and status updates, and menu-linked Recently viewed and Saved events screens.
- Updated role-based home navigation so guests see no activity links, organizers share the event feed with attendees, and organizer event management is reachable from the menu.
- Added organizer-only recently viewed navigation and limited organizer event details to the report action.
- Embedded image and GIF media in event details and added inline video playback using Expo Video.
- Updated the attendee menu to use the same bottom-positioned red Log out action style as the organizer menu.
- Added sample detail backgrounds to all three events.
- Clarified that only event details should use the themed background samples; Event 1 retains its preview image.
- Added compact card media previews so image, GIF, and video samples appear on events 2 and 3.
- Added one public web sample for each event: an Unsplash image, a Giphy GIF, and an MDN sample video.
- Added Milestone 5 image, GIF, and video link handling to the organizer event editor.
- Added optional themed card backgrounds to both guest and attendee event feeds and optional themed detail backgrounds to event detail screens.
- Updated event media, card background, and detail background fields to persist with organizer event changes.

- Fixed the Home tab route and made event cards open their event details.
- Added explicit Create account and Log in actions to the account menu, routing each directly to its matching form.
- Removed nested buttons from the menu overlay to prevent web interaction errors.
- Changed account entry so account-type selection appears first before sign-up or login forms.

## 2026-12-26

- Built milestone 3 calendar, reminder, and sharing interactions on the event detail screen.
- Added bottom-sheet calendar export, day-before/morning-of reminder choices, copy-link behavior, and native sharing.

## 2026-12-26

- Built milestone 4 organizer event management.
- Added the organizer dashboard, event editor, create/publish flow, edit flow, and delete confirmation.
- Wired organizer account submission to the organizer dashboard and added organizer routes to Expo Router.
- Organizer changes update the in-memory sample event data used by the attendee feed.

## 2026-12-26

- Added event ownership to the sample event data.
- Split the organizer dashboard into Maya Rivera's editable events and view-only events from other organizers.
- New events are marked as created by the signed-in organizer; other organizer cards show details without edit or delete actions.

## 2026-12-27

- Added AsyncStorage persistence for organizer event changes and attendee reminder/share state.
- Added startup event data hydration so saved PocketShare events remain available after app restarts.
- Added the event-card scanner landing screen as the app launch screen, with an Expo Go NFC limitation notice and a guest-feed path.
- Updated account type selection to open the existing sign-up/login form and kept attendee submission routed to the guest event feed.
- Added a separate attendee home route with the signed-in user's name and a log-out action, while keeping guest browsing unchanged.
- Saved attendee display names locally so returning logins can show the same name in the account menu.
- Updated attendee logout to return to the scanner landing screen, matching organizer logout.
- Split sign-up and login into separate screens, keeping account type selection first and routing guest home actions to the matching form.
- Fixed event-detail TypeScript errors by preserving the validated event in callbacks after the not-found guard.
- Prevented event-feed rendering errors from invalid event times with validated shared formatting and organizer-form time validation.
