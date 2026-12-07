# Closet Crush — GitHub Pages + AI clothing suggestions

This is the static Closet Crush wardrobe app, with **Review mode** AI clothing recognition added. Your photo is sent only when you tap **Suggest details with AI**. The AI fills editable fields; nothing is saved until you press **Save to my wardrobe**.

## What you need
- Your existing Supabase project (the one you created for Closet Crush)
- A Supabase publishable key
- An OpenAI API key with API access enabled (API usage may incur charges)
- Google sign-in enabled in Supabase Auth, and the website URL added to Supabase Auth URL Configuration

## 1. Configure the website
Open `index.html` in a text editor. Near the top of the main script, replace:
- `https://YOUR_PROJECT_REF.supabase.co` with your Supabase Project URL
- `YOUR_SUPABASE_PUBLISHABLE_KEY` with your Supabase publishable key (`sb_publishable_...`)

The publishable key is designed for browser use; **never paste an OpenAI key or Supabase secret/service-role key into `index.html`**.

## 2. Configure Google sign-in
In Supabase Dashboard → Authentication → URL Configuration:
- Set Site URL to your GitHub Pages URL (for example `https://YOUR_GITHUB_USERNAME.github.io/closet-crush/`).
- Add that same URL to Redirect URLs.
- Confirm Google is enabled under Authentication → Providers.

## 3. Deploy the Edge Function
The function source is in `supabase/functions/recognise-clothing/index.ts`. The `supabase/config.toml` file requires a valid user JWT.

Install the Supabase CLI, sign in, and link this folder to your existing project:

```bash
npm install -g supabase
supabase login
supabase link --project-ref vvjyddxzjrylkfrwctve
```

Set the OpenAI API key as a server-side secret (do not put it in GitHub):

```bash
supabase secrets set OPENAI_API_KEY=YOUR_OPENAI_API_KEY
```

Deploy the function:

```bash
supabase functions deploy recognise-clothing
```

## 4. Publish the website
Upload the **contents** of this folder to the root of your GitHub Pages repository (so `index.html` is at the repository root). In GitHub, open Settings → Pages → Deploy from a branch → `main` → `/(root)` → Save.

## 5. Try it
Open the GitHub Pages website, tap **Sign in with Google**, then Add piece → choose a JPG/PNG/WebP photo → **Suggest details with AI**. Review and edit every suggestion, then save.

## Notes
- This starter still stores wardrobe items and photos in the browser's IndexedDB on that device. Google sign-in is used to protect the AI function; it does not yet turn on cross-device wardrobe sync.
- AI suggestions can be wrong. Check the category, colour, style and occasion before saving. Fabric cannot reliably be identified from a photo, so the assistant avoids claiming it knows fabric composition.
- The AI function accepts only authenticated Supabase users and validates image type and size. Supabase verifies the JWT before the function runs.
- AI image requests are sent to OpenAI for analysis. Do not upload photos containing people or private information; use a clear photo of the clothing item by itself.
- OpenAI API usage may incur charges. Check your API usage and set available spending limits before testing.
- Photos in HEIC format are not accepted by the AI function yet; use JPG, PNG or WebP.
