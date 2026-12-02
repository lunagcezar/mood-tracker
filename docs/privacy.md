# Privacy and Data Control

## 1. Summary

Mood Tracker is local-first and offline. There is no account, backend, analytics
SDK or network call for user content. Entries and settings are stored in
AsyncStorage on the device.

## 2. What is stored

| Data         | Where                             | Notes                              |
| ------------ | --------------------------------- | ---------------------------------- |
| Mood entries | AsyncStorage                      | Rating, optional note, timestamps. |
| Settings     | AsyncStorage (`settings`)         | Theme and language preference.     |
| Corrupt data | AsyncStorage (`mood-corrupt:...`) | Preserved, never displayed.        |

No device identifiers, location, contacts or health-platform data are collected.

## 3. Threat model

In scope:

- Another person with unlocked access to the device and the app.
- A compromised device or rooted/jailbroken environment.
- Accidental uninstall or app-data clear.
- Corrupted local records.

Out of scope for this version:

- Encryption at rest or biometric app lock.
- Protection against a malicious OS-level actor.
- Cloud backup or cross-device sync.
- Legal/medical confidentiality guarantees.

AsyncStorage is not a secure vault. Do not store information that requires
encryption on a shared or untrusted device.

## 4. Export

Settings → Data and privacy → Export data produces:

```json
{
  "app": "mood-tracker",
  "schemaVersion": 1,
  "exportedAt": "...",
  "entries": [ ... ]
}
```

- **Web**: downloads `mood-tracker-YYYY-MM-DD.json`.
- **Native**: opens the system share sheet with the JSON text.

The user chooses where the file goes. Once exported, the receiving app or service
has its own privacy policy.

## 5. Import

Settings → Data and privacy → Import data accepts a Mood Tracker JSON export.

- Import is **additive**: an existing day always wins, so a backup cannot
  overwrite newer notes.
- Invalid rows are skipped and reported; the file never executes code.
- The selected file is read locally and is not uploaded anywhere.

## 6. Deletion

- Individual entries: calendar → select a day → trash icon → confirm.
- Settings are not removed when an entry is deleted.
- Uninstalling the app or clearing app data removes everything.
- There is no remote copy to delete.

## 7. Logging

- Debug helpers that dumped full storage content were removed.
- Storage errors log the key and error, never the note content.
- Corrupt-record warnings log the key, not the payload.
- Do not add logs that print `dayDetails`.

## 8. Clinical disclaimer

A mood rating is a personal reflection. The app does not diagnose, treat or
predict a medical condition. Any future insight feature must avoid diagnostic
language and must not present itself as a substitute for professional care.

## 9. Future changes

Adding cloud sync, analytics, crash reporting or AI insights requires:

1. A new spec with an explicit consent and data-flow design.
2. A privacy policy update.
3. A way to export and delete remote data.
4. Review of what content leaves the device.
