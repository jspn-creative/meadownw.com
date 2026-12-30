export type TurnstileServices = {
	secret: string;
	hostname: string;
	remoteip: string;
	fetch: typeof fetch;
	/** Turnstile test keys report a placeholder hostname and no action. */
	dev: boolean;
};

/** Verifies a single-use Turnstile token for one widget action and the request hostname. Throws when the service cannot answer. */
export async function verifyTurnstile(
	token: string,
	action: string,
	services: TurnstileServices,
): Promise<boolean> {
	const response = await services.fetch(
		"https://challenges.cloudflare.com/turnstile/v0/siteverify",
		{
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ response: token, secret: services.secret, remoteip: services.remoteip }),
			signal: AbortSignal.timeout(10_000),
		},
	);
	if (!response.ok) throw new Error("Turnstile service unavailable");
	const verification = (await response.json()) as {
		success?: boolean;
		hostname?: string;
		action?: string;
	};
	return (
		verification.success === true &&
		(services.dev || (verification.hostname === services.hostname && verification.action === action))
	);
}
