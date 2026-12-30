import { CONTACT_EMAIL, CONTACT_PHONE, TURNSTILE_SECRET } from "$app/env/private";
import { dev } from "$app/env";
import { command, getRequestEvent } from "$app/server";
import { verifyTurnstile } from "#lib/server/turnstile";

export type ContactDetail = { kind: "phone" | "email"; label: string; href: string };

const MAX_TOKEN_LENGTH = 2048;

/** Formats a US number as (541) 555-0100 and leaves any other number in E.164 form. */
function phoneLabel(phone: string) {
	const us = /^\+1(\d{3})(\d{3})(\d{4})$/.exec(phone);
	return us ? `(${us[1]}) ${us[2]}-${us[3]}` : phone;
}

/** Returns the contact details, in display order, only for a passed `contact` Turnstile check, so they never appear in the page source or the bundle. A failed check returns an empty list. */
export const revealContact = command(
	"unchecked",
	async (token: unknown): Promise<ContactDetail[]> => {
		if (typeof token !== "string" || !token || token.length > MAX_TOKEN_LENGTH) return [];
		if (!CONTACT_PHONE && !CONTACT_EMAIL) return [];
		const event = getRequestEvent();
		try {
			const passed = await verifyTurnstile(token, "contact", {
				secret: TURNSTILE_SECRET,
				hostname: event.url.hostname,
				remoteip: event.getClientAddress(),
				fetch: event.fetch,
				dev,
			});
			if (!passed) return [];
		} catch {
			console.error("Contact Turnstile verification unavailable");
			return [];
		}
		const details: ContactDetail[] = [];
		if (CONTACT_PHONE)
			details.push({
				kind: "phone",
				label: phoneLabel(CONTACT_PHONE),
				href: `tel:${CONTACT_PHONE}`,
			});
		if (CONTACT_EMAIL)
			details.push({ kind: "email", label: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` });
		return details;
	},
);
