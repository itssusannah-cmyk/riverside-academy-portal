# Riverside Academy portal

A school website for live class timetables, a term calendar, announcements, and sign-in against a pre-entered roll.

Open `index.html` in a local web server (needed for notification prompts). Example:

```bash
npx --yes serve .
```

Then visit the printed local URL (usually http://localhost:3000).

## Sign in

Use a **full name** or **ID**. There is no password; accounts are already stored in `js/data.js`.

| Role | Examples |
| --- | --- |
| Student | `Amina Hassan` / `S1001` |
| Teacher | `Dr. Helen Brooks` / `T2001` |
| Principal | `Principal Ruth Okonkwo` / `A3001` |

## What it does

- Live clock in the device’s local timezone
- Today’s period list with the current lesson highlighted
- Previous and future days via arrows, date picker, or the calendar
- Classwise weekly routines (teachers and office can switch forms)
- Academic calendar events and closures
- Announcements; teachers and the principal can post
- One-time popup asking permission to send browser notifications
