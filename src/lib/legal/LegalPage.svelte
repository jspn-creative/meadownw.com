<script lang="ts">
	import type { Snippet } from "svelte";
	import { business } from "#lib/business.js";

	let { title, description, updated, intro, children }: { title: string; description: string; updated: string; intro: Snippet; children: Snippet } = $props();
</script>

<svelte:head>
	<title>{title} · {business.name}</title>
	<meta name="description" content={description} />
</svelte:head>

<article class="border-hairline shadow-shell @container mx-auto mt-2 mb-12 w-full max-w-4xl rounded-3xl border bg-white/70 p-6 sm:p-10 lg:mt-6 lg:mb-20">
	<header>
		<h1 class="display text-4xl sm:text-5xl">{title}</h1>
		<p class="text-muted mt-4 text-sm">Last updated {updated}</p>
		<div class="mt-8 max-w-prose space-y-3 text-lg">{@render intro()}</div>
	</header>
	<div class="mt-10">{@render children()}</div>
</article>
