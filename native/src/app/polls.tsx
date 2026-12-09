/**
 * Weekly Polls: anonymous compliments. Vote this week's questions, see what you
 * got picked for (spend gems to see who), ask a friend a question. Phone
 * version of app.polls.tsx; the rules live in src/lib/polls.ts and gems.ts.
 */
import { router, useLocalSearchParams } from "expo-router";
import { Eye, Flag, Gem, Lock, MessageCircleQuestion, Share2, Shuffle, Users, Vote } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import Animated, { FadeIn, FadeInDown, FadeInRight } from "react-native-reanimated";
import { ASK_COST, ASK_IDEAS, REVEAL_COST, answerAsk, askQuestion, askedForMe, myAsks, myReveals, revealVoter, shareAnswer, sharedPeople, skipAsk, useGems, type AskForMe, type MyAsk, type Reveal } from "@/lib/gems";
import { PER_WEEK, myPicks, myVotesThisWeek, newPollsWhen, optionsFor, questionsFor, vote, type Pick } from "@/lib/polls";
import { _get, mutualFriends, timeAgo, useSocial } from "@/lib/social";
import { personOf } from "~/lib/people";
import { Avatar, Button, buzz, Card, Press, T } from "~/ui/kit";
import { Confetti, Empty, Page, useToast } from "~/ui/page";
import { Sheet } from "~/ui/Sheet";
import { C, F } from "~/ui/theme";

const TONES = [C.lime, C.pink, C.sky, C.sun];
type Tab = "vote" | "picked" | "asked";
type Item = { kind: "q"; text: string } | { kind: "ask"; ask: AskForMe };

function who(id: string) {
  const me = _get().me;
  if (me && id === me.id) return { ...personOf("me"), name: "You" };
  return personOf(id);
}
const first = (n: string) => n.split(" ")[0];

export default function Polls() {
  useSocial();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<Tab>(params.tab === "picked" || params.tab === "asked" ? params.tab : "vote");
  const [votes, setVotes] = useState<Record<string, string> | null>(null);
  const [asks, setAsks] = useState<AskForMe[] | null>(null);
  const [shuffle, setShuffle] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [picks, setPicks] = useState<Pick[] | null>(null);
  const [party, setParty] = useState(0);
  const [reply, setReply] = useState("");
  const [sharing, setSharing] = useState<string | null>(null);
  const [toast, say] = useToast();

  useEffect(() => {
    try {
      localStorage.setItem("tf.seen.polls", "1");
    } catch {
      // ignore
    }
    void myVotesThisWeek().then(setVotes);
    void askedForMe()
      .then(setAsks)
      .catch(() => setAsks([]));
  }, []);
  useEffect(() => {
    if (tab === "picked" && !picks) void myPicks().then(setPicks);
  }, [tab, picks]);

  const enough = mutualFriends().length >= 2;
  const mine = asks ?? [];
  const items: Item[] = [
    ...mine.map((ask): Item => ({ kind: "ask", ask })),
    ...questionsFor()
      .slice(0, Math.max(0, PER_WEEK - mine.length))
      .map((text): Item => ({ kind: "q", text })),
  ];
  const isDone = (it: Item) => (it.kind === "q" ? !!votes?.[it.text] : it.ask.status === "answered");
  const keyOf = (it: Item) => (it.kind === "q" ? it.text : it.ask.id);
  const total = items.length;
  const done = votes && asks ? items.filter(isDone).length : 0;
  const current = votes && asks ? items.find((it) => !isDone(it)) : undefined;
  const index = current ? items.indexOf(current) : -1;
  const options = !current
    ? []
    : current.kind === "q"
      ? optionsFor(current.text, shuffle).map((p) => ({ id: p.id, ...personOf(p.id) }))
      : current.ask.options.filter((id) => mutualFriends().some((p) => p.id === id)).map((id) => ({ id, ...personOf(id) }));

  const finish = (it: Item, id: string | null) => {
    setTimeout(() => {
      if (it.kind === "q" && id) setVotes((v) => ({ ...(v ?? {}), [it.text]: id }));
      if (it.kind === "ask")
        setAsks((a) =>
          id
            ? (a ?? []).map((x) => (x.id === it.ask.id ? { ...x, status: "answered" as const, answer: id, reply: reply.trim() || null } : x))
            : (a ?? []).filter((x) => x.id !== it.ask.id),
        );
      setChosen(null);
      setShuffle(0);
      setReply("");
      if (done + 1 === total && id) {
        setParty((n) => n + 1);
        buzz("success");
      }
    }, 650);
  };

  const pick = async (id: string) => {
    if (!current || chosen) return;
    setChosen(id);
    buzz("medium");
    try {
      if (current.kind === "q") await vote(current.text, id);
      else await answerAsk(current.ask.id, id, reply);
    } catch (e) {
      say((e as Error).message);
      setChosen(null);
      return;
    }
    finish(current, id);
    if (current.kind === "ask") say("Sent. You can share it to Scenes below.");
  };

  const skip = async (report: boolean) => {
    if (!current || current.kind !== "ask" || chosen) return;
    try {
      await skipAsk(current.ask.id, report);
      say(report ? "Reported. Thanks for telling us." : "Skipped.");
      finish(current, null);
    } catch (e) {
      say((e as Error).message);
    }
  };

  const share = async (a: AskForMe) => {
    if (sharing) return;
    setSharing(a.id);
    try {
      await shareAnswer(a.id);
      setAsks((l) => (l ?? []).map((x) => (x.id === a.id ? { ...x, shared: true } : x)));
      say("Posted to Scenes. Who asked stays a secret 🤫");
      buzz("success");
    } catch (e) {
      say((e as Error).message);
    } finally {
      setSharing(null);
    }
  };
  const answered = mine.filter((a) => a.status === "answered" && a.answer);

  return (
    <View style={{ flex: 1 }}>
      <Page
        title="Weekly Polls"
        sub="Anonymous compliments. They'll know someone picked them, not who (unless they spend gems to see one)."
        right={<GemChip />}
      >
        <View style={{ paddingHorizontal: 20 }}>
          <Segments
            value={tab}
            onChange={setTab}
            items={[
              { v: "vote", label: `This week · ${done}/${total}` },
              { v: "picked", label: "Picked you" },
              { v: "asked", label: "Ask" },
            ]}
          />
        </View>

        {tab === "vote" && (
          <View style={{ paddingHorizontal: 20, marginTop: 18 }}>
            {!enough ? (
              <Empty
                icon={<Users size={40} color={C.ink2} />}
                title="You need a few mutual seats"
                body="Polls pick from people you're in each other's 25 with. Get 2 or more and polls unlock."
                action={<Button title="Find your people" onPress={() => router.push("/people")} />}
              />
            ) : !votes || !asks ? (
              <T color={C.ink2} center style={{ marginTop: 30 }}>
                Loading…
              </T>
            ) : current ? (
              <Animated.View key={keyOf(current)} entering={FadeInRight.springify().damping(17)}>
                <View style={{ flexDirection: "row", gap: 4, marginBottom: 12 }}>
                  {items.map((it) => (
                    <View key={keyOf(it)} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: isDone(it) ? C.lime : it === current ? C.ink : C.fill2 }} />
                  ))}
                </View>
                <View style={{ backgroundColor: current.kind === "ask" ? C.sky : TONES[index % 4], borderRadius: 26, padding: 20, borderWidth: 2, borderColor: C.edge }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                    {current.kind === "ask" && <Gem size={14} color={C.onAccent} />}
                    <T size={13} weight="extrabold" color={C.onAccent} style={{ opacity: 0.8 }}>
                      {current.kind === "ask" ? "A friend asked you this" : `Question ${index + 1} of ${total}`}
                    </T>
                  </View>
                  <T weight="chalk" size={28} color={C.onAccent} style={{ marginTop: 8, lineHeight: 32 }}>
                    {current.kind === "q" ? current.text : current.ask.question}
                  </T>
                </View>
                {current.kind === "ask" && (
                  <TextInput
                    value={reply}
                    onChangeText={setReply}
                    maxLength={120}
                    editable={!chosen}
                    placeholder="Add a reply (optional, only they see it)"
                    placeholderTextColor={C.ink2}
                    keyboardAppearance="dark"
                    style={{ marginTop: 12, minHeight: 48, borderRadius: 14, paddingHorizontal: 14, backgroundColor: C.fill, color: C.ink, fontFamily: F.medium, fontSize: 15 }}
                  />
                )}
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 16 }}>
                  {options.map((p) => {
                    const on = chosen === p.id;
                    return (
                      <Press
                        key={p.id}
                        onPress={() => void pick(p.id)}
                        disabled={!!chosen}
                        haptic={false}
                        accessibilityLabel={p.name}
                        style={{
                          width: "47%",
                          flexGrow: 1,
                          alignItems: "center",
                          gap: 8,
                          paddingVertical: 16,
                          borderRadius: 22,
                          backgroundColor: on ? C.lime : C.surface,
                          borderWidth: 1.5,
                          borderColor: on ? C.edge : C.glassLine,
                          opacity: chosen && !on ? 0.5 : 1,
                          transform: [{ scale: on ? 1.04 : 1 }],
                        }}
                      >
                        <Avatar src={p.avatar} initials={p.initials} color={p.color} size={56} />
                        <T weight="bold" numberOfLines={1} color={on ? C.onAccent : C.ink}>
                          {first(p.name)}
                        </T>
                      </Press>
                    );
                  })}
                </View>
                {current.kind === "q" ? (
                  <>
                    <Button
                      title="Shuffle"
                      kind="secondary"
                      icon={<Shuffle size={16} color={C.ink} />}
                      onPress={() => setShuffle((n) => n + 1)}
                      style={{ alignSelf: "center", marginTop: 14, minHeight: 44 }}
                    />
                    <Line icon={<Lock size={13} color={C.ink2} />} text="Your pick is anonymous. They can spend gems to see one person who picked them." />
                  </>
                ) : (
                  <>
                    <View style={{ flexDirection: "row", justifyContent: "center", gap: 10, marginTop: 14 }}>
                      <Button title="Skip" kind="quiet" onPress={() => void skip(false)} />
                      <Button title="Report" kind="quiet" icon={<Flag size={15} color={C.ink} />} onPress={() => void skip(true)} />
                    </View>
                    <Line icon={<Eye size={13} color={C.ink2} />} text="The friend who asked will see who you pick. You won't know who asked." />
                  </>
                )}
              </Animated.View>
            ) : (
              <Card style={{ alignItems: "center", padding: 24 }}>
                <Vote size={44} color={C.lime} />
                <T weight="extrabold" size={19} style={{ marginTop: 10 }}>
                  All done this week
                </T>
                <T size={14} color={C.ink2} center style={{ marginTop: 4, lineHeight: 20 }}>
                  {total} people just got a little dopamine because of you. New polls {newPollsWhen()}.
                </T>
                <Button title="See what you got picked for" onPress={() => setTab("picked")} style={{ marginTop: 14 }} />
              </Card>
            )}
            {answered.length > 0 && (
              <View style={{ marginTop: 24, gap: 10 }}>
                <Caps>Friends' questions you answered</Caps>
                {answered.map((a) => {
                  const p = who(a.answer!);
                  return (
                    <Card key={a.id} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                      <Avatar src={p.avatar} initials={p.initials} color={p.color} size={36} />
                      <View style={{ flex: 1 }}>
                        <T weight="bold" size={14}>
                          {a.question}
                        </T>
                        <T size={12} color={C.ink2} numberOfLines={1}>
                          You picked {p.name === "You" ? "yourself" : first(p.name)}
                          {a.reply ? ` · "${a.reply}"` : ""}
                        </T>
                      </View>
                      {a.shared ? (
                        <T size={12} color={C.ink2}>
                          Shared
                        </T>
                      ) : (
                        <Button title="Share" kind="secondary" icon={<Share2 size={15} color={C.ink} />} busy={sharing === a.id} onPress={() => void share(a)} style={{ minHeight: 38, paddingHorizontal: 12 }} />
                      )}
                    </Card>
                  );
                })}
                <T size={12} color={C.ink2}>
                  Sharing posts the question and your pick to Scenes. Nobody sees who asked.
                </T>
              </View>
            )}
          </View>
        )}
        {tab === "picked" && <PickedYou picks={picks} say={say} />}
        {tab === "asked" && <AskTab say={say} />}
      </Page>
      <Confetti fire={party} />
      {toast}
    </View>
  );
}

function Caps({ children }: { children: string }) {
  return (
    <T size={12} weight="black" color={C.ink2} style={{ textTransform: "uppercase", letterSpacing: 1 }}>
      {children}
    </T>
  );
}
function Line({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <View style={{ flexDirection: "row", gap: 6, justifyContent: "center", marginTop: 12, paddingHorizontal: 8 }}>
      <View style={{ marginTop: 3 }}>{icon}</View>
      <T size={13} color={C.ink2} center style={{ flexShrink: 1, lineHeight: 18 }}>
        {text}
      </T>
    </View>
  );
}

export function GemChip() {
  const w = useGems();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: C.fill, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6, marginRight: 12 }} accessible accessibilityLabel={`${w?.balance ?? 0} gems`}>
      <Gem size={14} color={C.sky} />
      <T weight="extrabold" size={14}>
        {w ? w.balance : "…"}
      </T>
    </View>
  );
}

export function Segments<V extends string>({ value, onChange, items }: { value: V; onChange: (v: V) => void; items: { v: V; label: string }[] }) {
  return (
    <View style={{ flexDirection: "row", backgroundColor: C.fill, borderRadius: 99, padding: 4 }}>
      {items.map((it) => {
        const on = it.v === value;
        return (
          <Pressable
            key={it.v}
            onPress={() => {
              buzz("select");
              onChange(it.v);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            style={{ flex: 1, minHeight: 40, borderRadius: 99, alignItems: "center", justifyContent: "center", backgroundColor: on ? C.lime : "transparent", paddingHorizontal: 6 }}
          >
            <T size={13.5} weight="bold" color={on ? C.onAccent : C.ink2} numberOfLines={1}>
              {it.label}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

function PickedYou({ picks, say }: { picks: Pick[] | null; say: (t: string) => void }) {
  const [reveals, setReveals] = useState<Reveal[]>([]);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const w = useGems();
  useEffect(() => {
    void myReveals()
      .then(setReveals)
      .catch(() => undefined);
  }, []);
  const reveal = async () => {
    if (!confirm) return;
    setBusy(true);
    try {
      const r = await revealVoter(confirm);
      setReveals((x) => [...x, { question: confirm, voter: r.voter, name: r.name, at: new Date().toISOString() }]);
      buzz("success");
      say(`It was ${first(r.name)} 👀`);
      setConfirm(null);
    } catch (e) {
      say((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <View style={{ paddingHorizontal: 20, marginTop: 18 }}>
      {!picks ? (
        <T color={C.ink2} center style={{ marginTop: 30 }}>
          Loading…
        </T>
      ) : picks.length === 0 ? (
        <Card style={{ alignItems: "center", padding: 24 }}>
          <Lock size={44} color={C.sun} />
          <T weight="extrabold" size={19} style={{ marginTop: 10 }}>
            Nothing yet
          </T>
          <T size={14} color={C.ink2} center style={{ marginTop: 4 }}>
            When someone picks you in a poll, it shows up here.
          </T>
        </Card>
      ) : (
        <View style={{ gap: 10 }}>
          <T size={13} color={C.ink2}>
            Tap Who? to spend {REVEAL_COST} gems and see one random person who picked you for it.
          </T>
          {picks.map((p, i) => {
            const seen = reveals.filter((r) => r.question === p.question);
            const more = seen.length < p.picks;
            return (
              <Animated.View key={p.question} entering={FadeInDown.delay(i * 40)} style={{ backgroundColor: TONES[i % 4], borderRadius: 22, padding: 16, borderWidth: 2, borderColor: C.edge }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <T weight="bold" color={C.onAccent} style={{ flex: 1, lineHeight: 20 }}>
                    {p.question}
                  </T>
                  <View style={{ alignItems: "flex-end" }}>
                    <T weight="chalk" size={22} color={C.onAccent}>
                      {p.picks}×
                    </T>
                    <T size={11} weight="bold" color={C.onAccent} style={{ opacity: 0.75 }}>
                      {timeAgo(p.at)}
                    </T>
                  </View>
                </View>
                {(seen.length > 0 || more) && (
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
                    {seen.map((r) => {
                      const f = who(r.voter);
                      return (
                        <View key={r.voter} style={{ flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "rgba(255,255,255,0.55)", borderRadius: 99, paddingRight: 10, padding: 2 }}>
                          <Avatar src={f.avatar} initials={f.initials} color={f.color} size={22} />
                          <T size={13} weight="bold" color={C.onAccent}>
                            {first(f.name === "Someone" ? r.name : f.name)}
                          </T>
                        </View>
                      );
                    })}
                    {more && (
                      <Press onPress={() => setConfirm(p.question)} accessibilityLabel="Who picked me?" style={{ flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: C.ink, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 5 }}>
                        <T size={13} weight="extrabold" color={C.page}>
                          Who?
                        </T>
                        <Gem size={13} color={C.page} />
                        <T size={13} weight="extrabold" color={C.page}>
                          {REVEAL_COST}
                        </T>
                      </Press>
                    )}
                  </View>
                )}
              </Animated.View>
            );
          })}
        </View>
      )}
      {confirm && (
        <Sheet title="See who picked you" onClose={() => setConfirm(null)}>
          <T weight="bold" size={16}>
            {confirm}
          </T>
          <T color={C.ink2} style={{ lineHeight: 21 }}>
            Spend {REVEAL_COST} gems to see one random person who picked you for this. You have {w ? w.balance : "…"}.
          </T>
          <Button title={busy ? "Revealing…" : `Reveal for ${REVEAL_COST} gems`} busy={busy} onPress={() => void reveal()} />
        </Sheet>
      )}
    </View>
  );
}

const STATUS: Record<MyAsk["status"], string> = {
  pending: "Waiting for an answer",
  answered: "Answered",
  skipped: `Skipped · ${ASK_COST} gems back`,
  expired: `Not answered in time · ${ASK_COST} gems back`,
  reported: "Removed after a report",
};

function AskTab({ say }: { say: (t: string) => void }) {
  const [list, setList] = useState<MyAsk[] | null>(null);
  const [open, setOpen] = useState(false);
  const load = () =>
    void myAsks()
      .then(setList)
      .catch(() => setList([]));
  useEffect(load, []);
  return (
    <View style={{ paddingHorizontal: 20, marginTop: 18 }}>
      <Card style={{ alignItems: "center", padding: 20 }}>
        <MessageCircleQuestion size={40} color={C.sky} />
        <T weight="extrabold" size={19} style={{ marginTop: 8 }}>
          Ask a friend anything
        </T>
        <T size={14} color={C.ink2} center style={{ marginTop: 4, lineHeight: 20 }}>
          Your question replaces one of their weekly polls. They pick from 4 people you choose (you can be one). They never know it was you. You see who they pick.
        </T>
        <Button title={`Ask a question · ${ASK_COST} gems`} onPress={() => setOpen(true)} style={{ marginTop: 14 }} />
      </Card>
      <View style={{ marginTop: 24, gap: 10 }}>
        <Caps>Your questions</Caps>
        {!list ? (
          <T color={C.ink2}>Loading…</T>
        ) : list.length === 0 ? (
          <T color={C.ink2}>You haven't asked anyone yet.</T>
        ) : (
          list.map((a) => {
            const t = who(a.target);
            const tName = first(t.name === "Someone" ? a.target_name : t.name);
            const ans = a.answer ? who(a.answer) : null;
            return (
              <Card key={a.id}>
                <T size={12} color={C.ink2}>
                  To {tName} · {timeAgo(Date.parse(a.created_at))}
                </T>
                <T weight="bold" style={{ marginTop: 2 }}>
                  {a.question}
                </T>
                {a.status === "answered" && ans ? (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8 }}>
                    <Avatar src={ans.avatar} initials={ans.initials} color={ans.color} size={28} />
                    <T weight="extrabold">
                      {tName} picked {ans.name === "You" ? "you 😳" : first(ans.name === "Someone" ? (a.answer_name ?? "someone") : ans.name)}
                    </T>
                  </View>
                ) : (
                  <T size={13} color={C.ink2} style={{ marginTop: 6 }}>
                    {STATUS[a.status]}
                  </T>
                )}
                {a.status === "answered" && !!a.reply && (
                  <View style={{ marginTop: 8, backgroundColor: C.fill2, borderRadius: 14, padding: 10 }}>
                    <T size={14}>“{a.reply}”</T>
                  </View>
                )}
                {a.status === "answered" && a.shared && (
                  <T size={12} color={C.ink2} style={{ marginTop: 6 }}>
                    They shared it to Scenes. You're still anonymous.
                  </T>
                )}
              </Card>
            );
          })
        )}
      </View>
      {open && (
        <AskSheet
          onClose={() => setOpen(false)}
          onSent={(name) => {
            setOpen(false);
            say(`Sent to ${name}. Anonymously 🤫`);
            load();
          }}
        />
      )}
    </View>
  );
}

function AskSheet({ onClose, onSent }: { onClose: () => void; onSent: (name: string) => void }) {
  const friends = mutualFriends();
  const w = useGems();
  const [target, setTarget] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [shared, setShared] = useState<string[] | null>(null);
  const [chosen, setChosen] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setShared(null);
    setChosen([]);
    if (target)
      void sharedPeople(target)
        .then(setShared)
        .catch(() => setShared([]));
  }, [target]);
  const t = target ? who(target) : null;
  const tName = first(t?.name ?? "they");
  const toggle = (id: string) => setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length < 4 ? [...c, id] : c));
  const q = question.trim();
  const ready = !!target && q.length >= 5 && chosen.length === 4;
  const send = async () => {
    if (!ready || !target) return;
    setBusy(true);
    setError(null);
    try {
      await askQuestion(target, q, chosen);
      buzz("success");
      onSent(first(t?.name ?? "them"));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Sheet title={t ? `Ask ${first(t.name)}` : "Who do you want to ask?"} onClose={onClose}>
      {!target ? (
        friends.length === 0 ? (
          <T color={C.ink2}>You need people you're in each other's 25 with.</T>
        ) : (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {friends.map((p) => (
              <Press key={p.id} onPress={() => setTarget(p.id)} accessibilityLabel={p.name} style={{ width: 96, alignItems: "center", gap: 6, paddingVertical: 10, borderRadius: 18, backgroundColor: C.fill }}>
                <Avatar src={p.avatar || undefined} initials={p.initials} color={p.color} size={48} />
                <T size={13} weight="bold" numberOfLines={1}>
                  {first(p.name)}
                </T>
              </Press>
            ))}
          </View>
        )
      ) : (
        <Animated.View entering={FadeIn} style={{ gap: 14 }}>
          <Pressable onPress={() => setTarget(null)}>
            <T size={14} weight="semibold" color={C.ink2}>
              ← Pick someone else
            </T>
          </Pressable>
          <View>
            <T weight="extrabold">Your question</T>
            <TextInput
              value={question}
              onChangeText={(v) => setQuestion(v.slice(0, 80))}
              multiline
              placeholder="Who would you call at 3 AM?"
              placeholderTextColor={C.ink2}
              keyboardAppearance="dark"
              style={{ marginTop: 6, minHeight: 64, borderRadius: 14, padding: 12, backgroundColor: C.fill, color: C.ink, fontFamily: F.medium, fontSize: 15, textAlignVertical: "top" }}
            />
            <T size={11.5} color={C.ink2} style={{ textAlign: "right" }}>
              {q.length}/80
            </T>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
              {ASK_IDEAS.map((idea) => (
                <Pressable key={idea} onPress={() => setQuestion(idea)} style={{ paddingHorizontal: 12, paddingVertical: 7, borderRadius: 99, backgroundColor: C.fill2 }}>
                  <T size={13}>{idea}</T>
                </Pressable>
              ))}
            </ScrollView>
          </View>
          <View>
            <T weight="extrabold">
              Pick 4 options <T color={C.ink2}>({chosen.length}/4)</T>
            </T>
            <T size={12} color={C.ink2}>
              People you and {tName} both have. You can add yourself.
            </T>
            {!shared ? (
              <T color={C.ink2} style={{ marginTop: 8 }}>
                Loading…
              </T>
            ) : shared.length < 4 ? (
              <T color={C.ink2} style={{ marginTop: 8 }}>
                You and {tName} need at least 4 people in common (you count). Try someone else.
              </T>
            ) : (
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
                {shared.map((id) => {
                  const p = who(id);
                  const on = chosen.includes(id);
                  return (
                    <Pressable
                      key={id}
                      onPress={() => toggle(id)}
                      accessibilityState={{ selected: on }}
                      accessibilityLabel={p.name}
                      style={{ width: 74, alignItems: "center", gap: 4, paddingVertical: 8, borderRadius: 16, backgroundColor: on ? C.lime : C.fill, opacity: !on && chosen.length === 4 ? 0.45 : 1 }}
                    >
                      <Avatar src={p.avatar} initials={p.initials} color={p.color} size={40} />
                      <T size={12} weight="bold" numberOfLines={1} color={on ? C.onAccent : C.ink}>
                        {first(p.name)}
                      </T>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>
          {!!error && (
            <T size={14} weight="semibold" color={C.pink}>
              {error}
            </T>
          )}
          <Button title={busy ? "Sending…" : `Ask anonymously · ${ASK_COST} gems`} disabled={!ready} busy={busy} onPress={() => void send()} />
          <T size={12} color={C.ink2} center>
            You have {w ? w.balance : "…"} gems. If they skip it or don't answer this week, you get the {ASK_COST} back.
          </T>
        </Animated.View>
      )}
    </Sheet>
  );
}
