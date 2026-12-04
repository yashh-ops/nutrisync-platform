# Database schema

## Implemented
**User** (`users`): name, email (unique, lowercase), password (bcrypt, `select:false`), status (`active|suspended|deactivated`),
tokenVersion, onboardingCompleted, `profile` (dateOfBirth, sex (female|male|unspecified), heightCm, weightKg, activityLevel, fitnessGoal, weightDirection (lose|gain, weight_management only), dietaryPreferences, workoutsPerWeek; all optional),
`preferences` (weightUnit, heightUnit, volumeUnit), timestamps. Index: email unique, status.

**Admin** (`admins`): name, email (unique), password, role, grantedPermissions[], revokedPermissions[], isActive, tokenVersion, lastLoginAt,
createdBy -> Admin, timestamps. Index: `{role, isActive}`.

**AuditLog** (`auditlogs`): admin -> Admin, adminEmail (snapshot), action, resourceType, resourceId, metadata, ip, createdAt. Append-only. Indexes: action, createdAt, `{admin, createdAt}`.

**NutritionTarget** (`nutritiontargets`): user -> User, effectiveFrom (`YYYY-MM-DD`), source (`calculated|manual`), calories, proteinG, carbsG, fatG, fiberG,
basis/inputs/assumptions (calculated targets only), timestamps. Unique index `{user, effectiveFrom}`. One row per day the target changed; history is never rewritten. See NUTRITION_RULES.md.

**FoodCategory** (`foodcategories`): name (unique), slug (unique, never changes on rename), description, sortOrder, timestamps.

**Food** (`foods`): name, slug (unique), aliases[], searchText (lowercase name+aliases), description, category -> FoodCategory, cuisine (`indian|international`),
baseUnit (`g|ml`), `nutrition` per 100 g/ml {calories, proteinG, carbsG, fatG, fiberG?, sugarG?, saturatedFatG?, sodiumMg?}, servings[{label, amount}],
dietTags[], dataSource {kind, notes}, verified, status (`draft|published`), publishedAt, createdBy/updatedBy -> Admin, timestamps.
Indexes: slug unique, searchText, category, `{status,name}`, `{status,cuisine}`. Validation hooks enforce the nutrition checks and the "no verified sample data" rule. See FOOD_DATABASE.md.

**MealLog** (`meallogs`): one row per logged food. user -> User, date (`YYYY-MM-DD`, the user's calendar day), mealType (`breakfast|lunch|dinner|snack`),
food -> Food, foodName, baseUnit, **per100** (snapshot of the food's values per 100 g/ml when logged), quantity (g/ml, 0.1-10000), optional servingLabel/servingAmount/servingCount,
**nutrition** (totals for the quantity). Indexes: `{user,date,mealType,createdAt}`, `{food}`. Snapshots mean editing or unpublishing a food never rewrites history;
editing a quantity rescales from `per100`, not from the food's current values. Foods that have been logged cannot be deleted (409 `FOOD_IN_USE`), only unpublished.

**HydrationLog** (`hydrationlogs`): user -> User, date (`YYYY-MM-DD`), amountMl (whole number, 10-5000), timestamps. Index `{user,date,createdAt}`.
User also holds `hydrationTargets` [{effectiveFrom, ml}] (hidden from API output): the target for a day is the latest entry on or before it, else the 2,000 ml default (flagged `isDefault`). Changing the target never rewrites earlier days.

**Recipe** (`recipes`): name, slug (unique), searchText, description, cuisine, mealTypes[], servings (whole), prepMinutes, cookMinutes, ingredients[{food -> Food, quantity (g/ml for the whole recipe), note}],
steps[], dietTags[] (editorial), isSample, status (`draft|published`), publishedAt, createdBy/updatedBy -> Admin. **Nutrition is never stored**: it is calculated from the foods on every read, so it can never disagree with the food database.
Indexes: slug unique, searchText, `{status,name}`, `{status,mealTypes}`, `ingredients.food`.

**MealPlan** (`mealplans`): a user's own plan. user -> User, name, startDate (covers 7 days), items[{date, mealType, recipe -> Recipe, servings}] (max 100). Plans reference published recipes, never copy them,
so user plans stay separate from official content. Indexes: `{user,startDate}`, `items.recipe`. Foods used in recipes cannot be deleted (409 `FOOD_IN_RECIPE`); recipes in a plan cannot be deleted (409 `RECIPE_IN_USE`); unpublish instead.

**Exercise** (`exercises`): name, slug (unique), searchText, description, category (`strength|core|cardio|mobility`), muscleGroups[1-5], equipment[1-4] (`none` = bodyweight), difficulty,
measurementType (`reps|weight_reps|time|distance`: how the exercise is measured, which later decides what a logged set records), instructions[1-15], mediaUrl (optional, https only),
isSample, status, publishedAt, createdBy/updatedBy. Indexes: slug unique, searchText, `{status,name}`, `{status,muscleGroups}`, `{status,difficulty}`.

**WorkoutPlan** (`workoutplans`): official, admin-managed. name, slug (unique), description, goal, difficulty, weeks, days[1-7]{name, exercises[1-20]{exercise -> Exercise, sets, reps?, durationSeconds?, distanceMeters?, restSeconds, note}},
isSample, status, publishedAt, createdBy/updatedBy. Which of reps / durationSeconds / distanceMeters is used must match the exercise's measurementType (enforced when an admin saves; see `prescriptionProblems`).
Index `days.exercises.exercise`. An exercise used in a plan cannot be deleted or have its measurement type changed (409 `EXERCISE_IN_PLAN`). Users' own workouts and logged sessions come next and will be separate collections.

**UserWorkout** (`userworkouts`): user -> User, name, exercises[1-30] (same entry shape as a plan day: exercise, sets, reps?, durationSeconds?, distanceMeters?, restSeconds, note). A user's own reusable workout, separate from official plans. Indexes: `{user,updatedAt}`, `exercises.exercise`.

**WorkoutSession** (`workoutsessions`): user -> User, date, name, sourceType (`plan|custom|freeform`), sourceId, status (`in_progress|completed`), startedAt, completedAt, durationSeconds, notes,
exercises[1-30]{exercise -> Exercise, exerciseName (snapshot), measurementType (snapshot), restSeconds, target{sets,reps,durationSeconds,distanceMeters}, sets[0-20]{reps?, weightKg?, durationSeconds?, distanceMeters?, completed}}.
Indexes: `{user,date}`, `{user,status}`, `{user,completedAt}`, `exercises.exercise`. See WORKOUT_RULES.md.

**ProgressMeasurement** (`progressmeasurements`): user -> User, date, metric (`weight|waist|chest|hips|arm|thigh|body_fat`), value (kg, cm or %), timestamps. Unique `{user, metric, date}`; range checked per metric.

**Goal** (`goals`): user -> User, type (`nutrition_days|hydration_days|workouts_per_week|measurement_target`), metric (measurement goals only), target, startValue (measurement goals), startDate, status (`active|archived`), timestamps.
A goal is only a definition; progress is calculated on read from saved records (see PROGRESS_RULES.md). Index `{user, status}`.

Design notes: passwords and tokenVersion are removed from JSON output. Profile data is optional (data minimisation).
Targets are stored as dated snapshots (NutritionTarget), not on the user, so past progress stays interpretable.

## ContentItem
Admin-managed landing-page content, one collection for every type. Fields: `type` (banner|announcement|nav|faq|section|seo), `title`, `body`, `linkUrl`, `linkLabel`,
`slot` (nav: header|footer; section/seo: page), `sortOrder`, `status` (draft|published), `startsAt`, `endsAt`, `createdBy`, `updatedBy`, timestamps.
Indexes: `{type, status, sortOrder}`; unique `{slot}` only where `type = 'seo'` (one SEO entry per page). Per-type field rules are enforced by the validators (`config/contentTypes.js`), not by the schema.

## MealPlanTemplate
Official weekly plan. Fields: `name`, `slug` (unique), `description`, `dietTags`, `items[{day 1-7, mealType, recipe (ref), servings}]` (max 60), `status` (draft|published), `publishedAt`, `createdBy`, `updatedBy`, timestamps.
Index on `items.recipe` (used to block deleting a recipe that a template uses). Copying creates an ordinary `MealPlan` for the user; there is no link back to the template.

## Images
Food, Recipe, Exercise, WorkoutPlan, MealPlanTemplate and ContentItem have an optional `image: {url, publicId, width, height}` sub-document (`models/imageField.js`). `publicId` is what is needed to delete the file from Cloudinary.
ContentItem also supports type `hero`, with a unique index on `{type, slot}` for heroes. Only hero content items use their picture.

## Other collections
MealLog, HydrationLog, Recipe, MealPlan, Exercise, WorkoutPlan, UserWorkout, WorkoutSession, Goal, ProgressMeasurement, PlatformSetting, FoodCategory and AuditLog are described in their model files under `backend/models/`.
