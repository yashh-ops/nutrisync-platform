# User flow (customer app)

1. **Visit** the landing page (live banners, news, FAQs from the admin Content page). Browse foods, recipes, exercises and workout plans without an account unless an admin turned public browsing off.
2. **Register** (unless registration is closed) -> **Onboarding** (3 skippable steps; explains why each detail is asked; shows the resulting targets and how they are calculated).
3. **Dashboard:** today's calories and macros against target, water, workout, goals, all from saved entries. Without profile data it asks for it instead of guessing.
4. **Daily use:** Food diary (add foods per meal, edit/move/remove) · Water (quick-add) · Recipes -> add to a weekly Meal plan (or copy a ready-made plan from Meal plans > Start from a ready-made plan) -> Shopping list · Workouts (start a plan day or own workout, log sets, rest timer, finish) · Goals and Measurements.
5. **Progress:** week/month overview with charts and "how is this calculated?".
6. **Profile and privacy:** edit details/units, override targets, change password, sign out of all devices, download my data, delete my account (password required).

Errors: 401 -> sign-in page (session expired message), 403 and 404 pages, network-error screen with retry.
