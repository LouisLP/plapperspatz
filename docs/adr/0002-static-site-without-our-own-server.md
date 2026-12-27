# Static site without our own server

The app is served as static files from GitHub Pages, and will talk to Supabase directly for login and sync, relying on row-level security to keep progress private. We considered a Hono API in between, but it would only pass data through. Add one when a feature needs a secret on the server, such as calling an AI model.
