# Relay

Relay is a static, browser-only frontend prototype. The home page, demo and workspace use hash routes, so any static host serving the contents of `dist/` will work.

## Local preview

From the repository root, run `python -m http.server 8080 --directory dist`. Open [the site](http://localhost:8080) or [the read-only demo](http://localhost:8080/#demo). No build step or environment variables are required.

Choose **Get started free**, **Use sample email**, **Sign up with email**, then **Confirm email and continue** to simulate the account flow. There is no email delivery, password handling, external AI service or server. The demo includes three illustrative projects with abbreviated source excerpts and illustrative token counts. Signed-in changes live in session storage and may disappear when the tab closes.

Use sample data only. This frontend gate has no security guarantees. Connect real identity, server authorization, private per-user storage and email verification before opening this service to users. Memory extraction and sensitive-text filtering use simple local rules and can miss information. A handoff is transferred manually through the clipboard or a file.

## Files

- `dist/index.html` contains the landing page, guide and FAQ.
- `dist/style.css` and `dist/workspace.css` contain the responsive layouts.
- `dist/app.js` handles the project workspace, local demo session and handoffs.
- `dist/motion.js` draws the signal ribbons and selects the sprite frame from scroll position.
- `dist/motion/` contains the first frames and four 36-frame WebP sprite sheets.

## Optional asset regeneration

The rendered assets are included. To update them, use Node.js 24 and install sharp 0.35.6 and lucide 1.8.0 in a development environment. Run `node tools/render.cjs` to render the tiles or `node tools/icons.cjs` to update the UI icon sprite. Both commands run from the repository root.

Inter and Instrument Serif are distributed under the SIL Open Font License. Lucide, LobeHub icons and Simple Icons notices are included alongside the assets. AI product logos identify the intended handoff destinations. Relay has no direct connection to these services.
