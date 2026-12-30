<!-- Interaction adapted from motion-core's Underlay Navigation (MIT, Marek Jóźwiak): the page moves aside to reveal a panel beneath it. -->
<script lang="ts">
	import type { Snippet } from "svelte";
	import type { ClassValue } from "svelte/elements";
	import { setUnderlay } from "./underlay-context";

	let {
		children,
		panels,
		class: className,
		style,
		onopen,
		onclose,
	}: {
		children: Snippet;
		panels: Snippet;
		class?: ClassValue;
		style?: string;
		onopen?: () => void;
		onclose?: () => void;
	} = $props();

	let foreground: HTMLDivElement;
	let active: HTMLDialogElement | undefined;
	let engaged = $state(false);

	setUnderlay({
		activate(dialog) {
			if (active || !foreground) return;
			active = dialog;
			engaged = true;
			onopen?.();
			return {
				foreground,
				release() {
					if (active !== dialog) return;
					active = undefined;
					engaged = false;
					onclose?.();
				},
			};
		},
	});
</script>

<div class={className} {style} data-underlay-engaged={engaged || undefined}>
	{#if engaged}<div class="underlay-background" aria-hidden="true"></div>{/if}
	<div bind:this={foreground} class="foreground">
		{@render children()}
	</div>
	{@render panels()}
</div>

<style>
	.foreground {
		position: relative;
		min-block-size: 100dvh;
		background: var(--underlay-page, Canvas);
	}

	.underlay-background {
		position: fixed;
		inset: 0;
		background: var(--underlay-background, CanvasText);
	}
</style>
