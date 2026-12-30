import { createContext } from "svelte";

type UnderlayShell = {
	activate: (
		dialog: HTMLDialogElement,
	) => { foreground: HTMLElement; release: () => void } | undefined;
};

export const [getUnderlay, setUnderlay] = createContext<UnderlayShell>();
