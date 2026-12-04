# Seeding data and adding pictures (step by step)

> **Local pictures first.** The website also shows pictures kept in `frontend/public/images/<folder>/<slug>.jpg` (added by hand, committed to Git). Order: a Cloudinary picture (uploaded in the admin panel) wins, then the local file, then no picture. See `frontend/public/images/README.md` for the file names and steps, and `npm run seed:images:local` (in `backend`) to move the local files to Cloudinary later. The rest of this guide covers the Cloudinary route.

Two jobs:

1. **Seed the database** with foods, recipes, exercises, workout plans, meal plan templates and landing-page content.
2. **Add the pictures** for that data. The first time you do it in bulk with scripts (your own files, or photos found for you automatically). After that you add or change them one by one in the admin panel.

Commands are for Windows PowerShell and also work on Mac/Linux. Replace the path with your project folder, for example `D:\Projects\NutriSync-complete\NutriSync`.

---

## 0. What you need

| Need | Where |
|---|---|
| Node.js 20 or newer | `node -v` |
| MongoDB Atlas database | free cluster at mongodb.com; the connection string goes in `MONGODB_URI` |
| Cloudinary account | free account at cloudinary.com (stores and serves the pictures) |
| Pexels API key (optional) | free at pexels.com/api, only if you want photos found for you |
| Packages installed | `npm install` in `backend`, `frontend` and `admin` |

---

## 1. Fill in `backend/.env`

```
MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster.mongodb.net/nutrisync?retryWrites=true&w=majority
JWT_SECRET=...long random value...
ADMIN_JWT_SECRET=...a different long random value...

CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=your-secret

# only for the automatic photo finder
PEXELS_API_KEY=your-pexels-key
```

- Cloudinary values: cloudinary.com > Dashboard > **API Keys** > copy Cloud name, API Key, API Secret.
- No spaces around `=`. Never put the secrets in the `frontend` or `admin` folders. Restart the backend after editing.
- Make a random secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

---

## 2. Seed the data (in `backend`)

```powershell
cd D:\Projects\NutriSync-complete\NutriSync\backend
npm install
npm run seed:check
npm run seed
```

`seed:check` needs no database and should end with:
`Seed data OK: 347 foods, 64 recipes, 157 exercises, 17 workout plans, 6 meal plan templates, 27 content items.`

`seed` runs five steps in order (foods, recipes, workouts, templates, content). It only **adds what is missing** and never overwrites admin edits, so it is safe to run again. If you seeded an older version before, run it again: it adds the new foods, recipes, plans and the two hero banners.

| Option | What it does |
|---|---|
| `npm run seed -- --draft` | saves everything as drafts, so you review and publish in the admin panel |
| `npm run seed -- --only=foods,recipes` | runs only those steps (`foods`, `recipes`, `workouts`, `templates`, `content`) |

The nutrition values are rounded estimates, and the exercises and plans have not been reviewed by a coach: check them before real use.

### Create the admin account (separate from seeding)

```powershell
$env:SUPER_ADMIN_NAME="Your Name"
$env:SUPER_ADMIN_EMAIL="you@example.com"
$env:SUPER_ADMIN_PASSWORD="a-long-password-12-chars-plus"
npm run admin:create-super
```

Expected: `Super Admin created: you@example.com`. Password: 12+ characters with a letter and a number.

---

## 3. Pictures in bulk (first time)

### 3.1 Create the folders and the file-name list

```powershell
npm run seed:images:list
```

This creates `backend/seed-images/` with these folders and shows how many pictures each expects:

| Folder | Items | Example file name |
|---|---|---|
| `foods` | 347 | `foods\roti-whole-wheat-chapati.jpg` |
| `recipes` | 64 | `recipes\dal-tadka-with-jowar-roti.jpg` |
| `exercises` | 157 | `exercises\push-up.jpg` |
| `workout-plans` | 17 | `workout-plans\home-bodyweight-basics.jpg` |
| `meal-plan-templates` | 6 | `meal-plan-templates\balanced-vegetarian-week.jpg` |
| `content` | 2 | `content\hero-landing.jpg` and `content\hero-dashboard.jpg` |

It also writes `FILENAMES.csv` (every expected file name; open it in Excel) and a short `README.txt`.

The file name (without the extension) must equal the **slug** in the second column of `FILENAMES.csv`. A slug is the name in lower case with every run of other characters turned into one hyphen and apostrophes removed:
`Roti (whole wheat chapati)` becomes `roti-whole-wheat-chapati`. Copy slugs from the CSV instead of typing them.

### 3.2 Option A: let the script find photos for you (Pexels)

```powershell
npm run seed:images:download -- --dry-run     # shows what it would search for, downloads nothing
npm run seed:images:download                  # downloads up to 90 missing pictures
npm run seed:images:download -- --only=content   # just the two hero banners
npm run seed:images:download -- --only=foods --limit=150
```

How it works: for each item without a file it searches Pexels by its name (for example "Roti food", "Push-up exercise"), saves the best landscape result as `seed-images/<folder>/<slug>.jpg`, and never reuses the same photo for two items. Files already in a folder are never replaced.

Things to know:
- **It searches by name, so some photos will be wrong or generic.** Regional dishes and specific exercises are the most likely. Plan to review and swap a share of them.
- **Rate limit.** The free key allows roughly 200 searches an hour, so a run handles up to 90 items. When it says the limit is reached, wait about an hour and run the same command again: finished pictures are kept and it continues. You can ask Pexels for a higher limit.
- **Review:** open `backend\seed-images\REVIEW.html` in your browser. Every downloaded picture is shown with its item name and file. Amber cards are ones where the photo description did not mention the item, so check those first.
- **Replace a wrong one:** delete that file in the folder, then run the download command again. It picks the next best photo for the missing file.
- **Better search words:** about 90 tricky items (regional dishes, yoga poses, gym movements) already have curated searches in `scripts/data/imageQueries.js`. To override or add one, create `seed-images\queries.json` such as `{ "foods/idiyappam": "string hoppers rice noodles" }`, delete the wrong file and run again.
- **Credit.** Pexels asks that you credit Pexels and the photographers. `CREDITS.csv` lists the photographer and the photo page for each picture. Read Pexels' current licence and API terms before launch; a simple "Photos from Pexels" link in the footer (add it in the admin panel under Content > Navigation) is a common way to do it.

### 3.3 Option B: your own pictures

Put your files in the folders, named by slug. Mix and match with option A: the download script skips any file that already exists.

| Rule | Value |
|---|---|
| Formats | `.jpg`, `.jpeg`, `.png`, `.webp` |
| Size | up to 10 MB each in the bulk upload (the admin panel later allows 5 MB) |
| Real type | must really be a JPEG/PNG/WebP. A file only **renamed** from HEIC, AVIF, GIF or SVG is rejected |
| Shape: foods, recipes, exercises, plans, templates | landscape 4:3, for example 1200 x 900 px |
| Shape: hero banners | wide 16:9, for example 1600 x 900 px, with the main subject on the right because the text sits on the left |

Use your own photos or ones you hold a licence for. On Windows turn on File Explorer > View > Show > File name extensions so you do not end up with `roti.jpg.jpg`.

### 3.4 Upload to Cloudinary and attach to the items

```powershell
npm run seed:images -- --dry-run     # preview
npm run seed:images -- --only=content    # heroes first
npm run seed:images                  # everything that is in the folders
```

For each file it finds the item with that slug, skips it if the item already has a picture (add `--replace` to overwrite), checks it is a real image, uploads it to Cloudinary under `nutrisync/<folder>/<slug>`, and saves the link. Running again is safe (fixed Cloudinary ids, no duplicates), so you can work in batches with `--only=foods`, `--only=recipes,workout-plans`, and so on.

The summary tells you what is left, for example:

```
Uploaded: 40. Skipped (already had a picture): 12.
No matching item for 2 file(s). Check the spelling against seed-images/FILENAMES.csv:
- foods/roti-wheat.jpg
Still without a picture: 307 in foods
```

An item without a picture just shows no picture area; the card stays tidy.

---

## 4. Add or change pictures later in the admin panel

1. Sign in to the admin app.
2. Open the item: **Foods**, **Recipes**, **Exercises**, **Workout plans** or **Meal plan templates**, then click its name.
3. In the **Picture** box press **Upload picture**, **Replace picture** or **Remove**. JPEG, PNG or WebP, up to 5 MB. A new picture replaces the old one and the old file is deleted from Cloudinary.
4. The item must already be saved (you cannot add a picture while creating; save, then add it), and your role needs the update permission.

### Hero banners

1. Admin app > **Content** > **Hero banners**. There is one for the **Landing page** and one for the **Dashboard (signed in)**.
2. **Edit**: change the headline, text, button link and label, and use the **Picture** box.
3. Make sure it shows **Published** (press **Publish** if it says Draft). Visitors see changes within about a minute.
4. Without a hero, the landing page still opens with a default green banner and headline; with one, your text and picture are used.

---

## 5. Check it works

- Landing page: hero banner with a greeting that matches the time (morning, afternoon, evening, night).
- Foods, Recipes, Exercises, Workouts: cards with pictures where you added them.
- After signing in: dashboard hero, and the meal cards show a picture when a logged food has one.
- Phone view: the floating bottom bar slides away while you scroll and comes back when you stop.
- Cloudinary **Media Library**: folders `nutrisync/foods`, `nutrisync/recipes`, and so on.

---

## 6. Troubleshooting

| What you see | Fix |
|---|---|
| `Set CLOUDINARY_CLOUD_NAME, ... in backend/.env first.` or "Image uploads are not set up yet" | The three Cloudinary values are missing or empty. Fill them, save, restart the backend |
| Cloudinary says invalid signature / not accepted | Wrong key or secret, or a stray space or quote in `.env` |
| `Add PEXELS_API_KEY=... to backend/.env first` | Get a free key at pexels.com/api |
| `Pexels rate limit reached` | Wait about an hour and run the same command again |
| `backend/seed-images/ does not exist` | Run `npm run seed:images:list` first |
| `no matching item: foods/xxx.jpg` | The file name is not a slug in `FILENAMES.csv`, or `npm run seed` was not run |
| `(not a real JPEG, PNG or WebP)` | The file was renamed from another type. Re-export as JPG or PNG |
| `(over 10 MB)` | Export a smaller version |
| Everything shows `Skipped` | Those items already have pictures. Add `--replace` to overwrite |
| A card shows no picture | None added yet, or the file name did not match. Run `--dry-run` to see it listed |
| Picture not visible after upload | Hard refresh (Ctrl+Shift+R). Behind a Content-Security-Policy, allow `img-src https://res.cloudinary.com` |
| Seed cannot connect | Check `MONGODB_URI`, Atlas Network Access (your IP), and URL-encode special characters in the password |
| Admin login says it cannot reach the server | The backend is not running: `npm run dev` in `backend` |
| Admin login says invalid email or password | The admin was never created: run `npm run admin:create-super` |

## 7. Good to know

- Cloudinary's free plan has storage and bandwidth limits: check cloudinary.com/pricing before uploading hundreds of large files.
- Removing a picture in the admin panel, or deleting an item, deletes the file from Cloudinary too. There is no bulk "remove all pictures" command.
- Keep your original files. Do not commit `backend/.env` or `seed-images` to a public repository.
- New items added to the seed data appear in `FILENAMES.csv` after you run `npm run seed:images:list` again (run `npm run seed` first so they exist in the database).

## 8. Quick checklist

```
[ ] backend/.env: MONGODB_URI, both JWT secrets, 3 CLOUDINARY values (+ PEXELS_API_KEY if you want auto photos)
[ ] npm install, npm run seed:check, npm run seed
[ ] npm run admin:create-super
[ ] npm run seed:images:list
[ ] npm run seed:images:download -- --only=content   (or put hero-landing.jpg and hero-dashboard.jpg in seed-images\content)
[ ] npm run seed:images -- --only=content
[ ] repeat download + upload for foods, recipes, workout-plans, exercises (in batches)
[ ] review REVIEW.html, delete wrong files, download again, upload again
[ ] from then on, change pictures in the admin panel
```
