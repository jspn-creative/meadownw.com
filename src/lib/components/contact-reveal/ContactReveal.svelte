<!-- @component Runs one Turnstile check as soon as it mounts, then shows the contact details. The check stays invisible unless Cloudflare needs an interaction. Until the check passes, a loading control stands in for the details, so `class` styles only the revealed list. A failed check shows a short message. On a dark surface, set `--contact-icon`, `--contact-hover`, and `--contact-muted` on an ancestor. -->
<script lang="ts">
	import Mail from "@lucide/svelte/icons/mail";
	import Phone from "@lucide/svelte/icons/phone";
	import Turnstile, { type RenderParameters } from "@better-captcha/svelte/provider/turnstile";
	import type { ClassValue } from "svelte/elements";
	import { TURNSTILE_SITE_KEY } from "$app/env/public";
	import { revealContact, type ContactDetail } from "./contact.remote";

	const SLOW_AFTER_MS = 12_000;

	let { class: className = "gap-3", theme = "auto" }: { class?: ClassValue; theme?: "auto" | "light" | "dark" } = $props();

	let details = $state.raw<ContactDetail[]>([]);
	let done = $state(false);
	let slow = $state(false);
	let options = $derived<Omit<RenderParameters, "sitekey">>({ action: "contact", appearance: "interaction-only", theme, "response-field": false });

	$effect(() => {
		const timer = setTimeout(() => (slow = true), SLOW_AFTER_MS);
		return () => clearTimeout(timer);
	});

	async function reveal(token: string) {
		try {
			details = await revealContact(token);
		} catch {
			details = [];
		} finally {
			done = true;
		}
	}
</script>

{#if details.length}
	<ul class={["grid justify-items-start", className]}>
		{#each details as detail, index (detail.kind)}
			{const Icon = $derived(detail.kind === "phone" ? Phone : Mail)}
			<li class="enter max-w-full" style:--enter-delay="{index * 200}ms">
				<a href={detail.href} class="inline-flex max-w-full items-center gap-3 transition-colors hover:text-(--contact-hover,var(--color-field-deep))">
					<Icon class="size-[1em] shrink-0 text-(--contact-icon,var(--color-field))" aria-hidden="true" />
					<span class="wrap-anywhere"><span class="sr-only">{detail.kind === "phone" ? "Call " : "Email "}</span>{detail.label}</span>
				</a>
			</li>
		{/each}
	</ul>
{:else if !done}
	<div class="grid justify-items-start text-left">
		<p role="status" class="border-hairline text-muted shadow-raised inline-flex min-h-11 items-center gap-2.5 rounded-xl border bg-white px-4 py-2 text-sm leading-tight font-medium noscript:hidden">
			<span class="size-3.5 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" aria-hidden="true"></span>
			{slow ? "This takes longer than usual. Reload the page if nothing shows." : "Loading contact details…"}
		</p>
		<noscript><p class="text-sm text-(--contact-muted,var(--color-muted))">Turn on JavaScript to see our contact details.</p></noscript>
		<Turnstile sitekey={TURNSTILE_SITE_KEY} {options} onSolve={reveal} onerror={() => (done = true)} />
	</div>
{:else}
	<p role="status" class="text-sm text-(--contact-muted,var(--color-muted))">We cannot show our contact details now. Reload the page to try again.</p>
{/if}
