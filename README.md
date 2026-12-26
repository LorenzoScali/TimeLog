<p align="center">
  <img src="src/tempo.svg" width="72" height="72" alt="">
</p>

<h1 align="center">TimeLog</h1>

<p align="center">
  Track study time by subject, set a goal for each day and pick up where you left off.<br>
  Your study log stays on your device. No account required.
</p>

<p align="center">
  <strong>English</strong> · <a href="README.it.md">Italiano</a> · <a href="CHANGELOG.md">Changelog</a> · <a href="LICENSE">MIT license</a>
</p>

<p align="center">
  <a href="#macos"><strong>Build on macOS</strong></a> &nbsp; · &nbsp;
  <a href="https://github.com/LorenzoScali/TimeLog/releases/latest/download/TimeLog-Web.zip"><strong>↓ Web app</strong></a> &nbsp; · &nbsp;
  <a href="https://github.com/LorenzoScali/TimeLog/releases/latest/download/TimeLog.html"><strong>↓ Standalone HTML</strong></a>
</p>

![Today in light mode with an active programming timer, four sessions and 45 minutes left to reach the daily goal](docs/screenshots/today-en.png)

## macOS

Build the menu bar app on your own Mac (macOS 13 or later, Apple silicon or Intel). You only need Apple's [Command Line Tools for Xcode](https://developer.apple.com/documentation/xcode/installing-the-command-line-tools/). If you already have them or Xcode, skip the first step.

**1. Install the tools once.** Run this command in Terminal and wait for the installation to finish.

```sh
xcode-select --install
```

**2. Get the source, build and launch.** Run the following in a folder where you want to keep the project.

```sh
git clone https://github.com/LorenzoScali/TimeLog.git &&
cd TimeLog &&
./scripts/build.sh --mac-only &&
open dist/TimeLog.app
```

Already have the source? Open Terminal in the folder containing `scripts/` and run `./scripts/build.sh --mac-only && open dist/TimeLog.app`.

You can quit TimeLog and move `dist/TimeLog.app` to Applications. The build applies and verifies a local ad hoc signature. No Apple Developer account, Python or Node.js is required for the Mac app. The resulting copy is for local use and has not been notarized by Apple.

## Web downloads

Choose a file under **[Releases](https://github.com/LorenzoScali/TimeLog/releases) → Assets**. If you have the source code, you can also open [src/index.html](src/index.html) locally in your browser.

| Platform | Download | First launch |
| --- | --- | --- |
| Windows, Linux or macOS | [TimeLog-Web.zip](https://github.com/LorenzoScali/TimeLog/releases/latest/download/TimeLog-Web.zip) | Extract the folder and open `index.html`. Follow the [installation guide](web/README.txt) to install it for offline use. |
| Android or a desktop browser | [TimeLog.html](https://github.com/LorenzoScali/TimeLog/releases/latest/download/TimeLog.html) | Open the downloaded file in a browser. On Android, choose Chrome from your file manager. |

**Browser storage.** Record a short session and reopen the same file to check that your browser saves it. If you see **Temporary mode**, use **Settings → Create backup** before closing the page.

## Track a study day

- **Start a timer.** Click a subject to start or pause. Switching subjects ends one session and starts the next at the same instant.
- **Plan a goal.** In **Today**, pick a date and choose **Set goal**. Each date can have its own target from 1 minute to 24 hours. You can plan ahead. Reaching the goal leaves the timer running.
- **Take notes.** Open a session to add notes or correct its times. Leave **End** blank to keep an active timer running. Use **Add session** for time you forgot to record.
- **Organize subjects.** Rename, recolor or drag the six starter subjects into your preferred order. Hide a subject to simplify Today, or archive it to keep its history. Deleting a subject also deletes its sessions.
- **Review your time.** Compare days, weeks, months or years in **Statistics**. A session crossing midnight contributes to each day according to local time and keeps a single set of notes.

![Statistics in dark mode with daily bars for a week and a breakdown of 22 hours and 40 minutes across six subjects](docs/screenshots/stats-en.png)

## On the Mac

Closing the window keeps the stopwatch in the menu bar. Use it to change subjects, pause the timer or reopen the window. An active session survives quitting the app. Time asleep or powered off counts until you stop the timer or edit its end time.

| Shortcut | Action |
| --- | --- |
| ⌘1 / ⌘2 | Today / Statistics |
| ⌘N | New subject |
| ⌘E | Export sessions to CSV |
| ⌘, | Settings |
| ⌘W / ⌘Q | Close window / Quit |

Choose **Settings → Appearance → Language** to switch between English, Italian and the system preference. The app preserves the names you give your subjects.

## Data and backups

The Mac app uses `~/Library/Application Support/TimeLog/TimeLog.sqlite`. It keeps the current snapshot and two previous revisions. The web version uses your browser profile and the address you opened. The two versions have separate storage.

To move your history, choose **Settings → Create backup** on the first device, then **Restore backup** on the destination. Back up the destination first if it already has data. **Restoring replaces its current log.**

- **JSON** includes subjects, preferences, goals, sessions, notes and any active timer. The file is plain text. Keep it private.
- **CSV** lists sessions in chronological order with local dates, times, duration, status and notes. Use JSON for restoring data.

## Build and test

For the complete build, use a Mac with Apple's developer tools, Python 3 and Node.js 20 or later. No third-party packages are required. Run these commands from the repository root.

```sh
./scripts/build.sh
./scripts/test.sh
```

The build creates a local universal Mac app and two web downloads in `dist/`. Tests run on temporary data and check SQLite persistence, timer recovery, backups, the app signature and both web packages.

Pass `--mac-only` to both scripts for just the Mac app and its native tests. Use `--web-only` for web packaging and tests. Packaging uses Apple's tools to generate icons. On any platform with Node.js, run the source tests with `node --test tests/app.test.cjs`.

| Directory | Contents |
| --- | --- |
| `src/` | Shared HTML, styles, JavaScript, translations and logo |
| `macOS/` | Swift app, menu bar, SQLite storage and icon generator |
| `web/` | Web app manifest, offline worker and installation guides |
| `scripts/` | Build, packaging and verification scripts |
| `tests/` | JavaScript, Swift and integration tests |

## Releases

Pushes and pull requests run the [build workflow](.github/workflows/timelog.yml). A pushed version tag such as `v1.1.1` publishes only the two web downloads if it matches `CFBundleShortVersionString` in [Info.plist](macOS/Info.plist) and has an entry in the [changelog](CHANGELOG.md). Mac users can build from the source archives attached by GitHub.
