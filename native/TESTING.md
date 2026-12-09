# Testing checklist: the 25 phone app

Test on **one iPhone and one Android phone**, using a **real build** (`eas build`), not
Expo Go. Push, the mic, the camera, the privacy cover and screenshots only behave
properly in a real build. Use two or three test accounts that are each other's 25.

## 0. Before you start

- [ ] Web is deployed with the latest `main`. The games room needs embed mode:
      `sudo bash /opt/twentyfive-src/deploy/deploy-on-server.sh`
- [ ] Push keys on the server: Apple `.p8` + `APNS_KEY_ID` / `APNS_TEAM_ID`, and the Firebase
      service account (steps in `deploy/README.md`, section 7). Deploy again afterwards
- [ ] Android: `google-services.json` from Firebase is in `native/` before building
- [ ] Build both (on EAS, or locally: `bunx expo run:ios --configuration Release` on a Mac,
      `bunx expo run:android --variant release`)
- [ ] Install both. App opens to "Claim your seat." with no red error screen

## 1. Sign in and first run

- [ ] Sign in with email and password. Wrong password shows an error
- [ ] Forgot password sends the email
- [ ] Create account with an invite code. A bad code is rejected
- [ ] Profile setup: name, username, photo from library and from camera
- [ ] Vibe screen shows once after sign-up, not on every launch
- [ ] Kill the app and reopen: still signed in
- [ ] Sign out, then sign in as a second account: no data from the first shows

## 2. Table (home)

- [ ] Your 25 seats load, with photos
- [ ] Bell shows the unread count. Tap: Activity opens, items mark read, the count clears
- [ ] Picked card: "Say hi" opens the chat if you're mutual, otherwise their seat page
- [ ] "See their page" opens the seat page
- [ ] Pull to refresh works

## 3. People, seat and card pages

- [ ] People lists friends and requests. Accept, decline and add all work
- [ ] Seat page: photo, song and quiz badge show. "Know them" quiz plays and scores
- [ ] Person menu: remove, leave, report and block all ask first, then work.
      A blocked person disappears from chats and the feed
- [ ] Card page: share sends an image (share sheet opens)

## 4. Chats (1:1)

- [ ] Send text. It shows on the other phone in real time
- [ ] **+ → Photo** (library and camera): sends and shows full size on tap
- [ ] **+ → Video** (library and camera, under 50MB): sends and plays. Over 50MB gives a clear message
- [ ] **Voice note**: hold or tap the mic (shows when the box is empty). The first time asks for
      mic permission. Recording bar shows the time. Send and cancel both work.
      It stops at 5 minutes. Plays on the other phone, including with the silent switch on (iOS)
- [ ] **GIF**: search, send, it animates
- [ ] **Sticker**: send and see it
- [ ] **Game invite**: tapping it opens the game room in the right game
- [ ] **Shared scene**: renders and opens the scene
- [ ] Long-press a message: the menu shows reactions plus actions (reply, copy, forward, delete as offered)
- [ ] **Forward** a text, a photo, a video, a voice note and a GIF, each to one friend and to several
      chats including a group. Each arrives as a normal message; the toast says where it went
- [ ] Double-tap adds ❤️. Reactions show on both phones. Tap again to remove
- [ ] Keyboard never covers the input (iOS and Android)

## 5. Groups

- [ ] Chats → New group: pick an emoji and name, pick mutual friends, create. It opens the group
- [ ] Every item from section 4 works in the group too
- [ ] **+ → Poll**: create one with 2–4 options. Everyone votes and sees live counts
- [ ] Group members and leave work

## 6. Scenes (feed)

- [ ] Post text, a photo (library and camera) and a poll
- [ ] Post a **video** (library and camera). It previews before posting, uploads, and plays in the feed on both phones
- [ ] **Game call**: tap Game, pick each game in turn (Ludo, Trivia, Connect 4, Chess, Pen fight)
  - [ ] Spots +/- only shows for Ludo (max 3) and Pen fight (max 5)
  - [ ] Trivia shows this week's topics. The caption defaults to "Trivia duel on …"
  - [ ] With no text it posts the default line
- [ ] On another phone: Join and Leave on the call card. Spots count down
- [ ] Poster taps Start: the game room opens for everyone who joined
- [ ] After the game, the roast result shows on the card (one roast per game)
- [ ] Polls page lists open and closed polls

## 7. Games tab and game room (embedded web)

- [ ] Games tab loads with no sign-in prompt (the phone's session is shared)
- [ ] Open each game: it goes full screen (the room), and coming back closes it
- [ ] Play a full Ludo with bots, then 1v1 Trivia, Connect 4, Chess and Pen fight with a second phone
- [ ] Game sounds play. The mute toggle works
- [ ] Leave the app open over 1 hour, then play: still signed in (session refresh is passed in)
- [ ] Airplane mode in the room: the retry screen shows. Back online + retry: it loads
- [ ] Android: the back button steps back inside the room, then closes it
- [ ] Links to chats or profiles inside the web page open the **native** screen, not a web page
- [ ] Outside links open in the browser

## 8. Drop

- [ ] Camera opens. Take a Drop and post it
- [ ] Streak counts up the next day
- [ ] Calendar button opens Recap. Past Drops show by day

## 9. Profile and privacy

- [ ] Change song (search works), share profile link, edit profile
- [ ] Privacy: blocked list shows and unblock works
- [ ] **Screenshots off**:
  - [ ] Android: a screenshot is blocked (black or refused)
  - [ ] iOS: can't be blocked. Check the app still runs. The cover shows in the app switcher
- [ ] **App switcher cover**: background the app. The switcher preview shows the cover, not chats
- [ ] Delete account: asks twice, then signs out. The account can't sign in again

## 10. Push notifications (real devices only)

- [ ] First launch asks for notification permission (iOS). Android 13+ asks too
- [ ] Profile → push row shows on/off and toggles
- [ ] With the app **closed**, from a second phone send:
  - [ ] a chat message → push → tap opens that chat
  - [ ] a group message → opens the group
  - [ ] a game invite / game call start → opens the game room
  - [ ] a friend request → opens People
- [ ] With the app **open**: the in-app banner shows, no duplicate system push
- [ ] Drop streak reminder arrives (evening, if no Drop that day)
- [ ] Sign out: pushes stop for that account on that phone
- [ ] Uninstall the app, then send it a push: the server forgets that phone (row gone from
      `device_push_tokens`)
- [ ] iPhone built from Xcode (debug) still gets pushes (the server retries Apple's sandbox)

## 11. iOS vs Android differences to check

- [ ] Safe areas: the notch/Dynamic Island and home bar never cover buttons
- [ ] Android: system back on every screen goes back one step, never quits from a sub-page
- [ ] Android: edge-to-edge looks right (no white bars)
- [ ] Fonts and emoji render the same on both
- [ ] Haptics on iOS. Android vibrates lightly or not at all, never harshly
- [ ] Dark keyboard on both

## 12. General

- [ ] Rotate the phone: stays portrait
- [ ] Bad network (Slow 3G or toggling wifi): screens show loading, then recover with no crash
- [ ] Largest system text size: nothing important cut off
- [ ] Leave it in the background overnight. The next morning it opens fast and is still signed in
- [ ] No personal content in analytics events (spot-check the events table)

## Known gaps (not bugs)

- Games run as the web version inside the app. Anything wrong inside a game is a web bug
