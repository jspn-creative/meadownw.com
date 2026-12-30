<script lang="ts">
	import "./layout.css";
	import X from "@lucide/svelte/icons/x";
	import { onNavigate } from "$app/navigation";
	import { page } from "$app/state";
	import favicon from "#lib/assets/favicon.svg";
	import rings from "#lib/assets/rings.svg";
	import { business } from "#lib/business.js";
	import Brand from "#lib/components/Brand.svelte";
	import ContactReveal from "#lib/components/contact-reveal/ContactReveal.svelte";
	import * as Underlay from "#lib/components/underlay";
	import { setContactPanel } from "#lib/contact-panel.js";
	import VariantHost from "#lib/dev/VariantHost.svelte";

	let { children } = $props();

	const links = [
		{ href: "/privacy", label: "Privacy policy" },
		{ href: "/sms-terms", label: "SMS terms" },
	];
	const year = new Date().getFullYear();

	const contact = $state({ open: false });
	setContactPanel(contact);
	let contactSeen = $state(false);

	onNavigate((navigation) => {
		if (!document.startViewTransition || navigation.from?.url.pathname === navigation.to?.url.pathname) return;
		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<a href="#main" class="border-hairline fixed top-3 left-3 z-50 inline-flex min-h-11 -translate-y-24 items-center rounded-xl border bg-white px-4 text-sm font-medium focus:translate-y-0">Skip to content</a>

<Underlay.Root class="[--underlay-background:var(--color-field-deep)] [--underlay-foreground:var(--color-canvas)] [--underlay-gap:12] [--underlay-page:var(--color-canvas)] [--underlay-panel:var(--color-field-deep)] [--underlay-radius:var(--radius-3xl)]">
	{#snippet panels()}
		<Underlay.Panel id="contact-panel" labelledby="contact-title" side="bottom" size="min(22rem, 80dvh)" pullToClose bind:open={contact.open} onopen={() => (contactSeen = true)}>
			{#snippet children(close)}
				<div class="px-page mx-auto flex min-h-full w-full max-w-6xl flex-col justify-center gap-6 py-8">
					<div class="flex items-start justify-between gap-6">
						<h2 id="contact-title" class="display text-4xl sm:text-5xl">Call, text, or email</h2>
						<button type="button" onclick={close} class="border-canvas/30 hover:bg-canvas/10 inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border px-4 text-sm leading-none font-medium transition-colors"><X class="size-4" aria-hidden="true" />Close</button>
					</div>
					<!-- A thin rule and an indent set the details back from the title. The details read these colors, so they stay legible on the accent panel. The minimum height holds room for two lines, so the panel does not shift when they arrive. -->
					<div class="border-canvas/25 text-canvas/85 font-display flex min-h-18 flex-col justify-center border-l pl-5 text-xl tracking-tight [--contact-hover:#fff] [--contact-icon:color-mix(in_oklab,var(--color-canvas)_55%,transparent)] [--contact-muted:var(--color-paper)] sm:text-2xl">
						<!-- The check starts the first time the panel opens, not on page load. -->
						{#if contactSeen}<ContactReveal theme="dark" class="gap-2" />{/if}
					</div>
				</div>
			{/snippet}
		</Underlay.Panel>
	{/snippet}

	<!-- The rings are wider than a phone screen, so the page clips them sideways instead of scrolling. -->
	<div class="from-paper to-canvas relative isolate flex min-h-dvh flex-col overflow-x-clip bg-linear-to-b">
		<div class="motif pointer-events-none absolute -top-112 left-1/2 -z-10 size-192 -translate-x-1/2 sm:-top-136 sm:size-240 lg:-top-176 lg:size-320" aria-hidden="true"><img src={rings} alt="" width="960" height="960" class="size-full opacity-25" /></div>

		<header class="px-page mx-auto flex w-full max-w-6xl justify-center py-5">
			<Brand />
		</header>

		<main id="main" class="px-page mx-auto flex w-full max-w-6xl flex-1 flex-col [view-transition-name:page]">{@render children()}</main>

		<footer class="px-page mx-auto w-full max-w-6xl">
			<div class="border-hairline text-muted grid justify-items-center gap-2 border-t py-6 text-center text-sm">
				<nav aria-label="Legal">
					<!-- The dot belongs to the list item, so it stays out of the link's underline and click area. -->
					<ul class="flex items-center justify-center gap-3 whitespace-nowrap">
						{#each links as link (link.href)}
							<li class="flex items-center gap-3 not-first:before:content-['·']">
								<a href={link.href} aria-current={page.url.pathname === link.href ? "page" : undefined} class="decoration-field hover:text-ink aria-[current=page]:text-ink underline-offset-4 hover:underline aria-[current=page]:underline aria-[current=page]:decoration-2">{link.label}</a>
							</li>
						{/each}
					</ul>
				</nav>
				<!-- The parent company wraps as one unit on narrow screens. -->
				<p>© {year} {business.name}, <span class="inline-block">a {business.parent} company</span></p>
			</div>
		</footer>
	</div>
</Underlay.Root>

<VariantHost />
