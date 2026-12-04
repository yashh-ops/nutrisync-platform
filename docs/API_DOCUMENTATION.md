# API (implemented endpoints only)

Base path `/api`. JSON bodies. Writes need the `X-CSRF-Token` header (see AUTH_AND_RBAC.md). Errors use `{success:false,message,code}`.
Rate limits: 300 requests / 15 min per IP overall; login 10 failed / 15 min; register 10 / hour. Exceeded -> 429 `RATE_LIMITED`.

| Method | URL | Auth | Permission | Notes |
|---|---|---|---|---|
| GET | /health | none | - | `{status, database}` |
| POST | /auth/register | none | - | body `{name,email,password}`. 201. Errors: 409 EMAIL_TAKEN, 422 |
| POST | /auth/login | none | - | body `{email,password}`. 401 INVALID_CREDENTIALS, 403 ACCOUNT_SUSPENDED/INACTIVE |
| POST | /auth/logout | none | - | clears cookie |
| GET | /auth/me | user | - | returns `{user, csrfToken}` |
| PATCH | /auth/password | user | - | `{currentPassword,newPassword}`; signs out other devices |
| POST | /auth/logout-all | user | - | revokes all sessions |
| POST | /admin/auth/login | none | - | body `{email,password}` |
| POST | /admin/auth/logout | none | - | |
| GET | /admin/auth/me | admin | - | `{admin (with effectivePermissions), csrfToken}` |
| PATCH | /admin/auth/password | admin | - | `{currentPassword,newPassword}` |
| GET | /admin/rbac/meta | admin | admins.view | permissions, roles, role defaults |
| GET | /admin/audit-logs | admin | audit_logs.view | query `page,limit,action,adminId` |
| GET | /admin/admins | admin | admins.view | query `page,limit,role,isActive` |
| POST | /admin/admins | admin | admins.create + admins.assign_roles | `{name,email,password,role,grantedPermissions?,revokedPermissions?}` |
| GET | /admin/admins/:id | admin | admins.view | |
| PATCH | /admin/admins/:id | admin | admins.update | `{name?,email?}` |
| PATCH | /admin/admins/:id/access | admin | admins.assign_roles | `{role?,grantedPermissions?,revokedPermissions?}`. 403 CANNOT_MODIFY_SELF / SUPER_ADMIN_PROTECTED / PRIVILEGE_ESCALATION, 409 LAST_SUPER_ADMIN |
| PATCH | /admin/admins/:id/status | admin | admins.deactivate | `{isActive}` |
| GET | /profile | user | - | `{name,email,profile,preferences,onboardingCompleted}` |
| PATCH | /profile | user | - | `{today?(local YYYY-MM-DD, within 1 day of server date),name?,onboardingCompleted?,profile?{dateOfBirth(YYYY-MM-DD),sex,heightCm,weightKg,activityLevel,fitnessGoal,weightDirection,dietaryPreferences[],workoutsPerWeek},preferences?{weightUnit,heightUnit,volumeUnit}}`. `null` removes an optional profile value. Unknown fields -> 422. Recalculates the target when calculation inputs change; response includes `target: {status: calculated\|unchanged\|manual_kept\|unavailable, ...}` |
| GET | /nutrition/targets/current | user | - | query `date=YYYY-MM-DD` (default today). Returns `{target, isEstimate, disclaimer}` or `{target:null, availability}` |
| GET | /nutrition/targets/history | user | - | query `page,limit`. Newest first |
| PUT | /nutrition/targets/manual | user | - | `{calories,proteinG,carbsG,fatG,fiberG?,today?}`; saved with `source:"manual"` |
| POST | /nutrition/targets/recalculate | user | - | body `{today?}`; back to the calculated target. 422 `PROFILE_INCOMPLETE` with `details.missing` |

| GET | /foods | none | - | published foods only. Query: `q, category(slug), cuisine, diet(comma list, must match all), sort(name\|calories_asc\|calories_desc\|protein_desc), page, limit(max 50)`. Unknown params -> 422 |
| GET | /foods/:id | none | - | published only, else 404 |
| GET | /foods/:id/nutrition | none | - | query `quantity` (0.1-5000 g/ml) OR `servingId` + `count` (0.25-50). 404 `SERVING_NOT_FOUND` |
| GET | /food-categories | none | - | with `foodCount` of published foods |
| GET | /admin/foods | admin | nutrition.view | drafts included. Query `q, status, category(id), page, limit` |
| POST | /admin/foods | admin | nutrition.create | always created as draft. 409 `FOOD_EXISTS`, 422 `CATEGORY_NOT_FOUND` / nutrition checks / fake `verified` |
| GET | /admin/foods/:id | admin | nutrition.view | |
| PATCH | /admin/foods/:id | admin | nutrition.update | partial. Sending `nutrition` or `dataSource` replaces it entirely |
| DELETE | /admin/foods/:id | admin | nutrition.delete | 409 `FOOD_IN_USE` if any user logged it, 409 `FOOD_IN_RECIPE` if a recipe uses it (unpublish instead) |
| POST | /admin/foods/:id/publish | admin | nutrition.publish | |
| POST | /admin/foods/:id/unpublish | admin | nutrition.publish | |
| GET | /admin/food-categories | admin | nutrition.view | with `foodCount` (all statuses) |
| POST | /admin/food-categories | admin | nutrition.create | `{name, description?, sortOrder?}`. 409 `CATEGORY_EXISTS` |
| PATCH | /admin/food-categories/:id | admin | nutrition.update | |
| DELETE | /admin/food-categories/:id | admin | nutrition.delete | 409 `CATEGORY_IN_USE` if foods use it |

| GET | /meals | user | - | query `date` (default today). Returns `{date, meals:{breakfast,lunch,dinner,snack}each{entries,totals}, totals, target, progress}`. Each entry also carries `image` and `foodSlug` (used to find a local picture). `target`/`progress` are null without a target |
| POST | /meals/entries | user | - | `{date, mealType, foodId, quantity}` or `{..., servingId, count}`. Published foods only. Date from 1 year back to tomorrow. 422 `QUANTITY_TOO_LARGE`, `DAY_FULL`, `INVALID_DATE` |
| PATCH | /meals/entries/:id | user | - | `{quantity?` or `count?, mealType?}`. `count` only for entries logged by serving (`NOT_SERVING_ENTRY`). Own entries only (else 404) |
| DELETE | /meals/entries/:id | user | - | own entries only |
| GET | /meals/recent | user | - | query `limit` (1-20, default 10). Foods this user logged lately, each once, newest first: `{items:[{foodId, name, slug, image, mealType, calories, label, quantity}` or `{servingId, count}]}`. Used for "log again" in one tap. Published foods only |
| GET | /meals/summary | user | - | query `from`, `to` (max 62 days). Per-day totals for days that have entries |

| GET | /hydration | user | - | query `date` (default today). `{date, entries[], totalMl, target{ml,effectiveFrom,isDefault}, progress{remainingMl,percent}}` |
| POST | /hydration/entries | user | - | `{date, amountMl}` (10-5000, whole ml). Date from 1 year back to tomorrow. 422 `DAY_FULL`, `DAY_LIMIT` |
| PATCH | /hydration/entries/:id | user | - | `{amountMl}`. Own entries only (else 404) |
| DELETE | /hydration/entries/:id | user | - | own entries only |
| PUT | /hydration/target | user | - | `{ml (500-10000), today?}`. Applies from that day; earlier days keep their target |
| GET | /hydration/summary | user | - | query `from`,`to` (max 62 days). Days with entries only, each with `targetMl` and `percent` |

| GET | /recipes | none | - | published only. Query `q, mealType, cuisine, diet(comma list), page, limit`. Items include `nutritionPerServing` (calculated), `totalMinutes`, `isSample` |
| GET | /recipes/:id | none | - | published only. Query `servings` (0.25-100) scales ingredient amounts; returns `nutritionPerServing`, `nutritionTotal` for the selected servings, `fiberKnown` |
| GET | /admin/recipes | admin | nutrition.view | drafts included. Query `q, status, page, limit` |
| POST | /admin/recipes | admin | nutrition.create | always a draft. Body: name, cuisine, mealTypes, servings, prepMinutes, cookMinutes, ingredients[{food,quantity,note?}], steps[], description?, dietTags?. 409 `RECIPE_EXISTS`, 422 `INGREDIENT_NOT_FOUND` |
| GET | /admin/recipes/:id | admin | nutrition.view | ingredients include their foods |
| PATCH | /admin/recipes/:id | admin | nutrition.update | partial; `ingredients` / `steps` replace the whole list |
| DELETE | /admin/recipes/:id | admin | nutrition.delete | 409 `RECIPE_IN_USE` if in any user's meal plan |
| POST | /admin/recipes/:id/publish | admin | nutrition.publish | 422 `RECIPE_INGREDIENT_UNPUBLISHED` unless every ingredient food is published |
| POST | /admin/recipes/:id/unpublish | admin | nutrition.publish | |
| GET | /meal-plans | user | - | own plans; query `page, limit` |
| POST | /meal-plans | user | - | `{name, startDate}`; max 50 plans (`PLAN_LIMIT`). Returns the plan with its 7 days |
| GET | /meal-plans/:id | user | - | `{plan:{days:[{date, meals:{breakfast..snack:[item]}, totals}]}}`. Items include `available` (false once the recipe is unpublished) and planned `nutrition` |
| PATCH | /meal-plans/:id | user | - | `{name?, startDate?}`; a new start date moves every item by the same number of days |
| DELETE | /meal-plans/:id | user | - | |
| POST | /meal-plans/:id/items | user | - | `{date, mealType, recipeId, servings}`; published recipes only; date must be inside the plan (`DATE_OUTSIDE_PLAN`); max 100 items |
| PATCH | /meal-plans/:id/items/:itemId | user | - | `{servings?, mealType?, date?}` |
| DELETE | /meal-plans/:id/items/:itemId | user | - | |
| POST | /meal-plans/from-template | user | - | `{templateId, startDate, name?}`. Copies a published template into the user's own plan (day 1 = `startDate`). Recipes no longer published are skipped; the response has `{plan, skipped}`. 422 `TEMPLATE_EMPTY` if nothing is available, `PLAN_LIMIT` at 50 plans |
| GET | /meal-plans/shopping-list | user | - | query `planIds` (comma list, 1-10, all must be yours). Generated, not stored: recipe ingredients scaled to the planned servings, identical foods added together, grouped by food category |

| GET | /exercises | none | - | published only. Query `q, category, muscle, equipment, difficulty, page, limit`. Short cards |
| GET | /exercises/:id | none | - | `{exercise, alternatives[]}`. Alternatives are chosen by rule: same category, at least one shared muscle group, ranked by overlap, measurement, different equipment, then difficulty |
| GET | /workout-plans | none | - | published only. Query `q, difficulty, goal, page, limit` |
| GET | /workout-plans/:id | none | - | published only. Days with each exercise's card and a readable `prescription` ("3 x 10 reps", "3 x 30 s", "1 x 2 km (about 15 min)") |
| GET | /admin/exercises | admin | workouts.view | drafts included. Query `q, status, muscle, page, limit` |
| POST | /admin/exercises | admin | workouts.create | always a draft. `mediaUrl` must be https (or empty). 409 `EXERCISE_EXISTS` |
| GET | /admin/exercises/:id | admin | workouts.view | |
| PATCH | /admin/exercises/:id | admin | workouts.update | partial. 409 `EXERCISE_IN_PLAN` when changing `measurementType` of an exercise used in a plan |
| DELETE | /admin/exercises/:id | admin | workouts.delete | 409 `EXERCISE_IN_PLAN` if any plan uses it, 409 `EXERCISE_IN_USE` if a user saved or logged it (unpublish instead) |
| POST | /admin/exercises/:id/publish, /unpublish | admin | workouts.publish | |
| GET | /admin/workout-plans | admin | workouts.view | drafts included |
| POST | /admin/workout-plans | admin | workouts.create | always a draft. 422 `EXERCISE_NOT_FOUND`, 422 `PLAN_EXERCISE_MISMATCH` (message lists each wrong entry, e.g. "Day 1, Plank: needs a duration"), 409 `PLAN_EXISTS` |
| GET | /admin/workout-plans/:id | admin | workouts.view | |
| PATCH | /admin/workout-plans/:id | admin | workouts.update | partial; `days` replaces all days |
| DELETE | /admin/workout-plans/:id | admin | workouts.delete | |
| POST | /admin/workout-plans/:id/publish, /unpublish | admin | workouts.publish | 422 `PLAN_EXERCISE_UNPUBLISHED` unless every exercise in the plan is published |

| GET | /my-workouts | user | - | own saved workouts; query `page, limit` |
| POST | /my-workouts | user | - | `{name, exercises[{exercise,sets,reps?,durationSeconds?,distanceMeters?,restSeconds?,note?}]}`; published exercises only; fields must fit each exercise's measurement type (`WORKOUT_EXERCISE_MISMATCH`); max 50 (`WORKOUT_LIMIT`) |
| POST | /my-workouts/from-plan | user | - | `{planId, dayId}` copies a plan day into the user's own workouts |
| GET / PATCH / DELETE | /my-workouts/:id | user | - | own workouts only (else 404) |
| POST | /workout-sessions | user | - | `{date, from:{type:"plan",planId,dayId} \| {type:"custom",workoutId} \| {type:"freeform",name?}}`. 409 `SESSION_IN_PROGRESS` with `details.sessionId` if one is already open |
| GET | /workout-sessions | user | - | own sessions; query `status, from, to, page, limit`; each with totals |
| GET | /workout-sessions/:id | user | - | session with per-exercise summaries; while in progress also `previous` performance per exercise |
| PUT | /workout-sessions/:id/exercises/:entryId/sets | user | - | `{sets:[{reps?,weightKg?,durationSeconds?,distanceMeters?,completed}]}` replaces that exercise's sets (max 20). 422 `INVALID_SET`, 409 `SESSION_COMPLETED` |
| POST | /workout-sessions/:id/exercises | user | - | `{exerciseId}` adds a published exercise |
| DELETE | /workout-sessions/:id/exercises/:entryId | user | - | |
| POST | /workout-sessions/:id/finish | user | - | `{notes?}`; needs at least one completed set (`NO_COMPLETED_SETS`) |
| DELETE | /workout-sessions/:id | user | - | discards or deletes |
| GET | /workout-sessions/summary | user | - | query `from, to` (max 62 days); completed sessions grouped by day, days without one are absent |
| GET | /workout-sessions/exercise-history/:exerciseId | user | - | `{history[] (oldest first), personalBests}` from completed sessions |

| PUT | /progress/measurements | user | - | `{date, metric, value}`; replaces that metric's value for the day. Range checked per metric |
| GET | /progress/measurements | user | - | query `metric, from, to`; oldest first (max 1000) |
| GET | /progress/measurements/latest | user | - | latest value per metric |
| DELETE | /progress/measurements/:id | user | - | own entries only |
| GET | /progress/overview | user | - | query `period=week\|month`, `date`, `today`. Per-day series (null where nothing was logged), nutrition/hydration/workout/measurement summaries. See PROGRESS_RULES.md |
| GET | /goals | user | - | query `status` (default active), `today`. Each goal with calculated progress |
| POST | /goals | user | - | `{type, target, today?}` or `{type:"measurement_target", metric, target}`. 409 `GOAL_EXISTS`, 422 `GOAL_LIMIT`, 422 `NO_MEASUREMENT` |
| PATCH | /goals/:id | user | - | `{target?, status?}` |
| DELETE | /goals/:id | user | - | |
| GET | /account/export | user | - | JSON download of the user's own data. Limited to 5 per hour (429 `RATE_LIMITED`) |
| POST | /account/delete | user | - | `{password}`; permanently deletes the account and all its data. 401 `INVALID_CREDENTIALS` if the password is wrong |

| GET | /admin/dashboard | admin | none required; sections depend on permissions | `{generatedAt, sections}`. `users` needs users.view (totals, status counts, new users, registrations per day for 30 days); `engagement` needs analytics.view (active users, see definition in the response); `content` needs nutrition.view (foods, recipes) and/or workouts.view (exercises, plans); `recentActivity` needs audit_logs.view. Sections you may not see are absent |
| GET | /admin/users | admin | users.view | query `q, status, page, limit`. Account fields only (id, name, email, status, onboardingCompleted, createdAt) |
| GET | /admin/users/:id | admin | users.view (+ analytics.view for `activity`) | `{user, activity?}`. Activity = counts for the last 30 days, last activity date, `hasLoggedData`, and weekly goals' counts. No health data, meal contents or measurement values |
| PATCH | /admin/users/:id/status | admin | users.suspend | `{status: active\|suspended, reason?}`. Suspending signs the user out immediately. 409 `USER_DEACTIVATED` for accounts closed by the user. Audited |
| POST | /admin/users/:id/delete | admin | users.delete | `{confirmEmail, reason?}`; 422 `CONFIRMATION_MISMATCH` unless the email matches. Deletes the account and all its data. Audited (id and reason only) |

| GET | /admin/reports/:report | admin | analytics.view | `:report` is one of `user-activity, nutrition, workouts, goals, content, operations`. Query `from, to` (default last 30 days, max 92 days; 422 `INVALID_RANGE`). Returns `{report, from, to, definition, summary[], tables[]}`; each table has `name, title, columns, rows` (and `chart` for daily tables). Aggregated only; "top" lists hide items used by fewer than 3 people |
| GET | /admin/reports/:report/export | admin | analytics.export | CSV of one table (`table` query, default the first). Formula-safe CSV. Every export is written to the audit log (`report.export`). 404 for an unknown table |

| GET | /settings/public | none | - | `{registrationOpen, publicContentBrowsing, imperialUnitsEnabled}`: the only settings anyone can read |
| GET | /admin/settings | admin | settings.view | every setting with `label, description, type, value, default, min, max, unit, updatedAt` |
| PUT | /admin/settings/:key | admin | settings.update | `{value}`. Keys: `registrationOpen` (boolean), `defaultHydrationTargetMl` (whole number 500-10000), `publicContentBrowsing` (boolean). 404 for any other key, 422 for a bad value. Audited with the old and new value |

Behaviour: when `registrationOpen` is false, `POST /auth/register` returns 403 `REGISTRATION_CLOSED`. When `publicContentBrowsing` is false, `/foods`, `/food-categories`, `/recipes`, `/exercises` and `/workout-plans` return 401 to visitors who are not signed in.
`defaultHydrationTargetMl` is used for everyone who has not chosen a water target.

Common errors for protected routes: 401 `TOKEN_MISSING | TOKEN_INVALID | SESSION_EXPIRED | SESSION_INVALID`, 403 `PERMISSION_DENIED | CSRF_INVALID | ACCOUNT_INACTIVE`.

## Content management
Public landing-page content. One `ContentItem` collection; `type` is one of `banner`, `announcement`, `nav`, `faq`, `section`, `seo`.
Text only (no `<` or `>`); links must be a site path (`/foods`) or a full `https://` address. New items are always drafts; only publishing makes them visible.

| Method | Path | Auth | Permission | Notes |
|---|---|---|---|---|
| GET | /content | none | - | Published items inside their schedule, grouped: `{banners, announcements, navigation:{header,footer}, faqs, sections, seo}`. Sorted by `sortOrder`. Cached 30 s. Not affected by the public-browsing setting |
| GET | /admin/content | admin | content.view | Paginated; filters `type`, `status` |
| POST | /admin/content | admin | content.update | `{type, title, body?, linkUrl?, linkLabel?, slot?, sortOrder?, startsAt?, endsAt?}`. Per-type rules below. 422 on rule violations, 409 `SEO_EXISTS` if the page already has an SEO entry |
| GET | /admin/content/:id | admin | content.view | |
| PATCH | /admin/content/:id | admin | content.update | Same fields except `type` (cannot change). `null` clears `startsAt`/`endsAt` |
| DELETE | /admin/content/:id | admin | content.update | Deleting a **published** item also needs `content.publish` |
| POST | /admin/content/:id/publish | admin | content.publish | Audited as `content.publish` |
| POST | /admin/content/:id/unpublish | admin | content.publish | Audited as `content.unpublish` |

Per-type rules (`backend/config/contentTypes.js`): banner (title 100, body 300 optional, optional link+label, schedulable); announcement (title 100, body 600 required, optional link, schedulable);
nav (title 30, link required, `slot` header|footer); faq (question 200, answer 1500, no link); section (title 100, body 1500, `slot` home, optional link);
seo (title 70, description 160, `slot` = home|foods|recipes|exercises|workout-plans, one per page). Schedules apply to banners and announcements only; the end must be after the start.
All create/update actions are audited (`content.create`, `content.update`, `content.delete`).

## Official meal plan templates
Admin-managed one-week plans (day 1-7, not dates). Users copy one with `POST /meal-plans/from-template`; the copy is independent of the template.
Nutrition is always calculated from the recipes' foods.

| Method | Path | Auth | Permission | Notes |
|---|---|---|---|---|
| GET | /meal-plan-templates | none* | - | Published only; query `page, limit, diet` (comma list). Items: `{id, name, slug, description, dietTags, itemCount, averageDailyCalories}`. *Behind the public-browsing setting like recipes |
| GET | /meal-plan-templates/:id | none* | - | `{template:{days:[{day, meals:{breakfast..snack:[item]}, totals}]}}`; items carry `available` and planned `nutrition` |
| GET | /admin/meal-plan-templates | admin | nutrition.view | Paginated; filters `q`, `status` |
| POST | /admin/meal-plan-templates | admin | nutrition.create | `{name, description?, dietTags?, items?:[{day 1-7, mealType, recipeId, servings}]}`. Always a draft. 409 `TEMPLATE_EXISTS`, 422 `RECIPE_NOT_FOUND`; the same recipe cannot repeat in one meal |
| GET | /admin/meal-plan-templates/:id | admin | nutrition.view | `{template, editable}` (`editable` = plain items for the form) |
| PATCH | /admin/meal-plan-templates/:id | admin | nutrition.update | Any of the create fields. A published template may only use published recipes |
| DELETE | /admin/meal-plan-templates/:id | admin | nutrition.delete | Users' copies are unaffected |
| POST | /admin/meal-plan-templates/:id/publish | admin | nutrition.publish | Needs at least one meal and all recipes published (`TEMPLATE_EMPTY`, `TEMPLATE_RECIPE_UNPUBLISHED`) |
| POST | /admin/meal-plan-templates/:id/unpublish | admin | nutrition.publish | |

A recipe used in a template cannot be deleted (`RECIPE_IN_USE`). Audit actions: `mealPlanTemplate.create|update|publish|unpublish|delete`.

## Units setting
Platform setting `imperialUnitsEnabled` (default on). When off, `PATCH /profile` rejects newly choosing `lb`, `ft_in` or `fl_oz` (422 `UNIT_NOT_AVAILABLE`);
people already using an imperial unit may keep it or switch to metric. Stored data is always metric, so turning the setting off or on never changes or loses data.

## Images (Cloudinary)
Pictures live on Cloudinary; the database stores only `image: {url, publicId, width, height}`. Public responses show `image` as the address string or `null`
(foods, recipes, exercises and their cards, workout plans, meal plan templates, hero banners; the dashboard's meal cards use the first logged food that has one). The browser asks Cloudinary for resized copies.
Uploads are off until `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` are set (503 `IMAGES_NOT_CONFIGURED`). The secret never reaches the browser: files go browser -> this API -> Cloudinary.

| Method | Path | Permission | Notes |
|---|---|---|---|
| GET | /admin/images/status | admin | `{configured}` |
| PUT | /admin/images/:kind/:id | by kind | multipart, one file in field `image`. JPEG, PNG or WebP (checked by content, not by name), max 5 MB. Uploads the new picture, saves it, then deletes the old one. 413 `IMAGE_TOO_LARGE`, 422 `IMAGE_TYPE` / `IMAGE_MISSING` / `IMAGE_NOT_USED` |
| DELETE | /admin/images/:kind/:id | by kind | Removes the picture from the record and from Cloudinary |

`kind` and permission: `food`, `recipe`, `meal-plan-template` need `nutrition.update`; `exercise`, `workout-plan` need `workouts.update`; `content` needs `content.update` (only hero items use a picture).
Deleting an item also deletes its picture (best effort). Audit actions: `image.update`, `image.delete`.

## Hero banners
Content type `hero` with `slot` `landing` or `dashboard` (one per place; 409 `HERO_EXISTS`). Fields: title (80), optional text (300), optional link + label, and a picture.
`GET /content` returns `hero: {landing: {id, title, body, link, image}, dashboard: {...}}` for the published ones.
