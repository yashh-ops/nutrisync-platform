# Workout logging rules

## Measurement types
Each exercise is measured one way, and that decides which fields plans, saved workouts and logged sets use:

| Type | Plan / saved workout uses | A logged set records | Totals shown |
|---|---|---|---|
| `reps` (bodyweight) | sets, reps | reps | total reps |
| `weight_reps` | sets, reps | weight (kg), reps | total reps, volume, top weight, estimated 1RM |
| `time` | sets, seconds | seconds | total time |
| `distance` | sets, metres (target time optional) | metres, seconds optional | total distance (and time if given) |

Fields that do not fit the type are rejected by the API. Weight is stored in kilograms and distance in metres; screens convert to lb if the user prefers.

## Sessions
- A session is created from an official plan day, one of the user's own workouts, or blank. Only **one** workout can be in progress; starting another resumes the open one.
- Each exercise in a session is a **snapshot** (name and measurement type at the time), so history stays readable if an exercise is renamed. An exercise that has been logged or saved by a user cannot be deleted (409 `EXERCISE_IN_USE`); admins unpublish it instead.
- A set can be marked **completed** only when it has the values its type needs (weight 0 is allowed for "no added weight"). Unfinished sets may be blank. Only completed sets count towards anything.
- A session can be finished when at least one set is completed. A finished session cannot be edited (it can be deleted). The recorded duration is capped at 12 hours so a forgotten session cannot claim days of training.
- Sets autosave a moment after typing stops. The **rest timer** is on screen only and is not saved.

## Metrics (`services/workoutMetrics.js`)
- **Volume (kg)** = sum of `weight x reps` over completed `weight_reps` sets.
- **Estimated one-rep max** uses Epley, `weight x (1 + reps / 30)` (just `weight` for 1 rep). It is only calculated for sets of 1 to 12 reps with weight above 0, and the app labels it a rough estimate, not a tested max.
- **Previous performance**: for each exercise in a session in progress, the most recent *completed* session containing it (excluding the current one). Nothing is shown the first time.
- **Exercise history and personal bests**: from the user's latest 200 completed sessions that include the exercise, oldest first. Bests are the maximum over those sessions.
- **Day totals / weekly summary**: completed sessions only, grouped by date. Days without a completed session are absent; nothing is filled in with zeros.

## Privacy and limits
All session, workout and history queries include the signed-in user's id; other users' items return 404. Limits: 50 saved workouts per user, 30 exercises per workout or session, 20 sets per exercise.

## Known gaps
Completed sessions cannot be edited; weight progress charts are not drawn yet (history is shown as lists); the rest timer does not survive a page refresh.
