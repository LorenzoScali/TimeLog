# Changelog

## 1.1.1

### Build TimeLog on your Mac

The Mac app is now distributed as source. On macOS 13 or later, install Apple's Command Line Tools with `xcode-select --install` if needed. Wait for installation to finish.

Download **Source code (zip)** below, extract it, then run these commands from the extracted folder in Terminal.

```sh
./scripts/build.sh --mac-only && open dist/TimeLog.app
```

The script builds and locally signs the app for your Mac’s processor (Apple silicon or Intel). You can move `dist/TimeLog.app` to Applications. This build requires neither Python nor Node.js.

### Web downloads

- **TimeLog-Web.zip** includes the installable web app and instructions in English and Italian.
- **TimeLog.html** opens directly in a modern browser.

## 1.1.0

### Study goals and notes

- Set a separate goal for each calendar date, including future dates. Track the remaining time as you study.
- Write multiline notes during a session or add them later. Notes appear in the session list and in CSV exports.
- Back up goals and notes together with subjects, sessions and preferences. Older backups still work.

### Downloads

- This release included a prebuilt Mac app with a local ad hoc signature.
- **TimeLog-Web.zip** contains the installable web app and instructions in English and Italian.
- **TimeLog.html** opens directly in a modern browser. If you see a temporary storage warning, create a JSON backup before closing the page.
