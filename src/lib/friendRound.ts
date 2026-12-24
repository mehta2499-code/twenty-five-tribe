/**
 * "What would they do?": once a month, the poll week that starts on the last
 * Thursday of the month is a special round about your 25.
 *
 * - You get 10 questions, each about a different friend: "Riya wins ₹1 lakh
 *   tomorrow. What does Riya do first?" with 4 answers. Pick what you think
 *   they'd do.
 * - You also answer 5 questions about yourself: the same ones your friends
 *   are guessing about you.
 * - When the friend answers, everyone who guessed finds out if they were
 *   right. A right guess wins gems. The friend sees, anonymously, how well
 *   their 25 know them.
 *
 * Which questions a round uses, which 5 are about you and which 10 friends
 * you guess about are all worked out the same way on every phone (a hash of
 * the week and the people), so nothing needs to be stored until someone
 * answers. The server checks friendships, stores answers and pays out gems.
 */
import { supabase } from "@/integrations/supabase/client";
import { _get, mutualFriends, type Person } from "@/lib/social";
import { addDays } from "@/lib/daily";
import { PER_WEEK, myVotesThisWeek, pollWeek } from "@/lib/polls";

/** Gems for a right guess. Keep in sync with public.fr_answer / fr_guess. */
export const GUESS_GEMS = 10;
/** Questions about friends, and about yourself, per round. */
export const GUESSES = 10;
export const ABOUT_ME = 5;
/** Questions in each month's round (5 of these are about you). */
const PER_ROUND = 10;

/** q: about a friend ({n} = their name). me: the same question about you, where
 * the automatic "you" wording would read wrong. */
export type FrQ = { q: string; me?: string; a: [string, string, string, string] };

/**
 * The questions. {n} is the friend's first name (or "you" when it's about you,
 * see `ask`). Light and fun, never mean. ONLY ADD TO THE END: answers are
 * stored by position in this list.
 */
export const BANK: FrQ[] = [
  {
    q: "{n} wins ₹1 lakh tomorrow. What does {n} do first?",
    a: ["✈️ Books a trip", "🛍️ Shopping spree", "💰 Saves every rupee", "🎉 Party for the 25"],
  },
  {
    q: "It's 4 AM and {n} is hungry. What happens?",
    a: ["🍜 Maggi, obviously", "🛵 Orders online", "🍪 Raids the fridge", "😴 Sleeps through it"],
  },
  {
    q: "{n}'s phone is at 2%. Who does {n} text?",
    a: ["🏠 Family", "💘 Crush", "👯 Best friend", "🤳 Nobody, posts a story"],
  },
  {
    q: "{n} gets a free Sunday. How does it go?",
    a: ["🛌 In bed all day", "🏏 Out with friends", "📺 Binges a show", "📋 Finishes pending work"],
  },
  {
    q: "At a wedding, where do you find {n}?",
    me: "At a wedding, where would your friends find you?",
    a: ["💃 Dance floor", "🍗 Food counter", "📸 Photo booth", "🍻 With the uncles at the bar"],
  },
  {
    q: "{n} is on a first date. What does {n} order?",
    a: [
      "☕ Just a coffee",
      "🍝 The fancy pasta",
      "🍕 Pizza to share",
      "🍽️ Whatever the date orders",
    ],
  },
  {
    q: "Someone cuts in front of {n} in a queue. What does {n} do?",
    a: [
      "🗣️ Calls it out loud",
      "😤 Glares in silence",
      "🙂 Lets it go",
      "📱 Complains in the group chat later",
    ],
  },
  {
    q: "{n} can live in any city for a year. Which?",
    a: ["🗼 Paris", "🏙️ New York", "🏖️ Goa", "🗻 Tokyo"],
  },
  {
    q: "{n}'s go-to drink at a café?",
    a: ["☕ Cutting chai", "🧋 Cold coffee", "🍵 Green tea", "🥤 Something with whipped cream"],
  },
  {
    q: "{n} finds ₹2,000 on the road. What next?",
    a: [
      "👮 Hands it in",
      "🍕 Treats everyone",
      "🤫 Keeps it, tells nobody",
      "🙏 Gives it to someone who needs it",
    ],
  },
  {
    q: "What's {n}'s ideal holiday?",
    a: ["🏔️ Mountains", "🏝️ Beach", "🏛️ A new city to explore", "🏡 Home, doing nothing"],
  },
  {
    q: "{n} is stuck in traffic for an hour. What's playing?",
    a: ["🎶 Old Bollywood", "🎧 A podcast", "📞 A long call", "🎤 Loud singing, windows down"],
  },
  {
    q: "{n} gets a group invite to a 6 AM trek. What's the reply?",
    a: ["🙋 I'm in!", "😴 Seen, no reply", "🙅 Absolutely not", "🤥 'Will try' (won't come)"],
  },
  {
    q: "How does {n} say sorry after a fight?",
    a: [
      "💬 A long message",
      "🐸 Sends a meme",
      "🍫 Shows up with food",
      "🙃 Acts like nothing happened",
    ],
  },
  {
    q: "{n}'s superpower of choice?",
    a: ["🫥 Invisibility", "🕊️ Flying", "🧠 Reading minds", "⏪ Rewinding time"],
  },
  {
    q: "Friday night. Where's {n}?",
    me: "Friday night. Where are you?",
    a: ["🎉 At a party", "🍿 Movie at home", "🍻 Chill drinks with a few", "💼 Still working"],
  },
  {
    q: "{n} has to eat one food forever. Which?",
    a: ["🍛 Biryani", "🍕 Pizza", "🥘 Dal chawal", "🍜 Momos"],
  },
  {
    q: "{n}'s phone wallpaper is most likely…",
    a: ["🐶 A pet", "🌄 Scenery", "👪 Friends or family", "🖤 Plain black"],
  },
  {
    q: "{n} is planning a birthday. What kind?",
    a: [
      "🎊 Big house party",
      "🍽️ Dinner with a few",
      "✈️ A trip",
      "🫣 Pretends it's not their birthday",
    ],
  },
  {
    q: "At a horror movie, {n} is…",
    a: [
      "😱 Screaming the loudest",
      "🙈 Hiding behind hands",
      "😂 Laughing at it",
      "🍿 Totally calm",
    ],
  },
  {
    q: "{n}'s texting style?",
    a: ["📝 Paragraphs", "🔤 'k'", "🎙️ Voice notes only", "😂 Only memes and emojis"],
  },
  {
    q: "{n} can have dinner with anyone, alive or not. Who?",
    a: ["🎬 A film star", "🏏 A cricketer", "🧓 A grandparent", "🧠 A great scientist"],
  },
  {
    q: "{n} gets a ₹5,000 gift card. Where?",
    a: ["👟 Sneakers", "📚 Books", "🎮 Games", "💄 Skincare or make-up"],
  },
  {
    q: "What does {n} do on a long flight?",
    a: [
      "😴 Sleeps all the way",
      "🎬 Back-to-back movies",
      "🗣️ Chats with the neighbour",
      "💻 Works",
    ],
  },
  {
    q: "Monsoon evening. What's {n} doing?",
    me: "Monsoon evening. What are you doing?",
    a: [
      "☕ Chai and pakode",
      "🌧️ Dancing in the rain",
      "🛋️ Blanket and a movie",
      "😩 Complaining about the traffic",
    ],
  },
  {
    q: "{n} gets a surprise day off. First thing?",
    a: [
      "😴 Sleeps till noon",
      "📞 Calls friends to go out",
      "🧹 Cleans the room",
      "🛍️ Goes shopping",
    ],
  },
  { q: "Which pet would {n} pick?", a: ["🐶 Dog", "🐱 Cat", "🐠 Fish", "🚫 No pets, thanks"] },
  {
    q: "{n} is the main character in a film. What kind?",
    a: ["😂 Comedy", "💘 Romance", "💥 Action", "🔪 Thriller"],
  },
  {
    q: "What's {n}'s karaoke song?",
    a: [
      "🎤 A 90s Bollywood hit",
      "🎸 An English rock song",
      "💃 A Punjabi banger",
      "🙅 Refuses to sing",
    ],
  },
  {
    q: "The group can't decide where to eat. What does {n} do?",
    a: [
      "👑 Decides for everyone",
      "🤷 'Anything is fine'",
      "📱 Opens 4 apps to compare",
      "🍔 Suggests the usual place",
    ],
  },
  {
    q: "{n} hears a juicy secret. What happens?",
    a: [
      "🤐 Takes it to the grave",
      "🍵 Tells one person only",
      "📢 Everyone knows by night",
      "😬 Forgets it by tomorrow",
    ],
  },
  {
    q: "How does {n} pack for a trip?",
    a: [
      "📋 A checklist a week before",
      "🧳 Night before, in a panic",
      "🎒 Forgets half of it",
      "👕 Packs way too much",
    ],
  },
  {
    q: "{n} at 7 AM is…",
    me: "You at 7 AM are…",
    a: [
      "🏃 Already at the gym",
      "☕ On the second chai",
      "😴 Fast asleep",
      "😩 Snoozing the 5th alarm",
    ],
  },
  {
    q: "{n}'s dream car?",
    a: ["🏎️ Something fast", "🚙 A big SUV", "🛵 A scooter is enough", "🚕 Cabs forever"],
  },
  {
    q: "Pick {n}'s comfort show.",
    a: ["📺 An old sitcom", "🇰🇷 A K-drama", "🕵️ A crime show", "🎭 An Indian family drama"],
  },
  {
    q: "{n} is cooking for the 25. What's on the menu?",
    a: [
      "🍝 Pasta",
      "🍛 A proper Indian meal",
      "🍳 Eggs, anything with eggs",
      "📞 Orders and calls it cooking",
    ],
  },
  {
    q: "{n} wakes up famous. What for?",
    a: ["🎤 Music", "😂 A viral video", "⚽ Sport", "💼 Business"],
  },
  {
    q: "What does {n} do when bored at work or class?",
    a: ["📱 Scrolls reels", "✏️ Doodles", "💬 Texts the group", "😴 Naps with eyes open"],
  },
  {
    q: "Choose {n}'s ideal weekend plan.",
    a: ["🏕️ Camping", "🛍️ Mall and movie", "🍽️ Brunch with friends", "🛌 Doesn't leave the house"],
  },
  {
    q: "{n} gets a call from an unknown number. What happens?",
    a: [
      "📞 Picks up straight away",
      "🙅 Never picks up",
      "🔍 Googles the number first",
      "📵 Phone is on silent anyway",
    ],
  },
  {
    q: "How does {n} act on a bad day?",
    a: [
      "🎧 Music and alone time",
      "🗣️ Calls someone to vent",
      "🍫 Comfort food",
      "🙂 Acts totally fine",
    ],
  },
  {
    q: "{n} is on a road trip. Which seat?",
    a: [
      "🚗 Driving",
      "🎶 Front seat, in charge of music",
      "😴 Back seat, asleep",
      "🗺️ Navigator, with opinions",
    ],
  },
  {
    q: "What would {n} name a pet?",
    a: [
      "🍪 A food name (Biscuit, Momo)",
      "👑 A human name (Sharma ji)",
      "⭐ A celebrity's name",
      "🔤 Something nobody can say",
    ],
  },
  {
    q: "{n}'s reaction to a surprise party?",
    a: [
      "😭 Happy tears",
      "😳 Awkward and red",
      "🎉 Instantly the life of the party",
      "🤨 Knew all along",
    ],
  },
  {
    q: "Pick {n}'s game night choice.",
    a: ["🃏 Cards", "🎲 Ludo", "🕵️ Mafia or Imposter", "🎮 Video games"],
  },
  {
    q: "{n} can learn one skill overnight. Which?",
    a: ["🎸 An instrument", "🗣️ A new language", "💃 Dancing", "🍳 Cooking"],
  },
  {
    q: "{n} spots their ex at a party. What does {n} do?",
    me: "You spot your ex at a party. What do you do?",
    a: [
      "👋 Says hi, totally chill",
      "🏃 Leaves early",
      "💃 Dances harder",
      "📱 Texts the group immediately",
    ],
  },
  {
    q: "How does {n} handle money?",
    a: [
      "📊 A spreadsheet for everything",
      "💸 Gone by the 10th",
      "🐷 Quietly saves",
      "🤷 What money?",
    ],
  },
  {
    q: "{n}'s last-minute plan for New Year's Eve?",
    a: [
      "🎆 Big party",
      "🏠 House party with the 25",
      "😴 Asleep before midnight",
      "✈️ Somewhere new",
    ],
  },
  {
    q: "{n} is at a buffet. First plate?",
    a: [
      "🥗 Salad, being good",
      "🍗 Straight to the non-veg",
      "🍰 Desserts first",
      "🍽️ A bit of everything, piled high",
    ],
  },
  {
    q: "What does {n} carry everywhere?",
    a: ["🔋 A power bank", "🍬 Snacks", "💄 Lip balm", "🎧 Earphones"],
  },
  {
    q: "{n} gets to redo one thing from school. What?",
    a: [
      "💌 Confess to the crush",
      "📚 Study harder",
      "🏏 Play more sport",
      "🤪 Nothing, school was perfect",
    ],
  },
  {
    q: "How long does {n} take to get ready?",
    a: ["⚡ 5 minutes", "⏱️ 30 minutes", "⏳ An hour plus", "🫠 Depends who's coming"],
  },
  {
    q: "{n} is lost in a new city. What happens?",
    a: [
      "🗺️ Opens Maps right away",
      "🗣️ Asks a stranger",
      "🚶 Walks around and enjoys it",
      "📞 Calls someone to help",
    ],
  },
  {
    q: "{n}'s favourite way to celebrate good news?",
    a: [
      "🍰 Something sweet",
      "📞 Calls everyone",
      "🤳 Posts about it",
      "🤫 Keeps it to themselves",
    ],
  },
  {
    q: "Which festival is {n} most excited for?",
    me: "Which festival are you most excited for?",
    a: ["🪔 Diwali", "🎨 Holi", "🎄 Christmas", "🎆 New Year"],
  },
  {
    q: "What's {n}'s move in an argument?",
    a: ["🧠 Facts and screenshots", "🔊 Gets louder", "🚶 Walks away", "😂 Makes a joke"],
  },
  {
    q: "{n} gets a free tattoo. What is it?",
    a: [
      "🌸 Something small and cute",
      "📝 A meaningful word",
      "🐉 Something huge",
      "🙅 No tattoo, ever",
    ],
  },
  {
    q: "If {n} had a YouTube channel, it'd be about…",
    a: ["🍲 Food", "✈️ Travel", "😂 Comedy", "💪 Fitness"],
  },
  {
    q: "{n} finds out the group made plans without them. Reaction?",
    me: "You find out the group made plans without you. Reaction?",
    a: [
      "😂 Roasts everyone",
      "🥲 Sad but says nothing",
      "📸 Asks for photos",
      "😤 Leaves the group chat (for a day)",
    ],
  },
  {
    q: "What time does {n} go to sleep?",
    a: ["🌙 Before 11", "🕛 Around midnight", "🌚 2 AM, scrolling", "☀️ What is sleep?"],
  },
  {
    q: "{n} gets an extra hour every day. Spends it on…",
    me: "You get an extra hour every day. You spend it on…",
    a: ["😴 Sleep", "🏋️ Exercise", "📞 People", "📺 More shows"],
  },
  {
    q: "{n}'s birthday wish for the 25 is…",
    a: [
      "✈️ One big trip together",
      "🍽️ A huge dinner",
      "🏠 Everyone at their place",
      "🫂 Just that you all show up",
    ],
  },
  {
    q: "At a theme park, {n} goes first to…",
    me: "At a theme park, you go first to…",
    a: [
      "🎢 The scariest ride",
      "🎠 Something calm",
      "🍦 The food stalls",
      "📸 The best photo spot",
    ],
  },
  {
    q: "{n} is texting a crush. How long before replying?",
    a: [
      "⚡ Instantly",
      "⏱️ Exactly 10 minutes, on purpose",
      "🕰️ Hours, overthinking it",
      "🫣 Types, deletes, never sends",
    ],
  },
  {
    q: "Which job would {n} secretly love?",
    a: ["🍳 Chef", "🎬 Actor", "🧭 Travel writer", "🐾 Running an animal shelter"],
  },
  {
    q: "{n} is hosting. What's the vibe?",
    a: [
      "🕯️ Fancy dinner",
      "🍕 Pizza and games",
      "🎶 Loud music and dancing",
      "🛋️ Movies and blankets",
    ],
  },
  {
    q: "What would {n} do with a whole day alone?",
    a: ["📚 Read", "🚶 Long walk somewhere new", "🍳 Cook something big", "📱 Phone, all day"],
  },
  {
    q: "{n}'s reaction to a cockroach in the room?",
    a: [
      "🏃 Leaves the room",
      "🩴 Handles it, chappal ready",
      "😱 Screams for help",
      "🤝 Lets it live",
    ],
  },
  {
    q: "How does {n} take photos on a trip?",
    a: [
      "📸 300 photos a day",
      "🤳 Only selfies",
      "🌅 Only views, no people",
      "🙅 Forgets to take any",
    ],
  },
];

// ---------- Which week, which questions ----------
const DAY = 86_400_000;
const month = (key: string) => key.slice(0, 7);

/** Is this poll week (its key, "YYYY-MM-DD", the Thursday it began) a round? */
export function isRoundWeek(key = pollWeek()) {
  // December 2026's round was moved a week earlier (one-off; fr_round_week too).
  if (key === "2026-12-24") return true;
  if (key === "2026-12-31") return false;
  // The last Thursday of a month: a week later it's a new month.
  return key >= "2026-11-26" && month(addDays(key, 7)) !== month(key);
}

/** The week before this one, and whether it was a round (for last round's results). */
export function lastRoundWeek(key = pollWeek()) {
  const prev = addDays(key, -7);
  return isRoundWeek(prev) ? prev : null;
}

/** A string hash, well mixed so similar inputs give unrelated orders. */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}
const ORDER = BANK.map((_, i) => i).sort((a, b) => hash("fr:" + a) - hash("fr:" + b));

/** This round's 10 questions (positions in BANK), new each month. */
export function roundQuestions(week = pollWeek()): number[] {
  const [y, m] = week.split("-").map(Number);
  const rounds = Math.floor(ORDER.length / PER_ROUND);
  const k = (((y * 12 + m) % rounds) + rounds) % rounds;
  return ORDER.slice(k * PER_ROUND, k * PER_ROUND + PER_ROUND);
}

/** The 5 questions about one person this round. */
export function questionsAbout(person: string, week = pollWeek()): number[] {
  return [...roundQuestions(week)]
    .sort((a, b) => hash(week + person + a) - hash(week + person + b))
    .slice(0, ABOUT_ME);
}

/** The 10 friends you guess about this round, each with their question. */
export function myGuessList(week = pollWeek()): { person: Person; q: number }[] {
  const me = _get().me?.id ?? "me";
  return [...mutualFriends()]
    .sort((a, b) => hash(week + me + a.id) - hash(week + me + b.id))
    .slice(0, GUESSES)
    .map((person) => {
      const about = questionsAbout(person.id, week);
      return { person, q: about[hash(week + me + person.id + "q") % about.length] };
    });
}

/** The question with a name in it. About you: "you". */
export function ask(q: number, name: string | null) {
  const text = BANK[q]?.q ?? "";
  if (name) return text.replaceAll("{n}", name.split(" ")[0]);
  if (BANK[q]?.me) return BANK[q].me!;
  // About yourself: "Riya wins ₹1 lakh tomorrow. What does Riya do first?"
  // becomes "You win ₹1 lakh tomorrow. What do you do first?"
  return text
    .replace(/^\{n\}'s /, "Your ")
    .replace(/^\{n\} is /, "You're ")
    .replace(/^\{n\} has /, "You have ")
    .replace(/^\{n\} can /, "You can ")
    .replace(/^\{n\} (\w+?)s /, "You $1 ")
    .replace(/What does \{n\} (\w+)/g, "What do you $1")
    .replace(/How does \{n\} (\w+)/g, "How do you $1")
    .replace(/How long does \{n\} (\w+)/g, "How long do you $1")
    .replace(/does \{n\}/g, "do you")
    .replace(/would \{n\}/g, "would you")
    .replace(/\{n\}'s/g, "your")
    .replace(/\{n\} is/g, "you are")
    .replace(/\{n\}/g, "you");
}

// ---------- Talking to the server ----------
export type RoundState = {
  /** Your own answers: question -> choice. */
  mine: Record<number, number>;
  /** Your guesses this round. answer: their own answer, once they've given it. */
  guesses: { subject: string; q: number; choice: number; answer: number | null }[];
  /** Guesses about you, per question: how many picked each answer. */
  about: { q: number; counts: [number, number, number, number] }[];
};
const EMPTY: RoundState = { mine: {}, guesses: [], about: [] };

export async function roundState(week = pollWeek()): Promise<RoundState> {
  if (_get().mode !== "live") return EMPTY;
  const { data, error } = await supabase.rpc("fr_state" as never, { p_week: week } as never);
  if (error || !data) return EMPTY;
  const d = data as unknown as {
    mine: { q: number; choice: number }[] | null;
    guesses: RoundState["guesses"] | null;
    about: RoundState["about"] | null;
  };
  return {
    mine: Object.fromEntries((d.mine ?? []).map((r) => [r.q, r.choice])),
    guesses: d.guesses ?? [],
    about: d.about ?? [],
  };
}

/** Answer about yourself. */
export async function answerAboutMe(q: number, choice: number) {
  if (_get().mode !== "live") return;
  const { error } = await supabase.rpc("fr_answer" as never, { p_q: q, p_choice: choice } as never);
  if (error) throw new Error(error.message);
}

/** Guess what a friend would do. Returns their answer if they've already given it. */
export async function guess(subject: string, q: number, choice: number): Promise<number | null> {
  if (_get().mode !== "live") return null;
  const { data, error } = await supabase.rpc(
    "fr_guess" as never,
    { p_subject: subject, p_q: q, p_choice: choice } as never,
  );
  if (error) throw new Error(error.message);
  const a = (data as unknown as { answer: number | null } | null)?.answer;
  return typeof a === "number" ? a : null;
}

/** How you did: right guesses out of revealed ones, and how well your 25 know you. */
export function score(s: RoundState) {
  const revealed = s.guesses.filter((g) => g.answer !== null);
  const right = revealed.filter((g) => g.answer === g.choice).length;
  let total = 0;
  let hits = 0;
  for (const a of s.about) {
    const n = a.counts.reduce((x, y) => x + y, 0);
    const mineA = s.mine[a.q];
    if (mineA === undefined) continue;
    total += n;
    hits += a.counts[mineA] ?? 0;
  }
  return {
    right,
    revealed: revealed.length,
    guessed: s.guesses.length,
    knowMe: total ? Math.round((hits / total) * 100) : null,
    knowMeOf: total,
  };
}

export const daysLeft = (week = pollWeek()) =>
  Math.max(0, Math.ceil((Date.parse(`${addDays(week, 7)}T21:00:00+05:30`) - Date.now()) / DAY));

// ---------- For the polls buttons around the app ----------
/** What this week's polls are called. */
export const pollsTitle = () => (isRoundWeek() ? "Monthly Polls" : "Weekly Polls");

/** How many of this week's questions you still have to answer. */
export async function pollsLeft(): Promise<number> {
  if (!isRoundWeek()) return Math.max(0, PER_WEEK - Object.keys(await myVotesThisWeek()).length);
  const r = await roundState();
  const guessed = new Set(r.guesses.map((g) => g.subject));
  const me = questionsAbout(_get().me?.id ?? "me").filter((q) => r.mine[q] === undefined);
  return me.length + myGuessList().filter((g) => !guessed.has(g.person.id)).length;
}
