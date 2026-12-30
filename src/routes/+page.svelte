<script lang="ts">
	import ChevronDown from "@lucide/svelte/icons/chevron-down";
	import { business } from "#lib/business.js";
	import { getContactPanel } from "#lib/contact-panel.js";

	const contact = getContactPanel();
</script>

<svelte:head>
	<title>{business.name}</title>
	<meta name="description" content="{business.name} helps clients buy and sell homes. Our full website is coming soon." />
</svelte:head>

<div class="flex flex-1 flex-col items-center justify-center py-8 text-center">
	<h1 class="display max-w-3xl text-5xl sm:text-6xl lg:text-7xl">Our new website is on its way.</h1>
	<p class="text-muted mt-6 max-w-md text-lg text-pretty">{business.name} helps clients buy and sell homes. Until the full site is ready, call, text, or email us.</p>
	<button
		type="button"
		aria-haspopup="dialog"
		aria-controls="contact-panel"
		aria-expanded={contact.open}
		onclick={() => (contact.open = true)}
		class="bg-ink text-canvas hover:bg-field-deep shadow-raised mt-10 inline-flex min-h-12 items-center gap-2 rounded-xl px-5 leading-none font-medium transition-colors duration-200 active:translate-y-px noscript:hidden">
		Contact us<ChevronDown class="size-4" aria-hidden="true" />
	</button>
	<noscript><p class="text-muted mt-10 text-sm">Turn on JavaScript to see our contact details.</p></noscript>
</div>
