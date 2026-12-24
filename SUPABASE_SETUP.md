# Supabase setup for Wayzi authentication

The new `auth.html` page uses the same Supabase project configured in the original `index.html`:

- Project URL: `https://nxmozjbtdzgrdqiimgld.supabase.co`
- Client key type: publishable key

The publishable key is designed for browser use. Never replace it with a Supabase `service_role` key or another secret.

## 1. Enable email authentication

1. Open your Supabase project dashboard.
2. Go to **Authentication → Providers**.
3. Open **Email** and make sure email sign-in is enabled.
4. Choose whether email confirmation is required.
   - If enabled, new users must click the confirmation link before logging in.
   - If disabled, Supabase may return a session immediately after sign-up.

## 2. Configure allowed URLs

Go to **Authentication → URL Configuration**.

Set **Site URL** to your deployed website origin, for example:

`https://YOUR-GITHUB-USERNAME.github.io/YOUR-REPOSITORY/`

Add these entries to **Redirect URLs**:

- `http://localhost:8000/**`
- `https://YOUR-GITHUB-USERNAME.github.io/YOUR-REPOSITORY/**`

Replace the example GitHub Pages URL with the exact URL used by your repository. Keep the trailing path if the project is hosted as a GitHub Pages project site.

## 3. Test locally

From the project folder run:

```bash
python -m http.server 8000
```

Open `http://localhost:8000/auth.html`.

Test:
- Create account
- Email confirmation (if enabled)
- Log in
- Forgot password
- Continue to the app
- Return to `/auth.html` and sign out

## 4. Understand the unchanged app behavior

The existing `index.html` automatically creates an anonymous Supabase session if it cannot find an existing session. A real session created by `auth.html` is reused when both pages are served from the same origin and browser storage.

Because `index.html` was not modified, it does not block direct access when a visitor skips `auth.html`. A true mandatory login gate requires changing the existing app's startup logic and should be treated as a separate follow-up task.

## 5. Database security

Authentication does not automatically secure application tables. Review **Database → Policies** and ensure Row Level Security (RLS) is enabled and policies correctly restrict writes to the intended users. Never rely on hiding the login page as database security.
