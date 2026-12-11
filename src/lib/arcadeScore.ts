/** How some arcade scores read (kept apart so the game list stays light). */

/** 1 to 25: score = 1000 − tenths of a second taken. */
export const oneTo25Time = (score: number) => `${((1000 - score) / 10).toFixed(1)}s`;

/** How a Perfect Pitch score reads: "94.2% match". */
export const pitchShow = (score: number) => `${(score / 10).toFixed(1)}% match`;
