/**
 * Deep Cut's long answer lists: every Shahid Kapoor film, every F1 driver,
 * every river, so a rare answer is never "not on our list". One file a
 * question in ./deepcut-more, fetched only when that question comes up.
 *
 * Same format as the bank ("Answer/alias; Next answer"). A first name that is
 * already in the bank adds its aliases to that answer.
 */
import { addAnswers, clean, type MoreAnswers, type Prompt } from "@/lib/deepcut";

const files = import.meta.glob<{ default: MoreAnswers }>("./deepcut-more/*.json");
const done = new Set<string>();

/** The file for a question: its words, joined with dashes. */
export const moreFile = (p: Prompt) => `./deepcut-more/${clean(p.q).replace(/ /g, "-")}.json`;

/** Loads the long lists for these prompts. Resolves either way: without them the bank still works. */
export async function loadMore(prompts: Prompt[]) {
  await Promise.all(
    prompts.map(async (p) => {
      const load = files[moreFile(p)];
      if (!load || done.has(p.q)) return;
      try {
        addAnswers(p, (await load()).default);
        done.add(p.q);
      } catch {
        // Offline or a new version just went out: play on with the bank.
      }
    }),
  );
}
