# Adding pictures to NutriSync (local first, Cloudinary later)

## How it works

Every food, recipe, exercise, workout plan, meal plan template and the two banners can show a picture. The website picks it like this:

1. **Cloudinary picture**, if an admin uploaded one in the admin panel. This always wins.
2. **Local file** in this folder, named after the item (you add these by hand, and they are pushed to GitHub with the project).
3. **Nothing.** The card just has no picture area (no grey boxes).

So today you add local files. Later, when you create a new food or banner in the admin panel and upload a picture there, it comes from Cloudinary, and the old local files keep working for everything else. Nothing needs to be changed in the code.

## Where each file goes

All paths are inside `frontend/public/images/`.

| Folder | How many | Example file name | Shape |
|---|---|---|---|
| `foods/` | 347 | `foods/roti-whole-wheat-chapati.jpg` | 4:3, 1000 x 750 px |
| `recipes/` | 64 | `recipes/dal-tadka-with-jowar-roti.jpg` | 4:3, 1000 x 750 px |
| `exercises/` | 157 | `exercises/push-up.jpg` | 4:3, 1000 x 750 px |
| `workout-plans/` | 17 | `workout-plans/home-bodyweight-basics.jpg` | 4:3, 1000 x 750 px |
| `meal-plan-templates/` | 6 | `meal-plan-templates/balanced-vegetarian-week.jpg` | 4:3, 1000 x 750 px |
| `content/` | 2 | `content/hero-landing.jpg`, `content/hero-dashboard.jpg` | 16:9, 1600 x 900 px |

The exact name for every item is in:

- `FILENAMES.csv` in this folder (open it in Excel; the `done` column is for your own ticks), and
- `_FILE_NAMES.txt` inside each folder (`file name  <-  item`).

## The naming rule

The file name (without the extension) must be the item's **slug**: the name in lower case, every run of other characters turned into one hyphen, apostrophes removed. `Roti (whole wheat chapati)` becomes `roti-whole-wheat-chapati.jpg`. Do not type slugs yourself, copy them from the list.

- Extensions: `.jpg`, `.jpeg`, `.png` or `.webp`. Mixing them is fine.
- Capital letters are ignored, but keep names lower case to stay tidy.
- Windows: turn on File Explorer > View > Show > **File name extensions**, otherwise you end up with `roti.jpg.jpg`.
- Size: keep each picture **under 200 KB**. 593 pictures at 1 MB each would make a 600 MB repository. Resize to the width above and compress with squoosh.app or tinypng.com first.
- Banners: the text sits on the left, so keep the main subject on the right.

## Steps

1. Put your pictures in the folders above.
2. In `frontend`, run `npm run images:check`. It shows how many are done per folder, which names do not match (with a "did you mean" hint), and which files are too large.
3. Refresh the browser. While developing there is nothing to rebuild: the app reads the folder on every refresh. (Production: run `npm run build` again, the list is rebuilt automatically.)
4. Commit and push as usual: `git add frontend/public/images` then commit.

You can add them in batches. An item without a file shows no picture.

## Logo (temporary)

`frontend/public/brand/logo-mark.svg` is a placeholder. Replace the file (keep the name) and the logo changes everywhere: sidebar, headers, sign in and register. Replace `frontend/public/favicon.svg` for the browser tab icon. Do the same in `admin/public/brand/` and `admin/public/favicon.svg` for the admin app. If your logo is a PNG, change `MARK` in `src/constants/brand.js` to `'/brand/logo-mark.png'`.

## Later: Cloudinary

1. Make a free account at cloudinary.com and copy the cloud name, API key and API secret (Dashboard > API Keys).
2. Put them in `backend/.env` as `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, then restart the backend. The secret stays on the server only.
3. In the admin panel open a food, recipe, exercise, workout plan or template and use **Upload picture** (or **Replace picture**). For banners go to **Content > Hero banners**. The item must be saved first.
4. New items you create later get their picture this way. The website shows the Cloudinary picture first and falls back to the local file.

Move all local pictures to Cloudinary in one go (optional, needs the items seeded and the three values above):

```
cd backend
npm run seed:images:local -- --dry-run     # preview
npm run seed:images:local                  # upload and attach
```

After that you can delete the local files if you want; the website keeps working from Cloudinary. Behind a Content-Security-Policy allow `img-src https://res.cloudinary.com`.

Note: the admin panel's lists and Picture box show Cloudinary pictures only. Local files appear on the website, not in the admin.

## If a picture does not show

| What you see | Fix |
|---|---|
| No picture on the card | The name does not match. Run `npm run images:check`. |
| Still nothing after adding | Hard refresh (Ctrl+Shift+R). In production, rebuild. |
| Picture looks cropped | Cards crop to 4:3 and detail pages to 16:9. Keep the subject in the middle. |
| Page feels slow | Files are too large. Compress them under 200 KB. |
| Uploaded a Cloudinary picture but the old one shows | Hard refresh; the Cloudinary picture always wins once saved. |


## Pictures that ship with the app
`public/images/ui/` holds fixed pictures used for banners, food category tiles and workout fallbacks (see `src/constants/uiImages.js`). They are not part of the item list in `FILENAMES.csv` and `npm run images:check` ignores them. To improve one, replace the file with a sharper picture of the same name and a similar shape.
