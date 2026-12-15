# R6 Collection Tracker

A static Rainbow Six Siege PC inventory showcase for GitHub Pages, using Supabase for public reads, owner-only edits, and realtime updates.

## 1. Create the Supabase backend

1. Create a project at https://supabase.com/.
2. Open **SQL Editor** in the Supabase dashboard.
3. Paste all of `supabase-setup.sql` and run it.
4. Go to **Project Settings → API** (or **Data API**) and copy:
   - Project URL
   - Publishable key (or legacy `anon` public key)
5. In `app.js`, replace:
   - `YOUR_SUPABASE_PROJECT_URL`
   - `YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY`
6. Save the file.

The browser key is intended to be public. The SQL enables Row Level Security. **Never use the `service_role` or secret key in `app.js` or GitHub.**

## 2. Create the owner login

1. In Supabase, open **Authentication → Users**.
2. Choose **Add user** / **Create new user**.
3. Enter your email and set a strong password.
4. Confirm the user if the dashboard offers that option.
5. Use this account with the **Owner login** button on your site.

For this starter project, create the owner from the Supabase dashboard rather than adding public sign-up to the website. Public visitors can view the collection but cannot add, edit, or delete items.

## 3. Publish on GitHub Pages

1. Create a GitHub repository, for example `r6-inventory`.
2. Upload `index.html`, `styles.css`, `app.js`, and `supabase-setup.sql` (README is optional).
3. Open repository **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Choose branch `main` and folder `/ (root)`, then Save.
6. Wait for GitHub Pages to publish. Your site will be at `https://YOUR-USERNAME.github.io/r6-inventory/`.

## 4. Use it

- Open the GitHub Pages URL.
- Sign in using the owner login.
- Select **Add item** to enter a cosmetic.
- Add a direct image URL if you want an image on the item card.
- Changes are stored in Supabase and appear for visitors in realtime.
- Visitors do not need an account and cannot edit the collection.

## Security and limitations

- The collection is public: anyone with the URL can view item names, categories, notes, and image URLs.
- Only authenticated owners can modify their own rows, enforced by Supabase Row Level Security.
- Do not store passwords, Ubisoft tokens, or private account details in item notes.
- This is a manual tracker. It does not connect to Ubisoft or verify ownership.
- Images are loaded from the URLs you provide; use image links you have permission to share.
- Supabase free-tier quotas and availability apply.
- The page is a fan-made tracker and is not affiliated with Ubisoft.


## Add the Universal Weapon Skin category to an existing site

If you already set up the tracker and have inventory items saved:

1. Open your Supabase project → **SQL Editor**.
2. Open `upgrade-universal-weapon-skins.sql`, copy its contents, and run it once.
3. Upload the updated `index.html` from this project to the root of your GitHub repository, replacing the old one.
4. Wait for GitHub Pages to redeploy, then refresh your site.

This migration only updates the allowed category values. It does not delete or modify existing inventory rows or change your access policies.
