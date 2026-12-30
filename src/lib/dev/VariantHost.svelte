<script lang="ts">
	import { onDestroy, onMount } from "svelte";
	import { dev } from "$app/env";
	import VariantToolbar from "./VariantToolbar.svelte";
	import { handleVariantKeys, isShown, variantRegistry } from "./variants.svelte.js";
	interface Props {
		/** Tabs to list first, in this order, so the strip does not depend on which groups happen to mount first. */
		tabs?: readonly string[];
	}
	let { tabs = [] }: Props = $props();
	let shown = $derived(variantRegistry.groups.filter(isShown));
	onMount(() => {
		variantRegistry.hosts += 1;
	});
	onDestroy(() => {
		variantRegistry.hosts -= 1;
	});
	function handleKeydown(event: KeyboardEvent) {
		if (variantRegistry.hosts === 0) return;
		handleVariantKeys(event);
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if dev && shown.length > 0}
	<VariantToolbar groups={shown} storageKey="variant-picker:host:panel" tabOrder={tabs} />
{/if}
