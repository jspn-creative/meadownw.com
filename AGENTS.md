# AGENTS

## Commands

This project uses Vite+ (`vp`) as the only command runner. Never invoke `bun`, `npm`, `npx`, `node`, or `node_modules/.bin` binaries directly: run project commands as `vp dev`, `vp build`, `vp preview`, `vp test`, `vp check`, `vp fmt`, or `vp lint`, install dependencies with `vp install`, and run `package.json` scripts with `vpr <name>` (for example `vpr check`). Follow whatever Vite+ guidance is already loaded in your context.

## Styling

Tailwind CSS v4, wired via `@tailwindcss/vite` and `@import "tailwindcss"` in `src/routes/layout.css`. Follow whatever Tailwind guidance is already loaded in your context, in full, before editing any styling.

`layout.css` also holds this project's `:root` design tokens, base element resets, and shared primitives: card, btn / btn-lg / btn-primary / btn-secondary / btn-danger, icon-btn, field base, kicker, notice, display.

## Cloudflare deployment

The site runs on Cloudflare Workers with `@sveltejs/adapter-cloudflare` at `meadownw.com`, as the Worker `meadownw`. `src/hooks.server.ts` redirects the `www` host to the bare domain. `cloudflare.config.ts` is the deployment configuration. The adapter still reads `wrangler.jsonc` for its build and the local platform proxy. Keep the entrypoint, the compatibility settings, and the public variables the same in both files. Do not deploy `wrangler.jsonc` with Wrangler.

Run `vpr build:worker` to package the build into `.cloudflare/output`. Run `vpr deploy` to build and deploy with `cf deploy --prebuilt`. Do not run bare `cf deploy` or `cf build`. The first deployment uploaded the secrets `TURNSTILE_SECRET`, `CONTACT_PHONE`, and `CONTACT_EMAIL` with `--secrets-file`. To change one, pass a file that holds only that value. Never upload the whole `.env` file.

The Turnstile widget `meadownw.com` allows only the hostname `meadownw.com`. Server verification requires the `contact` action and the request hostname, so the contact details stay hidden on every other host. Local development uses the Turnstile test keys from `.env.example`.

## Design comparisons

Read [src/lib/dev/README.md](src/lib/dev/README.md) in full before setting up a comparison, and follow its "Modelling a comparison" rules for groups, presets, fields, derived values, and tabs. Use `VariantPicker` for alternate markup, `variantGroup` for presets with live fields, or `variantSetting` for preset-only page options, with one `VariantHost` for the shared panel. Features listed in [src/lib/dev/ROADMAP.md](src/lib/dev/ROADMAP.md) are not built yet; build one only when asked and do not imitate it with ad hoc code. Keep the helper portable: inline SVG icons, no icon-package import, and panel styles in its own scoped CSS.
