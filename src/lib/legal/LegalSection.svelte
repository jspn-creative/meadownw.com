<script lang="ts">
	import type { Snippet } from "svelte";

	let { title, children }: { title: string; children: Snippet } = $props();
</script>

<!-- The heading sits beside its text once the article is wide enough, and above it otherwise. -->
<section class="border-hairline grid gap-x-8 gap-y-2 border-t py-6 @2xl:grid-cols-[13rem_1fr]">
	<h2 class="font-display text-lg/6 font-medium tracking-tight">{title}</h2>
	<div class="max-w-prose space-y-3">{@render children()}</div>
</section>
