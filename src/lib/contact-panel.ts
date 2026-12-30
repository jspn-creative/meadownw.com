import { createContext } from "svelte";

/** The contact panel's open state. The layout owns the panel, and any page can open it. */
export const [getContactPanel, setContactPanel] = createContext<{ open: boolean }>();
