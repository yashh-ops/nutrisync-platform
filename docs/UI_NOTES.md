# UI notes: template decisions

## Deviations from the template (required by the "no AI features" rule)
- Sidebar items **"AI Assistant"** and **"Nutritionist"** are removed.
- The **"AI Nutrition Assistant / Ask AI"** card (dashboard, progress) is replaced by a rule-based **"Suggested for you"** card in the same position and style, with a "why this" line.

## Not in the template (will be extrapolated from the same tokens and listed here when built)
Public landing page, About, login, register, onboarding, food logging flow, food/exercise/recipe detail views, 401/403 pages,
admin screens for foods, recipes, exercises, admins and permissions, audit logs, reports, settings.

## Built so far (extrapolated from the template's tokens)
Landing page, register, login, admin login, admin dashboard/admins/audit-logs pages, 401 and 403 pages.
The 404 page follows the template (large code, title, message, green pill button) but uses an icon instead of the plant illustration.

## Pages that differ from the template
- **Onboarding** (3 steps) is not in the template.
- **Profile** is a single scrolling form with sections. The template shows a tabbed Profile (Personal / Fitness / Nutrition) with an avatar, and a separate list-style Settings screen. Matching those is still to do.

## Food screens vs the template
- The template's food database shows photo cards, category chips and numbered pagination. Mine has the same structure with text-only cards (no food photos exist yet) and previous/next pagination.
- The template's mobile food list is a compact row list; mine reuses the card grid.
- No "Add to meal" button yet, because meal logging does not exist; it will be added with that feature.
- Admin food, category and permission-editor screens are not in the template and are extrapolated from the same tokens.

## Diary screens vs the template
- The template's sidebar lists "Food Diary" and the mobile home shows "Today's Meals" with food photos; there is no dedicated diary screen. The diary page and daily summary here are extrapolated from the same tokens, text-only (no photos), with progress bars instead of the template's circular progress ring.
- Going above a calorie target is shown in amber with neutral wording ("above your target"), not as an error.

## Hydration screens vs the template
- The template's Hydration screen has a circular progress ring, quick-add tiles and a bar chart of the week. Mine uses a horizontal progress bar, quick-add buttons and a 7-day list. Days with no entries show "No entries" rather than an empty bar, so the chart never implies a zero that was not logged.
- The template's Settings screen has a "Measurement Units" row; here the volume unit is set on the Water page and weight/height units on the Profile page.

## Recipes and meal plan screens vs the template
- The template has "Recipes" (photo grid with All/Breakfast/Lunch/Dinner/Snacks chips) and a "Weekly Meal Planner" (week strip, meal cards with photos, a nutrition summary ring and a shopping list card). Mine keeps the chip filter and the card structure but has no photos, shows the week as seven day sections (better for narrow phones), uses bars instead of the ring, and puts the shopping list on its own page.
- The mobile bottom bar shows four primary destinations plus a "More" sheet because there are now seven destinations; the template bar has four items.
- Admin recipe form, food picker and the admin "More" sheet are not in the template.

## Workout screens vs the template
- The template shows "Workout Plans" (photo cards with Beginner/Intermediate/Advanced chips and a "View Plan" button) and a "Log Workout" screen with exercises, sets and a Start Workout button. Mine has the plan cards and filters without photos, an exercise library and exercise/plan detail pages. There is deliberately no Start Workout or Log Workout yet, 
- Admin exercise and workout plan builders (nested days, adaptive fields, exercise search) are not in the template.

## Workout logging vs the template
- The template's "Workout Session" shows a list of exercises with set/rep summaries and a "Start Workout" button. Mine is an in-session logger: per-set inputs that fit each exercise's measurement type, autosave, a rest timer, last-time comparison and Finish. It is text-only (no exercise photos or illustrations).
- Workout history, saved workouts and the dashboard card are not in the template.

## Progress screens vs the template
- The template's Progress screen has tabs (Nutrition / Workout / Weight / Measurements), a calorie bar chart with a date range, and a circular "Nutrition Progress" ring with a weekly/monthly toggle.
  Mine has Overview / Goals / Measurements tabs, a week/month toggle, bar charts with a target line and gaps for days without data, and a weight/measurement line chart. The circular ring is replaced by plain numbers and bars.
- The template's "Goals" screen (a list of goals with progress) is matched by the Goals page, plus a form to add goals.
- Every chart has a caption, a one-line summary and a screen-reader table with the same numbers.
- The template's Settings screen items "Privacy & Data" and "Delete Account" are implemented as the "Your data" card on the Profile page. Notification preferences are not built.

## Admin dashboard and users vs the template
- The template's Admin Dashboard has KPI cards (users, active, recipes, total), a "User Growth" line chart and a "Content Overview" donut. Mine shows cards for the metrics the admin may see, a bar chart of registrations per day, an active-users card that states its definition, content counts (published and draft) and recent admin activity. There is no donut and no growth percentage (a growth percentage would need history we do not keep).
- The template's Admin Users table (name, email, role, status, filters) is matched by the Users page; the detail page, activity summary and suspend/delete dialogs are extrapolated.
- Admin mobile navigation uses the same "More" sheet as the customer app.

## Admin reports vs the template
- The template's admin "Analytics" screen shows an "Active Users" line chart with a date range and filters. Mine is a single Reports page with a report picker, date range and 7/30/90-day presets, a chart for daily reports, summary numbers, a "how is this calculated?" panel, a data table, and CSV export (permission-gated). The other report types (goals, content, operations) have no template equivalent.

## Settings screens
- The template has no admin Settings screen (only a user Settings list). The admin Platform settings page is extrapolated: a card per setting with its description, a switch or number field, the default, the last-changed time, and a confirmation when switching something off.
- When registration is closed the Register page and the landing buttons say so; when public browsing is closed, visitors see a "Sign in to browse" notice.

## Content management
- Not in the template, so extrapolated: an admin **Content** page with a pill tab per content type, a list with Draft/Published badge and Publish/Edit/Delete actions, and an add/edit dialog whose fields adapt to the type (placement, text counters, optional link and label, optional schedule).
- The landing page shows live banners above the header, header links next to "Browse foods", news cards, extra sections, FAQs (native `<details>`) and footer links. If the content request fails, the built-in landing page still shows. SEO title/description set the tab title and meta description (client-side only; see docs/SYSTEM_DESIGN.md for the limits).

## Fast logging, logo and local pictures (v3)
Not in the template, so extrapolated and listed here.
- **Logo:** temporary placeholder mark (`public/brand/logo-mark.svg`, both apps) beside the wordmark; swap the file to change it everywhere. Favicon is `public/favicon.svg`.
- **Foods list (signed in):** a meal picker (four buttons, preset by time of day or by the link) says where food goes. Tap **+** on a card to add one serving at once (a message offers Undo); tap the card to open a bottom sheet with portion chips, a stepper, live calories and macros, and an Add button. A "Log again" strip (from `GET /meals/recent`) re-adds recent foods with the last portion in one tap. A floating tray shows the meal's running total with Done. Signed-out visitors keep plain cards that open the food page.
- **Food page:** meal is four buttons, the day is today unless you change it, and the Add bar sticks to the bottom on phones.
- **Dashboard:** a Quick log card at the top (log the next meal, +250 ml water, start a workout, Log again) and a logging streak (days in a row with food, only shown from 2 days, counted from real entries). The water card has +250 / +500 buttons.
- **Diary:** an empty meal offers "Copy from the day before".
- **Recipes:** opened from a meal plan slot, + adds one serving to that slot. **Workout plans:** "Start day 1" on each card when signed in. **Landing page:** a food search box under the banner.
- **Pictures:** an uploaded (Cloudinary) picture first, then the local file `public/images/<folder>/<slug>.jpg`, then no picture area. Banners use `content/hero-landing` and `content/hero-dashboard`.

## Design system (v2)
- **Type:** Newsreader for headings (every `h1`, and card titles), Public Sans for text, buttons and forms, IBM Plex Mono for small data labels (dates, kcal and gram readouts, eyebrow lines). Sentence case everywhere: no all-caps labels. Hierarchy comes from size and spacing, with medium (not bold) headings.
- **Colour:** the cream, forest-green and neutral palette is unchanged. Amber means "above target", never an error.
- **Shape:** cards 14 px, fields 10 px, rectangular buttons and chips; flat cards (hairline border, 1 px shadow). Photo cards crop to 4:3, detail pictures to 4:3 or 16:9.
- **Motion** (plain CSS, no animation library; all of it is switched off by `prefers-reduced-motion`): pages rise in on route change; list rows and cards arrive in sequence; the progress bars and rings fill when they appear and glide when a value changes; calorie and library figures count up; charts draw in; dialogs fade in and, on phones, rise from the bottom as sheets; buttons dip slightly when pressed; the bottom bar slides away while scrolling.
- **Touch:** controls are at least 44 px tall on phones, fields are 16 px (no iOS zoom), the bottom bar and toasts respect the safe areas.
- **Page headers** differ by purpose (`PageHeader`): plain large title for browsing (foods, exercises), a soft green band for recipes and meal planning, a deep-green band for workouts, a compact title for working pages (diary).
- **Loading:** skeletons use a light sweep and match the size of what they replace; pictures show a placeholder, then fade in. An item with no picture shows no picture area (no grey boxes, no stand-in art).

## Phone bottom bar and Quick actions
- Slim floating pill: Home, Diary, **+**, Workouts, Progress. Icons only; the current page also shows its name. It slides away while the page scrolls and returns when scrolling stops. Signed out: Home, Foods, Recipes, Workouts, Sign in.
- The **+** (and "Quick add" in the desktop top bar) opens **Quick actions**: add water (+250 / +500 ml, a real entry, every open screen refreshes), log food (opens the foods list for the meal that suits the time of day), start a workout, log weight, plan a meal, open today's diary, set a goal, and links to Meal plans, Foods, Recipes, Water, Profile, Exercises, plus sign out on phones. Profile is also the avatar in the header.

## Screens
- **Landing page:** greeting line, hero banner (admin-managed, with a built-in default), then what the app does, real library counts (foods, recipes, exercises, workout plans, read from the lists), recent changes, FAQ.
- **Dashboard:** date, time-of-day greeting with the person's name, a banner (admin-managed, otherwise built from today's real numbers: calories left, or "Set your daily targets"), one nutrition figure (calorie ring with macro bars), today's meals as a list with an add button per meal, "Next up" (only from real data: no targets yet, a meal window that has begun with nothing logged), then water, workout and goals. Nothing is invented.
- **Meal plan:** day selector, the chosen day's meals as rows, nutrition summary and shopping-list button. **Water:** ring with quick-add buttons and a seven-day bar chart. **Progress:** Weekly/Monthly control, interactive charts (hover or touch for values). **Profile:** account card and targets beside the forms. **Sign in and register:** split layout on desktop (green panel, with the landing picture behind it when there is one), form first on phones.
- **Admin:** same shell and tokens, stat cards, registrations chart beside a content-overview ring, thumbnails in item lists.
- **Not built, on purpose:** AI assistant, nutritionist and notification bell from the reference sheet (no feature behind them).

## Notes on older layout text
### First version of the layout (still accurate where not replaced above)
- **Customer app, desktop:** sticky left sidebar (active item in a pale green block, initials avatar and sign out at the bottom), a top bar with a food search and the avatar. **Mobile:** the floating bar described under Pictures and greeting. The "+" opens a sheet with the other destinations (food diary, foods, recipes, workouts, water) and sign out.
- **Dashboard:** greeting, hero banner (admin-managed), four macro tiles (calories, protein, carbs, fat, each with a bar and percentage), "Today's meals" as four meal cards (a photo when a logged food has one), kcal and item count, and a right column with water, workout and goals.
- **Meal plan:** day selector (weekday and date, with that day's calories), the chosen day's meals as rows with the recipe picture when there is one, and a side panel with the day's nutrition summary and a shopping-list button.
- **Water:** progress ring with quick-add buttons, and a seven-day bar chart (amber when above target).
- **Progress:** Weekly/Monthly segmented control, food and water side by side. **Profile:** account card and targets on the left, forms on the right.
- **Admin:** same shell, four stat cards, registrations chart beside a content-overview ring (published items by kind, with a legend repeating every number), thumbnails in the item lists.
- **Not built, on purpose:** the reference's AI Assistant, Nutritionist, notification bell and grocery-list nav item. There is no such feature behind them, so no fake links.

## Design direction
A plain, editorial look instead of the usual app-template style.
- **Type:** Source Sans 3 for text, Source Serif 4 for page titles and landing headings (`font-display`, applied to every `h1`). Numbers in tables use tabular figures.
- **Shape:** moderate corners (`rounded-2xl` is 14 px for cards, `rounded-xl` 10 px for fields), rectangular buttons, chips and tabs (`rounded-md`/`rounded-lg`) rather than pills, near-flat cards (a hairline border and a 1 px shadow).
- **Pictures:** foods, recipes, exercises, workout plans and meal plan templates lead with a 4:3 picture on their cards and a 16:9 one on detail pages. An item with no picture shows no picture area at all (no grey boxes, no icons), so a half-filled catalogue still looks tidy. Hero banners (landing page and dashboard) are a deep-green panel; with a picture it sits behind a shade so the text stays readable.
- **Greeting:** Good morning (5:00-11:59), afternoon (12:00-16:59), evening (17:00-20:59), night (21:00-4:59), by the device clock, re-checked every minute. Shown on the dashboard and as the line above the landing page headline.
- **Phone bottom bar:** a slim floating rounded bar. It slides out of view while the page scrolls and returns when scrolling stops. Signed in: Home, Meal plans, a small "+" (opens the rest of the menu and sign out), Progress, Profile. Signed out: Home, Foods, Recipes, Workouts, Sign in.
- **Greeting:** Good morning (5:00-11:59), afternoon (12:00-16:59), evening (17:00-20:59), night (21:00-4:59), by the device clock, re-checked every minute.
- **Landing page:** hairline-ruled lists and text columns rather than a grid of icon cards. The wordmark is text only. No emoji, no exclamation marks, no filler headlines.
- **Copy:** says what a screen does or what happened, in short plain sentences. No "Welcome back", no cheering.

## Design tokens
`tailwind.config.js` (duplicated in `frontend/` and `admin/` on purpose, since the apps are independent): brand greens, cream background, card, line, ink, muted, danger, plus the font families and the radius scale above.
Colours are approximations read from a small image; replace them with exact values from the design source if available. Fonts are loaded from Google Fonts in `index.html`.

## Notes
- The screen labelled "Landing Page" in the template is the signed-in home dashboard.
- Exact colors and copy were read from a small, low-resolution image; sample real values from the source design files if available.

## Premium redesign (current; where this differs from the sections above, this one applies)
Direction: a premium wellness and fitness brand, in the dark forest-green editorial style of the "Go Premium" dumbbell panel in the design reference. Restrained, photographic, no gradients-for-decoration, no all-caps headings.
- **Palette** (`tailwind.config.js`): cream `#F5F4E9`, forest `#294634` (`brand-700`), deep green `#203B2C` (`brand-900`), sage `#DDE5D8` (`brand-100`), white `card` `#FCFCF7`, text `ink` `#202D24`. `subtle` is the brief's secondary grey-green `#777B70`; it is only 3.9:1 on cream, so use it for large or decorative text. Small secondary text uses `muted` (`#5F6659`), which passes AA.
- **Type:** unchanged pairing, Newsreader (serif, `font-display`) for headings and big numbers, Public Sans for everything else. The older "Source Serif / Source Sans" text above is out of date.
- **Shape:** cards 12 px, fields 8 px (`rounded-2xl` / `rounded-xl`). Chips, tabs and the floating bar are pills.
- **Landing hero** (`pages/home/HomePage.jsx`, `styles/editorial.css` `.ed-hero`): deep green, the photograph on the right fading into the green, headline "Build healthier habits. Become stronger every day.", "Explore NutriSync" and "Create your account". The row of figures is the real library counts. An admin-managed hero (Content > Hero banners) still replaces the headline, text, link and picture.
- **Dashboard** (`pages/dashboard/`): banner with greeting, streak and one headline from today's numbers (`DashboardHero`); nutrition ring with macro tiles (`TodayCard`); quick actions (`QuickLog`); the deep-green water card (`HydrationSnapshot`); workouts, today's meals and a seven-day calorie chart (`WeekGlance`, from the Progress overview); goals and "next up". Every number is a saved entry or a target.
- **Page banners:** `PageHeader` takes `image` (+ `imagePosition`) with `tone="inverse"` (deep green) or `tone="band"` (light). Used on Workouts, Recipes and the Profile overview.
- **Foods:** photo category tiles (scroll sideways on phones), cuisine chips, a rounded search field, and a live "Your day" summary beside the list on large screens (`components/food/DaySummary.jsx`; phones get a one-line version under the meal picker).
- **Recipes:** cards show highlights worked out from their own per-serving numbers (20 g+ protein, under 400 kcal, 20 min or less). There are no "high protein / low calorie / quick" filters, because the recipe list API only filters by search, meal type, cuisine and diet. Adding them would need new optional query parameters on `GET /api/recipes`.
- **Workouts:** level chips, goal select, plan cards with a picture. **Progress:** editorial header, a logging-streak chip, serif figures. **Profile:** a read-only overview of the saved profile above the existing forms (`ProfileSummary`).
- **Pictures that ship with the app** are in `frontend/public/images/ui/` (`constants/uiImages.js` lists them). They were cropped from the design reference and enlarged, so they are soft at large sizes: replace any file there with a sharper photo of the same name and shape. Food cards use the photo for their category only when the food has no picture of its own; workout plan cards do the same by goal. Recipe cards never use a stand-in picture. Pictures from the admin panel or `public/images/<folder>/<slug>.jpg` always win.
