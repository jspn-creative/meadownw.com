<!-- @component The mark and business name, linked to the home page. Every size inside is in `em`, so the lockup scales from the one font size. -->
<script lang="ts">
	import mark from "#lib/assets/mark.svg";
	import { business } from "#lib/business.js";
	import { variantGroup } from "#lib/dev/variants.svelte.js";

	const [lead, ...rest] = business.name.split(" ");
	const tail = rest.join(" ");

	const wordmark = variantGroup("site-wordmark", {
		label: "Wordmark",
		presets: {
			Stacked: {},
			Bold: { weight: 700, size: 16 },
			"Two-tone": { size: 16.5, tint: 70 },
			Caps: { weight: 650, size: 12.5 },
		},
		fields: {
			weight: { value: 750, min: 400, max: 800, step: 50 },
			size: { value: 22, min: 11, max: 26, step: 0.5 },
			tint: { value: 55, min: 0, max: 100, step: 5 },
		},
	});
</script>

<a
	href="/"
	aria-label={business.name}
	style:--wordmark-weight={wordmark.values.weight}
	style:--wordmark-size="{wordmark.values.size}px"
	style:--wordmark-tint="{wordmark.values.tint}%"
	class="font-display flex min-h-11 items-center text-(length:--wordmark-size) leading-none font-(--wordmark-weight) text-[color-mix(in_oklab,var(--color-field-deep)_var(--wordmark-tint),var(--color-ink))]">
	{#if wordmark.preset === "Two-tone"}
		<img src={mark} alt="" width="38" height="29" class="mr-[0.5em] h-[1.05em] w-auto shrink-0" />
		<span class="tracking-tight">{lead} <span class="font-normal opacity-60">{tail}</span></span>
	{:else if wordmark.preset === "Stacked"}
		<!-- The two lines sit close, and the mark spans both, so the three parts read as one block. The second line starts 0.063em in, because the font sets the smaller R closer to its left edge than the larger M: 0.074em of the small size against 0.068em of the large one, measured at these weights. -->
		<img src={mark} alt="" width="38" height="29" class="-mt-[0.1em] mr-[0.5em] h-[1.3em] w-auto shrink-0" />
		<span class="grid">
			<span class="leading-[0.8] tracking-tight">{lead}</span>
			<span class="ml-[0.063em] text-[0.5em] font-bold tracking-[0.16em] uppercase opacity-65">{tail}</span>
		</span>
	{:else if wordmark.preset === "Caps"}
		<img src={mark} alt="" width="38" height="29" class="mr-[0.85em] h-[1.5em] w-auto shrink-0" />
		<span class="tracking-[0.16em] uppercase">{business.name}</span>
	{:else}
		<img src={mark} alt="" width="38" height="29" class="mr-[0.5em] h-[1.05em] w-auto shrink-0" />
		<span class="tracking-tight">{business.name}</span>
	{/if}
</a>
