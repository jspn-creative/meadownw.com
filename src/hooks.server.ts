import type { Handle } from "@sveltejs/kit/hooks";

const canonicalHost = "meadownw.com";

/** Sends the `www` host to the bare domain, so the site has one address and the Turnstile check sees the hostname its widget allows. */
export const handle: Handle = async ({ event, resolve }) => {
	if (event.url.hostname === `www.${canonicalHost}`) {
		return Response.redirect(`https://${canonicalHost}${event.url.pathname}${event.url.search}`, 301);
	}
	return resolve(event);
};
