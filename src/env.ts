import { defineEnvVars } from "@sveltejs/kit/env";

/** Cloudflare's public test keys, from https://developers.cloudflare.com/turnstile/troubleshooting/testing/. Every check passes with them during `vp dev`. */
const TEST_SITE_KEY = "1x00000000000000000000AA";
const TEST_SECRET = "1x0000000000000000000000000000000AA";

export const variables = defineEnvVars({
	TURNSTILE_SITE_KEY: {
		public: true,
		description: "Cloudflare Turnstile site key. Without it, the public test key applies.",
		schema: (value) => value || TEST_SITE_KEY,
	},
	TURNSTILE_SECRET: {
		description:
			"Cloudflare Turnstile secret key. Without it, the public test key applies, which passes only during development.",
		schema: (value) => value || TEST_SECRET,
	},
	CONTACT_PHONE: {
		description:
			"Phone number in E.164 form, such as +15415550100, that ContactReveal shows after a Turnstile check.",
		schema: (value) => {
			if (!value) return undefined;
			if (!/^\+[1-9]\d{6,14}$/.test(value))
				throw new Error("CONTACT_PHONE must be in E.164 form, such as +15415550100");
			return value;
		},
	},
	CONTACT_EMAIL: {
		description: "Email address that ContactReveal shows after a Turnstile check.",
		schema: (value) => {
			if (!value) return undefined;
			if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
				throw new Error("CONTACT_EMAIL must be an email address");
			return value;
		},
	},
});
