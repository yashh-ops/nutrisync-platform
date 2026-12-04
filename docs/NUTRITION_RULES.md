# Nutrition target rules

All numbers are **estimates for general guidance**, produced by fixed rules in `backend/services/nutritionCalculator.js`.
There is no AI. The app never claims to diagnose, treat or replace advice from a doctor or dietitian.

## Who gets a calculated target
Adults (18+) with: date of birth, height, weight, activity level and fitness goal. Sex is optional.
Under-18s do not get automatic targets (the formula is not meant for them). If something is missing, the API says exactly which fields.

## Steps
1. **Resting energy (BMR)**, Mifflin-St Jeor: `10 x weight(kg) + 6.25 x height(cm) - 5 x age + constant`. Constant: male +5, female -161, not given -78 (midpoint).
2. **Daily energy (TDEE)** = BMR x activity factor: sedentary 1.2, light 1.375, moderate 1.55, active 1.725, very active 1.9.
3. **Goal adjustment:** general nutrition 0%, maintenance 0%, muscle building +10%, weight management -15% (lose, the default) or +10% (gain).
4. **Minimum:** never below 1,200 kcal (female), 1,500 (male), 1,350 (not given). When applied, the response says so.
5. **Protein** (g per kg body weight): general 1.0, maintenance 1.2, weight loss 1.6, weight gain 1.4, muscle building 1.8.
6. **Fat** = 25% of calories / 9. **Carbohydrates** = remaining calories / 4 (never below 0). **Fibre** = 14 g per 1,000 kcal.

All outputs are rounded to whole numbers. Every calculated target is stored with `basis`, `inputs` and `assumptions`, so the app can show "how this was calculated".
The constants are common general-purpose defaults, not clinical prescriptions; they are easy to review in one file.

## Calculated vs entered
Each target has `source: "calculated"` or `"manual"` (typed by the user). A manual target is **not** overwritten when the profile changes;
`POST /nutrition/targets/recalculate` returns to the calculated one.

## History
A new row (`NutritionTarget`) is written only when the numbers change. The target for a date is the latest row on or before it,
so past days keep the target that applied then. Dates are `YYYY-MM-DD` strings; the server uses its UTC date for new rows, which may differ from the user's local date by up to one day.

## Daily totals and progress (`services/mealService.js`)
- Each diary entry stores its own nutrient totals (rounded: calories whole, others 1 decimal). A day's total is the sum of its entries, calories rounded to whole numbers and the rest to 1 decimal.
- Fibre only counts entries where it is known. `entriesMissingFiber` reports how many were left out, so an unknown value is never silently treated as zero.
- `remaining = target - eaten` (negative when above the target; it is information, not a failure). `percent = round(eaten / target x 100)`, not capped; screens cap the bar width, not the number.
- A day with no entries shows zeros for that day only. Missing days are never filled in on charts or summaries.
- The target used for a day is the one that applied on that date (see "History" above).

## Hydration
- Amounts are stored in whole millilitres; screens convert to fl oz (US, 29.5735 ml) when the user prefers it.
- The default daily target is 2,000 ml and is clearly labelled as a default until the user chooses their own (500 to 10,000 ml). It is a placeholder starting point, not a personal recommendation.
- Like calorie targets, water targets keep a dated history: each day uses the target that applied on that day.
- `remaining = target - drunk` (negative above the target); `percent = round(drunk / target x 100)`, not capped. Days with no entries are absent from history.

## Recipes and meal plans
- A recipe lists ingredients as `food + amount (g/ml)` for the whole recipe. Nutrition is **calculated from the foods every time**, never stored, so editing a food changes every recipe that uses it.
- Calculation: add up each ingredient's `value x amount / 100`, divide by the number of servings, then round once (calories whole, others 1 decimal).
- Fibre is shown only when it is recorded for **every** ingredient; otherwise it is left out instead of showing a partial number.
- Scaling to N servings multiplies ingredient amounts by `N / recipe servings` (rounded to 1 decimal). Per-serving nutrition does not change.
- A planned meal contributes `nutrition per serving x planned servings`. A plan's day total is the sum of its meals; plans always show all seven days, but totals only reflect what was planned.
- The shopping list scales each planned recipe to the planned servings, then adds identical foods together (g and ml stay separate by food). It is generated on request and not stored.
- A recipe can only be published when all its ingredient foods are published.
