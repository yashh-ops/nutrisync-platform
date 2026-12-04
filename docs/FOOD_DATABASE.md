# Food database

## Definitions (the same everywhere in the app)
- Nutrition values are stored **per 100 g** or **per 100 ml** (`baseUnit`). Nothing else is stored per serving.
- **Carbohydrates are total carbohydrates, including fibre**, as on a nutrition label.
- `fiberG`, `sugarG`, `saturatedFatG` and `sodiumMg` are optional. A missing value means "unknown", never zero, and is left out of results.
- A **serving** is just a label plus an amount in g/ml (for example `1 medium roti = 40 g`). Serving maths always converts to g/ml first.
- Calculation (`services/foodService.js`): `value x quantity / 100`. Calories are rounded to whole numbers, everything else to 1 decimal.
  Screens ask the API (`GET /foods/:id/nutrition`) instead of doing their own maths, so one food always shows the same numbers.

## Data-quality checks (`services/foodRules.js`, enforced by the model)
Protein + carbs + fat must not exceed 100 g; fibre and sugar cannot exceed carbs; saturated fat cannot exceed fat;
calories must be within 30% (at least 30 kcal) of `4 x protein + 4 x carbs + 9 x fat`. They catch typos, not wrong-but-consistent numbers.
Known limitation: foods whose energy comes from alcohol or sugar alcohols may be rejected by the calorie check.

## Sources and verification
Each food has `dataSource.kind` (`sample`, `reference_database`, `manufacturer_label`, `other`), `notes`, and `verified`.
**`verified: true` requires a non-sample source with notes**, so seeded sample data can never be labelled verified.

## Seed data
`npm run seed` fills a new database with 347 foods in 10 categories, 64 recipes, 157 exercises, 17 workout plans, 6 official meal plan templates and the landing-page content (including two hero banners). Pictures are added separately: see "Pictures (Cloudinary)" in the README.
`npm run seed:check` validates every data file without a database (nutrition rules, duplicates, recipe and plan references, prescription rules, content rules).
Each step only adds what is missing (matched by slug, or by type + title for content) and never overwrites admin edits. `-- --draft` saves everything as drafts.
- **Foods:** the first 46 (`data/foods.js`) are flagged `sample`. The other 301 (`data/foodsExtended.js`, `data/foodsMore.js`) are saved as source `other`. All values are rounded, typical figures per 100 g or ml written to be consistent with IFCT 2017 and USDA FoodData Central, but they were **not checked item by item**. None is `verified`. Spot-check before relying on any number.
- **Recipes:** ingredients are food slugs with amounts for the whole recipe; nutrition is calculated from the foods. Extended recipes get a diet tag only when every ingredient has it. Saved with `isSample: true`.
- **Exercises and workout plans:** short general instructions and programmes, saved with `isSample: true`. They have **not been reviewed by a qualified coach or physiotherapist**.
- **Meal plan templates:** portions are scaled so each template lands near its stated calories (about 1,500 to 2,450 kcal a day); descriptions quote the calculated averages.
- **Content:** menu links, one banner, two announcements, two sections, eight FAQs and SEO text for five pages, written to match what the app does.

## Diet tags
`dietTags` lists the diets a food suits: `vegan` foods carry vegan, vegetarian and eggetarian; dairy foods carry vegetarian and eggetarian;
egg carries eggetarian; meat and fish carry non_vegetarian; `gluten_free` and `dairy_free` are added where they apply.
Tags are editorial. Always check labels for allergies.

## Publishing
New foods are drafts. Only `nutrition.publish` can publish or unpublish. Public endpoints return published foods only
and use an allowlist of fields. Search is a case-insensitive "contains" match on name and aliases, with the search text escaped.
That is fine for hundreds or a few thousand foods; a MongoDB text or Atlas Search index would be the next step for much larger data.

## Deleting
Deleting a food is allowed for `nutrition.delete`. A food that was logged by a user, or is used in a recipe, cannot be deleted (409); unpublish it instead.
