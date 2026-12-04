# Admin flow

1. **No public signup.** The first Super Admin is created with `npm run admin:create-super`. Super Admins create other admins (Nutrition, Workout) and can grant or revoke individual permissions.
2. **Sign in** at the admin app. Menus show only what the admin's permissions allow; the API enforces it regardless.
3. **Dashboard:** metrics by permission (users, activity, content counts, recent actions).
4. **Content work:** Foods and categories, Recipes and Meal plan templates (`nutrition.*`; a template is publishable once all its recipes are published) · Exercises and Workout plans (`workouts.*`). Create as draft -> review -> publish (needs the publish permission).
5. **Landing-page content** (`content.*`): add banners, announcements, menu links, FAQs, sections and SEO text as drafts, then publish. Schedule banners/announcements with start/end times.
6. **Users** (`users.*`): search, see privacy-limited detail, suspend/reactivate (signs them out at once), delete with typed confirmation.
7. **Reports** (`analytics.view`; CSV needs `analytics.export`): aggregated, small groups suppressed.
8. **Settings** (`settings.*`: registration, default water target, public browsing, imperial units) and **Audit logs** (`audit_logs.view`): every admin write is recorded with who, what, when and from where.
