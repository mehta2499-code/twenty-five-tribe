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

Phase 1: sign in, sign up with the email code, password reset, profile setup
(photo, name, username), the Table (seats, dice roll, today's games, Weekly
Polls), profile (edit name/photo, sign out), and the tab bar. Scenes, Drop,
Chats and Games open the web app for now.
