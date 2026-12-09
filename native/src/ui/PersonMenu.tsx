/** "•••" on someone's page: remove, leave their 25, report or block. Phone version of Safety.tsx's PersonMenu. */
import { router } from "expo-router";
import { Ban, Flag, LogOut, UserMinus } from "lucide-react-native";
import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { account } from "@/lib/live";
import { useSocial, type Person } from "@/lib/social";
import { Button, T } from "./kit";
import { Sheet, SheetRow } from "./Sheet";
import { C, F } from "./theme";

const REASONS = [
  "Bullying or harassment",
  "Pretending to be someone",
  "Nudity or sexual content",
  "Hate or threats",
  "Spam or scam",
  "They're under 13",
  "Something else",
];

export function PersonMenu({ person, onClose, say }: { person: Person; onClose: () => void; say: (t: string) => void }) {
  const s = useSocial();
  const [view, setView] = useState<"menu" | "report" | "block" | "remove" | "leave">("menu");
  const [reason, setReason] = useState<string | null>(null);
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const first = person.name.split(" ")[0];
  const inMine = s.people.some((p) => p.id === person.id);
  const inTheirs = !!person.mutual || s.requests.some((r) => r.person.id === person.id);

  const run = async (fn: () => Promise<void>, done: string, leave = false) => {
    setBusy(true);
    try {
      await fn();
      say(done);
      onClose();
      if (leave) router.replace("/home");
    } catch (e) {
      say((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const title =
    view === "report"
      ? `Report ${first}`
      : view === "block"
        ? `Block ${first}?`
        : view === "remove"
          ? `Remove ${first} from your 25?`
          : view === "leave"
            ? `Leave ${first}'s 25?`
            : person.name;

  return (
    <Sheet title={title} onClose={onClose}>
      {view === "menu" && (
        <>
          {inMine && <SheetRow icon={<UserMinus size={18} color={C.ink} />} label="Remove from my 25" onPress={() => setView("remove")} />}
          {inTheirs && <SheetRow icon={<LogOut size={18} color={C.ink} />} label={`Remove me from ${first}'s 25`} onPress={() => setView("leave")} />}
          <SheetRow icon={<Flag size={18} color={C.pink} />} label={`Report ${first}`} danger onPress={() => setView("report")} />
          <SheetRow icon={<Ban size={18} color={C.pink} />} label={`Block ${first}`} danger onPress={() => setView("block")} />
        </>
      )}
      {view === "report" && (
        <>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {REASONS.map((r) => (
              <Pressable
                key={r}
                onPress={() => setReason(r)}
                accessibilityState={{ selected: reason === r }}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 9,
                  borderRadius: 99,
                  backgroundColor: reason === r ? C.lime : C.fill,
                  borderWidth: 1.5,
                  borderColor: reason === r ? C.edge : C.glassLine,
                }}
              >
                <T size={14} weight="semibold" color={reason === r ? C.onAccent : C.ink}>
                  {r}
                </T>
              </Pressable>
            ))}
          </View>
          <TextInput
            value={details}
            onChangeText={(t) => setDetails(t.slice(0, 1000))}
            placeholder="Anything else we should know? (optional)"
            placeholderTextColor={C.ink2}
            multiline
            keyboardAppearance="dark"
            style={{ minHeight: 90, borderRadius: 16, padding: 14, backgroundColor: C.fill, color: C.ink, fontFamily: F.medium, fontSize: 15, textAlignVertical: "top" }}
          />
          <Button
            title={busy ? "Sending…" : "Send report"}
            disabled={!reason}
            busy={busy}
            onPress={() => void run(() => account.report(person.id, reason!, details), "Thanks. We'll look into it.")}
          />
          <Button title={`Block ${first} too`} kind="quiet" onPress={() => setView("block")} />
        </>
      )}
      {view === "block" && (
        <>
          <Bullets
            lines={[
              `${first} leaves your 25, and you leave theirs.`,
              "Chats and games with them stop.",
              "They can't find you in search or seat you again.",
              "They aren't told. You can unblock in Profile → Privacy.",
            ]}
          />
          <Button title={`Block ${first}`} kind="danger" busy={busy} onPress={() => void run(() => account.block(person.id), `${first} is blocked.`, true)} />
          <Button title="Cancel" kind="quiet" onPress={() => setView("menu")} />
        </>
      )}
      {view === "remove" && (
        <>
          <Bullets
            lines={[`${first}'s seat at your Table opens up.`, "They aren't told. They can keep you in their 25.", "You can add them back any time (after the quiz)."]}
          />
          <Button title={`Remove ${first}`} kind="danger" busy={busy} onPress={() => void run(() => account.remove(person.id), `${first}'s seat is open again.`, true)} />
          <Button title="Cancel" kind="quiet" onPress={() => setView("menu")} />
        </>
      )}
      {view === "leave" && (
        <>
          <Bullets lines={[`You leave ${first}'s Table.`, `${first} is told you removed yourself.`, "They can't add you again unless you add them first."]} />
          <Button
            title="Remove me"
            kind="danger"
            busy={busy}
            onPress={() => void run(() => account.leaveTheir25(person.id), `You're out of ${first}'s 25.`, true)}
          />
          <Button title="Cancel" kind="quiet" onPress={() => setView("menu")} />
        </>
      )}
    </Sheet>
  );
}

function Bullets({ lines }: { lines: string[] }) {
  return (
    <View style={{ gap: 6, marginBottom: 6 }}>
      {lines.map((l) => (
        <T key={l} color={C.ink2} style={{ lineHeight: 21 }}>
          • {l}
        </T>
      ))}
    </View>
  );
}
