# AGENTS.md

Instructions the AI follows for every task in this project.

## Project overview

PocketShare is a mobile-first Expo app that helps students and employees quickly find, understand, save, and share relevant campus or workplace events. Read `PRD.md` before starting any task for the full product requirements.

## Tech stack

**Native app**

- Expo ~58.1.5
- React Native 0.88.2
- React 19.3.0
- Expo Router ~58.1.2
- React Native Reanimated 4.7.1
- React Native Gesture Handler ~3.3.0
- React Native Screens ~4.31.0
- React Native Safe Area Context ~5.11.1
- React Native Worklets 0.13.3
- Expo Image ~58.0.19
- Expo Font ~58.0.12
- Expo Linking ~58.0.18
- Expo Status Bar ~58.0.6
- Expo Splash Screen ~58.0.16
- Expo Symbols ~58.0.5
- Expo System UI ~58.0.7
- Expo Web Browser ~58.1.0
- TypeScript ~6.0.3
- Runs in Expo Go
- No component library beyond the Expo and React Native dependencies currently installed
- No data storage dependency is currently installed

## Commands

- **Install dependencies:** `npm install`
- **Run the app:** `npx expo start`
- **Run on Android:** `npm run android`
- **Run on iOS:** `npm run ios`
- **Run on web:** `npm run web`
- **Lint:** `npm run lint`
- **Reset the starter project:** `npm run reset-project`
- **Install an Expo package:** `npx expo install <package>`

## Project structure

- `docs/`: research, wireframes, and testing files. Do not edit.
- `PRD.md`: MVP product requirements. Read before implementation.
- `src/app/`: Expo Router screens and layouts.
- `src/components/`: reusable UI components.
- `src/constants/`: shared theme and application constants.
- `src/hooks/`: reusable hooks and platform-specific hooks.
- `PocketShare/`: Expo app folder preserved as project context and documentation.
- `scripts/`: project maintenance scripts.

## Working rules

- Work on one screen or feature at a time.
- Stop after each implementation step so the user can test before continuing.
- Explain every change in plain language, including which files changed and why.
- Ask before adding a new dependency.
- Do not change files unrelated to the current task.
- Do not add features that are not in `PRD.md`.
- Keep the code simple. Choose the clearest solution over the most advanced one.
- Never put API keys or passwords in code. Use environment variables and a secure environment configuration.
- Preserve existing Expo Router file-based routing conventions.
- After every code change, add a dated entry to `PROGRESS.md` describing what changed.

## Platform rules

**Native app**

- Use only libraries that work in Expo Go.
- Do not use custom native code or development builds.
- Do not use features that require a paid developer account.
- Use Expo Router for navigation and `src/app/` for routes.
- Design layouts for mobile widths first while preserving web support.
- Use the existing color scheme and theme hooks.
- Use Expo packages for device capabilities when they are Expo Go compatible.
- Use accessible labels, text, touch targets, focus behavior, and readable contrast.
- Keep event logistics prominent: title, date, time, location, and value or activities.

## Code style

- Use clear, descriptive names for files, functions, variables, and types.
- Use TypeScript and add types at component boundaries.
- Keep components focused and reusable.
- Use short comments only where code or behavior needs clarification.
- Match the existing formatting and React Native style conventions.
- Avoid hard-coded secrets and environment-specific values.

## Out of scope

- In-app messaging and public comment threads.
- User profiles or a full social networking experience.
- Paid registration, ticketing, and attendance hardware.
- Replacing institutional email or learning management systems.
- Personalized topic or interest filtering for the MVP.
- Native social media formatting for Instagram and digital campus screens.
- Weekly digest mode.
- Event viewing counts or organizer reporting.
