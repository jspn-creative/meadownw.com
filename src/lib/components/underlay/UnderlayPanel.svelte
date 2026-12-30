<script lang="ts">
	import { tick, untrack, type Snippet } from "svelte";
	import { getUnderlay } from "./underlay-context";

	let {
		id,
		label,
		labelledby,
		side,
		size,
		open = $bindable(false),
		pullToClose = false,
		children,
		class: className,
		onopen,
		onclose,
	}: {
		id: string;
		label?: string;
		labelledby?: string;
		side: "end" | "bottom";
		size: string;
		open?: boolean;
		/** Close when the person keeps scrolling or dragging toward the page after the panel reaches its start. */
		pullToClose?: boolean;
		children: Snippet<[close: () => void]>;
		class?: string;
		onopen?: () => void;
		onclose?: () => void;
	} = $props();

	const shell = getUnderlay();
	let dialog: HTMLDialogElement;
	let session: ReturnType<typeof shell.activate>;
	let slide: Animation | undefined;
	let reveal: Animation | undefined;
	let observer: ResizeObserver | undefined;
	let offset = { x: 0, y: 0 };
	let outsidePress = false;

	function close() {
		open = false;
	}

	/** Pull to close: how far the panel stretches at most, then the wheel travel and drag distance that close it, in CSS pixels. */
	const pullStretch = 80;
	const wheelThreshold = 360;
	const dragThreshold = 160;
	const wheelIdle = 200;
	let pull = 0;
	let wheelAt = -Infinity;
	let wheelFromStart = false;
	let settleTimer: ReturnType<typeof setTimeout> | undefined;
	let drag: { x: number; y: number; engaged?: boolean; distance: number; at: number; speed: number } | undefined;

	const isRtl = () => getComputedStyle(dialog).direction === "rtl";

	/** How far a movement points away from the page: down for a bottom panel, toward the screen edge for a side panel. */
	function awayFromPage(dx: number, dy: number) {
		return side === "bottom" ? dy : isRtl() ? -dx : dx;
	}

	/** True when nothing between the target and the panel can still scroll back toward its start. */
	function atStart(target: EventTarget | null) {
		for (let element: Element | null = target instanceof Element ? target : dialog; element; element = element.parentElement) {
			if (side === "bottom" ? element.scrollTop > 0 : element.scrollLeft !== 0) return false;
			if (element === dialog) return true;
		}
		return true;
	}

	/** Resists more the further it goes, so the panel never runs away from the pointer. */
	function showPull(distance: number) {
		if (!session || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		const offset = pullStretch * (1 - Math.exp(-distance / pullStretch));
		const translate = side === "bottom" ? `0 ${offset}px` : `${isRtl() ? -offset : offset}px 0`;
		dialog.style.translate = session.foreground.style.translate = translate;
	}

	/** Return the pulled panel and page to rest, alongside the close animation when there is one. */
	function settlePull(timing: KeyframeAnimationOptions = { duration: 320, easing: "cubic-bezier(0.32, 0.72, 0, 1)" }) {
		pull = 0;
		clearTimeout(settleTimer);
		for (const element of [dialog, session?.foreground]) {
			if (!element?.style.translate) continue;
			element.animate([{ translate: element.style.translate }, { translate: "0 0" }], { ...timing, fill: "none" });
			element.style.translate = "";
		}
	}

	function pullBy(distance: number, threshold: number) {
		pull = Math.max(0, distance);
		if (pull >= threshold) close();
		else showPull(pull);
	}

	/** Wheel and touch listeners for pull to close. A wheel gesture counts only when it starts at the panel's start, so momentum from scrolling the content never closes it. For touch, the first clear movement decides: mostly away from the page pulls the panel, anything else scrolls as usual. A quick flick closes as surely as a long drag. */
	function pullListeners(node: HTMLDialogElement) {
		if (!pullToClose) return;
		const wheel = (event: WheelEvent) => {
			if (!open || !session || event.ctrlKey) return;
			if (event.timeStamp - wheelAt > wheelIdle) wheelFromStart = atStart(event.target);
			wheelAt = event.timeStamp;
			const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? node.clientHeight : 1;
			const delta = awayFromPage(-event.deltaX * unit, -event.deltaY * unit);
			if (!wheelFromStart || (pull === 0 && (delta <= 0 || !atStart(event.target)))) return;
			event.preventDefault();
			pullBy(pull + delta, wheelThreshold);
			clearTimeout(settleTimer);
			if (open) settleTimer = setTimeout(() => settlePull(), wheelIdle);
		};
		const touchstart = (event: TouchEvent) => {
			const [point] = event.touches;
			drag = event.touches.length === 1 && open && atStart(event.target) ? { x: point.clientX, y: point.clientY, distance: 0, at: event.timeStamp, speed: 0 } : undefined;
		};
		const touchmove = (event: TouchEvent) => {
			if (!drag || !session) return;
			const [point] = event.touches;
			const dx = point.clientX - drag.x;
			const dy = point.clientY - drag.y;
			const distance = awayFromPage(dx, dy);
			if (drag.engaged === undefined) {
				if (Math.hypot(dx, dy) < 6) return;
				drag.engaged = distance > Math.abs(side === "bottom" ? dx : dy);
			}
			if (!drag.engaged) return (drag = undefined);
			event.preventDefault();
			drag.speed = (distance - drag.distance) / Math.max(1, event.timeStamp - drag.at);
			drag.distance = distance;
			drag.at = event.timeStamp;
			pullBy(distance, Infinity);
		};
		const touchend = () => {
			if (!drag?.engaged) return (drag = undefined);
			if (drag.distance >= dragThreshold || (drag.speed > 1 && drag.distance > 60)) close();
			else settlePull();
			drag = undefined;
		};
		node.addEventListener("wheel", wheel, { passive: false });
		node.addEventListener("touchstart", touchstart, { passive: true });
		node.addEventListener("touchmove", touchmove, { passive: false });
		node.addEventListener("touchend", touchend);
		node.addEventListener("touchcancel", touchend);
		return () => {
			clearTimeout(settleTimer);
			node.removeEventListener("wheel", wheel);
			node.removeEventListener("touchstart", touchstart);
			node.removeEventListener("touchmove", touchmove);
			node.removeEventListener("touchend", touchend);
			node.removeEventListener("touchcancel", touchend);
		};
	}

	function isOutside(event: PointerEvent) {
		const { left, top, right, bottom } = dialog.getBoundingClientRect();
		return event.target === dialog && (event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom);
	}

	/** Measures the page and panel, then starts or updates both animations. They share one start time, even if the browser resolves them on different frames. */
	function updateGeometry() {
		if (!session || !dialog.open) return;
		const { foreground } = session;
		const viewport = window.visualViewport;
		const root = document.documentElement;
		const width = viewport?.width ?? root.clientWidth;
		const height = viewport?.height ?? window.innerHeight;
		const left = viewport?.offsetLeft ?? 0;
		const top = viewport?.offsetTop ?? 0;
		dialog.style.setProperty("--view-width", `${width}px`);
		dialog.style.setProperty("--view-height", `${height}px`);
		dialog.style.setProperty("--view-left", `${left}px`);
		dialog.style.setProperty("--view-top", `${top}px`);

		const styles = getComputedStyle(dialog);
		const gapSetting = Number(styles.getPropertyValue("--underlay-gap").trim() || 16);
		const gap = Number.isFinite(gapSetting) ? Math.max(0, gapSetting) : 16;
		const x = window.scrollX + left - offset.x;
		const y = window.scrollY + top - offset.y;
		const clip = `${y}px ${foreground.offsetWidth - x - width}px ${foreground.offsetHeight - y - height}px ${x}px`;
		const scale = (length: number) => Math.max(0.1, 1 - (2 * gap) / length);
		const rtl = styles.direction === "rtl";
		const shift = side === "bottom" ? `0, ${-dialog.offsetHeight}px` : `${(rtl ? 1 : -1) * dialog.offsetWidth}px, 0`;
		const hidden = side === "bottom" ? "inset(100% 0 0 0)" : rtl ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)";
		foreground.style.transformOrigin = `${x + width / 2}px ${y + height / 2}px`;
		const frames = [
			{ transform: "none", clipPath: `inset(${clip} round 0px)` },
			{ transform: `translate(${shift}) scale(${scale(width)}, ${scale(height)})`, clipPath: `inset(${clip} round var(--underlay-radius, 1.5rem))` },
		];
		const revealFrames = [{ clipPath: hidden }, { clipPath: "inset(0)" }];
		if (slide && reveal) {
			(slide.effect as KeyframeEffect).setKeyframes(frames);
			(reveal.effect as KeyframeEffect).setKeyframes(revealFrames);
			return;
		}

		const durationValue = styles.getPropertyValue("--underlay-duration").trim() || "420ms";
		const duration = Number.parseFloat(durationValue) * (durationValue.endsWith("ms") ? 1 : 1000);
		const instant = matchMedia("(prefers-reduced-motion: reduce)").matches;
		const timing: KeyframeAnimationOptions = {
			duration: instant ? 0 : Math.max(0, duration || 0),
			easing: styles.getPropertyValue("--underlay-easing").trim() || "cubic-bezier(0.32, 0.72, 0, 1)",
			fill: "both",
		};
		slide = foreground.animate(frames, timing);
		reveal = dialog.animate(revealFrames, timing);
		reveal.startTime = slide.startTime = document.timeline.currentTime;
	}

	function release() {
		const current = session;
		if (!current) return;
		session = undefined;
		observer?.disconnect();
		window.visualViewport?.removeEventListener("resize", updateGeometry);
		window.visualViewport?.removeEventListener("scroll", updateGeometry);
		window.removeEventListener("scroll", updateGeometry);
		slide?.cancel();
		reveal?.cancel();
		slide = reveal = undefined;
		pull = 0;
		clearTimeout(settleTimer);
		dialog.style.translate = current.foreground.style.translate = "";
		current.foreground.style.transformOrigin = "";
		if (dialog.open) dialog.close();
		current.release();
		onclose?.();
	}

	/** Opens the panel. `onopen` runs first, so the consumer can restore its normal HTML before the page is measured and moved. */
	async function show() {
		if (typeof dialog.showModal !== "function") return close();
		const current = shell.activate(dialog);
		if (!current) return close();
		session = current;
		onopen?.();
		await tick();
		if (session !== current || !open) return;
		const bounds = current.foreground.getBoundingClientRect();
		offset = { x: bounds.left + window.scrollX, y: bounds.top + window.scrollY };
		dialog.showModal();
		updateGeometry();
		observer = new ResizeObserver(updateGeometry);
		observer.observe(current.foreground);
		observer.observe(dialog);
		window.visualViewport?.addEventListener("resize", updateGeometry);
		window.visualViewport?.addEventListener("scroll", updateGeometry);
		window.addEventListener("scroll", updateGeometry, { passive: true });
	}

	function sync(next: boolean) {
		if (!session) {
			if (next) void show();
			return;
		}
		if (next) {
			if (slide && slide.playbackRate < 0) {
				slide.reverse();
				reveal?.reverse();
			}
		} else if (!slide || !slide.effect?.getTiming().duration || matchMedia("(prefers-reduced-motion: reduce)").matches) {
			release();
		} else {
			slide.onfinish = () => {
				if (!open) release();
			};
			const { duration, easing } = slide.effect.getTiming();
			settlePull({ duration: Number(duration), easing });
			slide.reverse();
			reveal?.reverse();
		}
	}

	$effect(() => {
		const next = open;
		untrack(() => sync(next));
	});
	$effect(() => () => release());
</script>

<svelte:window onresize={updateGeometry} />

<dialog
	bind:this={dialog}
	{@attach pullListeners}
	{id}
	aria-label={label}
	aria-labelledby={labelledby}
	closedby="any"
	data-side={side}
	class={className}
	style:--underlay-size={size}
	oncancel={(event) => {
		event.preventDefault();
		close();
	}}
	onclose={() => {
		if (!dialog.open && session) {
			close();
			release();
		}
	}}
	onpointerdown={(event) => {
		outsidePress = isOutside(event);
	}}
	onpointerup={(event) => {
		if (outsidePress && isOutside(event) && !("closedBy" in dialog)) close();
		outsidePress = false;
	}}>
	{@render children(close)}
</dialog>

<style>
	dialog {
		position: fixed;
		inset: auto;
		max-inline-size: none;
		max-block-size: none;
		margin: 0;
		padding: 0;
		border: 0;
		overflow: auto;
		overscroll-behavior: contain;
		background: var(--underlay-panel, Canvas);
		color: var(--underlay-foreground, CanvasText);
		scroll-padding-block: var(--underlay-scroll-padding, 1rem) 1rem;

		&:not([open]) {
			display: none;
		}

		&[data-side="end"] {
			--panel-width: min(var(--underlay-size), 85%, calc(var(--view-width, 100dvw) * 0.85));
			top: var(--view-top, 0px);
			left: calc(var(--view-left, 0px) + var(--view-width, 100dvw) - var(--panel-width));
			width: var(--panel-width);
			height: var(--view-height, 100dvh);

			&:dir(rtl) {
				left: var(--view-left, 0px);
			}
		}

		&[data-side="bottom"] {
			--panel-height: min(var(--underlay-size), calc(var(--view-height, 100dvh) - min(3.5rem, var(--view-height, 100dvh) * 0.18)));
			top: calc(var(--view-top, 0px) + var(--view-height, 100dvh) - var(--panel-height));
			left: var(--view-left, 0px);
			width: var(--view-width, 100dvw);
			height: var(--panel-height);
		}

		&::backdrop {
			overflow: hidden;
			overscroll-behavior: contain;
			background: transparent;
		}
	}
</style>
