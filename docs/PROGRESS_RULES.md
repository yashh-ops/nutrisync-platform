# Goals, progress and reports: how everything is calculated

Principles: only **saved records** count; a day or week without data is "no data" (never a zero that was not logged, never a failure);
progress is **calculated when viewed** and never stored, so it cannot drift or be faked.

## Calendar
Weeks run **Monday to Sunday**; months are calendar months. Dates are the user's own `YYYY-MM-DD` days (the app sends the local date, within one day of the server's UTC date).

## Goals (`Goal`, `services/progressRules.js`)
| Goal | Target | A week counts when |
|---|---|---|
| `nutrition_days` | 1-7 days a week | at least that many days have **at least one food entry** (says nothing about how much was eaten) |
| `hydration_days` | 1-7 days a week | that many days have a water total **at or above that day's water target** |
| `workouts_per_week` | 1-14 | that many **completed** workout sessions |
| `measurement_target` | a value in the metric's allowed range | (see below) |

- Weeks **before the goal was created** are ignored, so a new goal never starts with "missed" weeks.
- **Streaks** are weekly: the number of finished weeks in a row that met the goal, plus the current week if it has already met it.
  The current, unfinished week **never breaks** a streak. The best streak is kept, so a reset never erases it. Streaks look back over the last 8 finished weeks.
- Measurement goals: `percent = (current - start) / (target - start)`, clamped to 0 to 100 (moving the wrong way shows 0%, with the real change shown separately);
  `current` is the latest value logged on or after the start date (otherwise the starting value); `reached` once the target is met in the direction of travel.
  A measurement goal needs a logged value to start from. One active goal per type (and metric); at most 20 active goals.

## Body measurements (`ProgressMeasurement`)
Optional. Weight in kg, lengths in cm, body fat in % (screens convert to lb / inches). One value per metric per day; logging again replaces it.
Allowed ranges: weight 20-500, waist 30-250, chest 40-250, hips 40-250, arm 10-100, thigh 20-150, body fat 3-60.
Logging weight here does **not** change the profile weight (and so does not recalculate calorie targets); the profile is updated separately.

## Overview and summaries (`GET /progress/overview`)
- `days` covers every date in the week/month; days without records have `null` values, so charts show gaps instead of zeros.
- **Averages use only days that have data** (average calories, protein, water). Skipped days never pull an average down.
- "Days logged" is shown against the days elapsed so far, so a half-finished week is not described as a poor one.
- Water "days at target" compares each day's total with the target that applied on that day (targets keep their history).
- The calorie line on the chart is the target that applied on each day.
- Workouts: completed sessions, days trained, sets, volume and time. Measurements: first and last value in the period and the change (only when there are at least two).

## Data export and deletion
- `GET /account/export` returns a JSON file of **the signed-in user's own** profile, targets, food, water, goals, measurements, workouts, saved workouts and meal plans. It never includes the password hash or anyone else's data.
  Limits: 5 exports per hour; at most 20,000 rows per collection (anything cut is listed in `truncatedCollections`).
- `POST /account/delete` (needs the password again) permanently deletes the account and all of the above, signs the user out, and leaves other users untouched.
  Admin audit-log entries are not user data and are kept.

## Known gaps
No notification preferences yet; no daily "logging streak" (only weekly goal streaks); charts for workouts are lists, not graphs; weekly/monthly summaries are not emailed.

## Admin reports (`GET /admin/reports/:report`, `services/reportService.js`)
Reports describe the whole platform. They never include an individual's records, emails, names or ids.
- **user-activity**: registrations per day, and different people with at least one saved food, water, workout or body-measurement record that day (counted once per person per day, using one aggregation over all four record types).
- **nutrition**: people logging food and entries per day; average days logged per person = person-days of logging / different people who logged.
- **workouts**: completed sessions only (not discarded or in-progress), and people training, per day.
- **goals**: a snapshot of active goals by type (the date range does not apply). It counts goals and people, not progress.
- **content**: most logged foods, most planned recipes, most used workout plans and exercises. Up to 10 each, and **items used by fewer than 3 different people are left out** so a list cannot point at one person.
- **operations**: counts of audit-log actions by type, and how many different administrators acted.
- Date range: default last 30 days, at most 92 days, so every report query is bounded. Daily event counts show 0 for days without events (these are counts of platform events, not users' own logged data).
- Export: CSV of one table, needs `analytics.export` (Super Admin by default), is written to the audit log, and neutralises spreadsheet formulas (cells starting with `=`, `+`, `-` or `@` get a leading apostrophe).
- Known limits: "different people" counts use in-database grouping and are fine for thousands of users; for very large platforms these should move to pre-computed daily summaries.
