# Wayzi — Real Trip Costs from Real Travelers

Wayzi is a travel-cost discovery and trip-planning prototype. It helps travelers compare destinations using real community-shared costs, explore travel Circles, check budgets, and keep trip plans together.

## Highlights

- **Destination Circles:** Explore destination-specific travel communities.
- **Community cost sharing:** Browse trip budgets and traveler posts.
- **Budget search and comparison:** Compare destinations against a travel budget.
- **My Trips:** Keep trip estimates together.
- **Profile:** Maintain a traveler profile and view your activity.
- **Account access:** Supabase email/password sign-up, login, password reset, and logout through the separate authentication page.

## Project structure

| File | Purpose |
|---|---|
| `index.html` | Original Wayzi application. Preserved without edits. |
| `auth.html` | Responsive login and account creation page. |
| `auth.css` | Authentication page styling. |
| `auth.js` | Supabase authentication logic. |
| `SUPABASE_SETUP.md` | Supabase and deployment setup guide. |

## Run locally

Because this project uses the Supabase JavaScript client and browser authentication, serve it from a local web server rather than opening the HTML file directly.

For example, with Python installed:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/auth.html` to sign up or log in. After successful authentication, the page forwards to `index.html`.

## Supabase

The authentication page is configured to use the same Supabase project and publishable key already present in the original `index.html`. A Supabase publishable key is intended for client-side use; never place a `service_role` or secret key in browser code.

Before testing, enable Email authentication in Supabase and add your local/deployed URLs to the Supabase Auth URL configuration. See [SUPABASE_SETUP.md](SUPABASE_SETUP.md).

## Important integration note

`index.html` was intentionally left byte-for-byte unchanged, as requested. Its existing startup code creates an anonymous Supabase session when no session exists. Therefore:

- Logging in through `auth.html` creates a real Supabase user session that the existing app can reuse on the same site origin.
- The existing app remains directly accessible at `index.html`; because changing it was explicitly out of scope, this package does **not** enforce a mandatory login wall on direct visits.
- The existing profile and saved-trip data are still stored by the original app in browser storage, as described in its UI. This authentication addition does not migrate those records to per-user database tables.

For a production release that must require authentication on every route, the app's session bootstrap and data ownership rules need a follow-up change to the application itself. Do not present this prototype as having route-level access control.

## Deployment

Upload all files in this folder to the same GitHub repository. On GitHub Pages, the main application continues to load from `index.html`; users can access the authentication page at `/auth.html`. Configure the exact deployed URL in Supabase Auth URL settings.

## Hackathon demo flow

1. Open `/auth.html`.
2. Create an account with an email address and password.
3. Confirm the email if email confirmation is enabled in Supabase.
4. Log in and continue to Wayzi.
5. Demonstrate the existing destination Circles, shared posts, budget search, comparison, trips, and profile features.

## Security notes

- Do not commit Supabase `service_role` keys, database passwords, or other secrets.
- Configure Row Level Security policies on every table exposed through the Supabase Data API.
- Treat community posts as public if the current application and its policies allow public reads.
- Test sign-up, sign-in, password reset, and sign-out using a separate test account before the hackathon demo.

---
Built as a Wayzi hackathon project.
