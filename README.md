# Saldo

A personal time economy for iPhone. Productive time earns free time.

You run timed sessions (deep work, a side project, exercise, reading). Each one earns minutes of free time according to rules you set. Free time is then spent from a visible daily balance, so an evening of games feels earned instead of guilty. Saldo also offers a short "what should I do?" menu for idle evenings, a nightly check-in, habit streaks and a home screen widget.

Everything stays on the device: no backend, no accounts, no analytics, no network calls.

> The UI is in Spanish because that's its author's language. The code, commits and docs are in English.

## Screenshots

<p align="center">
  <img src=".github/assets/hoy.png" alt="Today: the free time balance, with minutes earned, spent and productive" width="220">
  <img src=".github/assets/historial.png" alt="History: habit streaks and a chart of productive minutes over the last 7 days" width="220">
  <img src=".github/assets/tarde.png" alt="Evening: the menu of short activities for an idle evening" width="220">
</p>

The screenshots use sample data.

## Features

| | |
|---|---|
| **Sessions** | Start a timer for a category; pause, resume, finish or discard it. The timer is stored as timestamps in SQLite, so it survives closing the app. Sessions over 3 h ask for confirmation. |
| **Earning rules** | Per category: "X free minutes per Y minutes" (proportional, rounded down) or "X minutes per session", each with a minimum duration. |
| **Balance** | Minutes earned today minus free time spent today. It resets every day at **04:00** (so late gaming counts for the evening before) and can go negative. A local notification fires when it reaches 0; nothing is blocked. |
| **Reward** | After a session: count-up animation, a subtle spring and haptic feedback. |
| **Evening menu** | Your own list of short activities. "Tengo tiempo libre, ¿qué hago?" suggests one at random and can start its session. |
| **Night check-in** | Daily reminder (22:15 by default): did you read, are you going to bed on time, how was the day (1–5). The sleep answer can wait until the next morning. |
| **Streaks & history** | Streaks for reading, sleep, exercise and project; a 7-day chart of productive minutes with per-day details. |
| **Widget** | Small and medium iOS widgets with today's balance, productive minutes and the top streak. |

## Architecture

Hexagonal (ports and adapters), so the iOS-specific parts can be swapped when porting to Android.

```
src/
  domain/        Pure TypeScript: time (04:00 day boundary), timer, rules, balance, streaks, week
  application/   Use cases + ports (repositories, clock, notifier, widget publisher)
  adapters/
    sqlite/          Versioned migrations + repositories (expo-sqlite)
    notifications/   expo-notifications (local only)
    widget/          widgetPublisher.ios.ts (App Group) / widgetPublisher.ts (no-op elsewhere)
  container.ts   Composition root: the only module that wires adapters into use cases
  app/           Expo Router screens (driving adapter)
  ui/            Theme, components, Zustand store
targets/widget/  SwiftUI widget (WidgetKit), generated into Xcode by @bacons/apple-targets
test/            node:sqlite driver + test harness
```

- `domain` imports nothing from React, Expo or the other layers.
- Use cases are tested against the **real** SQLite adapter running on Node's built-in `node:sqlite`, so the SQL and migrations are covered too.
- Schema changes go in `src/adapters/sqlite/migrations.ts` as a new array entry; `PRAGMA user_version` tracks what has been applied, and each migration runs in a transaction.

Stack: Expo SDK 58 (React Native 0.88) development build, TypeScript strict, Expo Router, expo-sqlite, expo-notifications, Zustand, Reanimated, `@bacons/apple-targets` 5.

## Installing on your own iPhone with Xcode

This works with a **free Apple ID**; you don't need the paid developer program.

### 1. Prepare the Mac (once)

1. Install **Xcode** from the App Store and open it once to finish installing its components.
2. Install Node.js 20+ and CocoaPods:
   ```bash
   brew install node cocoapods
   ```
3. In Xcode → **Settings → Accounts**, click **+** and sign in with your Apple ID. Xcode creates a "Personal Team" for you.
4. Find your Team ID (10 characters): Xcode → Settings → Accounts → select the team, or run:
   ```bash
   defaults read com.apple.dt.Xcode IDEProvisioningTeamByIdentifier
   ```
   Use the entry with `isFreeProvisioningTeam = 1`.

### 2. Configure the project (once)

```bash
git clone https://github.com/JunLovin/saldo.git
cd saldo
npm install
```

Bundle IDs and App Group IDs are global across Apple, so if you are not the author, pick your own and replace them in these places:

| What | Where |
|---|---|
| Team ID | `app.json` → `ios.appleTeamId` |
| Bundle ID | `app.json` → `ios.bundleIdentifier` (e.g. `com.yourname.saldo`) |
| App Group | `app.json` → `ios.entitlements`, `src/adapters/widget/widgetPublisher.ios.ts`, `targets/widget/Snapshot.swift` (all three must match, e.g. `group.com.yourname.saldo`) |

### 3. Prepare the iPhone (once)

1. Connect it to the Mac with a cable, unlock it and tap **Trust**.
2. On the iPhone: **Settings → Privacy & Security → Developer Mode → On**. It restarts; confirm when asked.

### 4. Build and install

```bash
npx expo prebuild -p ios --clean
```

**First install only:** Xcode has to register the app and widget IDs and the App Group in your Personal Team before anything can be signed. Open the project, then press **Run** once with your iPhone selected as the destination and the scheme's build configuration set to Release (**Product → Scheme → Edit Scheme → Run → Build Configuration**):

```bash
xed ios
```

Without this step, `npm run ios:release` fails with `No profiles for 'com.junlovin.saldo' were found`. The command-line equivalent is:

```bash
xcodebuild -workspace ios/Saldo.xcworkspace -scheme Saldo -configuration Release -destination "platform=iOS,name=<your iPhone name>" -allowProvisioningUpdates build
```

After that, and for every later reinstall:

```bash
npm run ios:release
```

`ios:release` builds the Release configuration with the JavaScript bundle embedded, so the app works away from your Mac. Use it for everyday use. For development, `npm run ios:device` installs a development build that loads JavaScript from Metro on your Mac (same Wi-Fi network).

On the first launch iOS says "Untrusted Developer". Go to **Settings → General → VPN & Device Management**, tap your Apple ID and choose **Trust**.

If signing fails for the widget, open `ios/Saldo.xcworkspace` in Xcode, select each target (`Saldo` and `SaldoWidget`) → **Signing & Capabilities** → choose your Personal Team, then build again.

If `pod install` fails with `Unicode Normalization not appropriate for ASCII-8BIT`, set a UTF-8 locale in your shell profile:

```bash
export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8
```

### 5. Add the widget

Long-press the home screen → **Edit → Add Widget** → search "Saldo" → choose the small or medium size.

### Free Apple ID limitations

- **Apps expire after 7 days.** The provisioning profile is valid for a week; after that the app won't open. Connect the iPhone and run `npm run ios:release` again. **Your data is kept** as long as you don't delete the app. Saldo shows the approximate expiry date in Ajustes and sends a reminder one day before (based on the build time).
- **App IDs**: at most 10 new App IDs per 7 days. Saldo uses 2 (app + widget extension). Avoid changing bundle IDs often.
- **App Groups** are supported on free accounts (used by the widget). **Push notifications are not**, which is why remote notifications are disabled; Saldo only uses local notifications.
- Only a few self-signed apps can be installed on a device at the same time.

## Configuring the rules

Hoy → **Ajustes → Reglas de ganancia**, then tap a category:

- **Por minutos**: "Gana X min por cada Y min". 50 minutes of "1 per 2" earns 25. Fractions are rounded down.
- **Fija por sesión**: a flat amount for each session that reaches the minimum.
- **Duración mínima**: shorter sessions still count as productive minutes but earn 0 and don't extend streaks.
- **Cuenta para la racha de**: which habit streak (project, exercise or reading) the category feeds.

Editing a rule never changes past sessions: the earned amount is frozen when a session ends. Archiving a category hides it but keeps its history.

Defaults:

| Category | Rule | Minimum |
|---|---|---|
| Deep work | 1 min per 2 min | 25 min |
| Proyecto | 1 min per 2 min | 20 min |
| Ejercicio | 20 min per session | 20 min |
| Lectura | 10 min per session | 10 min |

## Development

```bash
npm test
```

```bash
npm run typecheck
```

```bash
npm run lint
```

```bash
npm start
```

`npm start` runs Metro for a development build already installed on a device or simulator.

## Roadmap

Deliberately out of scope for the MVP:

- **Android**: the ports are ready. It needs an Android widget adapter (e.g. `react-native-android-widget`) behind `WidgetPublisher`, plus testing on a device.
- App blocking / Screen Time (FamilyControls)
- Shortcuts automations
- macOS app
- HealthKit (e.g. automatic exercise sessions)
- Cloud sync, accounts and login
- AI features
- Smaller polish: a custom app icon, real screenshots, configurable bedtime, data export

## License

[MIT](LICENSE)
