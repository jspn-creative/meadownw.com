# meadownw.com

The website for meadownw.com, built with SvelteKit, Tailwind CSS v4 and Vite+.

1. Install dependencies with `vp install`.
2. Copy `.env.example` to `.env`. It holds Cloudflare's public Turnstile test keys and placeholder contact details.
3. Start the development server with `vp dev`.
4. Before you commit, run `vpr check` for Svelte and type errors, and `vp check` for formatting and lint.

`AGENTS.md` documents the commands, the styling and the design comparison helper.

The phone number and the email address stay on the server until a Turnstile check passes in the visitor's browser. In production, the Cloudflare Worker holds `TURNSTILE_SECRET`, `CONTACT_PHONE`, and `CONTACT_EMAIL` as secrets, and `cloudflare.config.ts` sets `TURNSTILE_SITE_KEY`.

Run `vpr deploy` to build the site and deploy it to `meadownw.com`. `AGENTS.md` has the details.
