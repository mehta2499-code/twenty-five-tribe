/**
 * A daily-game try only counts once the game really starts. Games with their
 * own Start button (or "tap to start") call this at that moment; closing the
 * game before then uses no try.
 */
import { createContext, useContext } from "react";

export const BeginTry = createContext<() => void>(() => undefined);
export const useBeginTry = () => useContext(BeginTry);
