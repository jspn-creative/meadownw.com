import { bindings, defineConfig } from "cf/config";

export default defineConfig({
	accountId: "e1c1047c245641f3c40cb70ea0d8f7c6",
	worker: {
		name: "meadownw",
		entrypoint: ".svelte-kit/cloudflare/_worker.js",
		compatibilityDate: "2026-11-23",
		compatibilityFlags: ["nodejs_als"],
		workersDev: false,
		domains: ["meadownw.com", "www.meadownw.com"],
		observability: { enabled: true },
		env: {
			ASSETS: bindings.assets(),
			TURNSTILE_SITE_KEY: bindings.text("0x4AAAAAAHIksXGvloCCKt5x"),
			TURNSTILE_SECRET: bindings.secret(),
			CONTACT_PHONE: bindings.secret(),
			CONTACT_EMAIL: bindings.secret(),
		},
	},
});
