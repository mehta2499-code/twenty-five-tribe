# 25 — iOS and Android app

The phone app for 25, built with Expo (React Native). It shares the web app's
logic in `../src/lib` (sign-in, your 25, chats, games, polls) and draws its
own native screens in `src/`.

## Run it

```bash
cd native
bun install
bunx expo start
```

Scan the QR code with Expo Go, or press `i` / `a` for a simulator.

## How sharing works

- `@/…` imports resolve to the web app's `../src/…`; `~/…` to `native/src/…`.
- `src/shims/env.ts` gives the shared code the few browser things it expects
  (localStorage, page visibility), backed by React Native.
- `src/shims/supabase.ts` replaces the web Supabase client (same project,
  public key; the session is kept in on-device storage).
- `src/shims/files.ts` uploads photos as bytes (no canvas on the phone).

## Checks

```bash
bunx tsc --noEmit
bunx expo export --platform ios
bunx expo export --platform android
```

## What's in so far

- Phase 1: sign in, sign up with the email code, password reset, profile
  setup, the Table (seats, dice roll, today's games, Weekly Polls), profile
  and the tab bar.
- Phase 2: Chats (private and groups: swipe a message to reply, long-press
  to copy or delete, photos), Scenes (feed, polls, answered questions,
  replies, posting text/photo/poll), the Drop (countdown, locked teasers,
  the native camera, likes with double-tap, comments, second Drop) and push
  notifications.
- Games open the web app for now.

## Push notifications

The app registers an Expo push token (`src/lib/push.ts`) and the database's
`push_to()` sends to it through Expo's push service, next to Web Push. Tokens
need the EAS project id: once the Expo account exists, run `bunx eas init`
in `native/` (it adds `extra.eas.projectId` to app.json). Until then the app
skips registering, and nothing else changes.
