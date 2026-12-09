/** Group polls: the bubble you vote on, and the sheet to make one. */
import { Check, Plus, X } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Switch, TextInput, View } from "react-native";
import Animated, { useAnimatedStyle, withSpring } from "react-native-reanimated";
import type { Poll } from "@/lib/social";
import { Button, buzz, T } from "../kit";
import { Sheet } from "../Sheet";
import { C, F } from "../theme";

export function PollBubble({ q, poll, onVote }: { q: string; poll: Poll; onVote?: (option: number) => void }) {
  const total = Math.max(1, poll.counts.reduce((a, b) => a + b, 0));
  const voted = poll.mine.length > 0;
  return (
    <View style={{ gap: 8 }}>
      <T size={11} weight="black" color={C.lime} style={{ letterSpacing: 0.8, textTransform: "uppercase" }}>
        {poll.multi ? "Poll · pick any" : "Poll"}
      </T>
      <T weight="bold" size={16}>
        {q}
      </T>
      {poll.options.map((o, i) => {
        const on = poll.mine.includes(i);
        const share = poll.counts[i] / total;
        return (
          <Pressable
            key={i}
            onPress={() => {
              buzz("select");
              onVote?.(i);
            }}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${o}, ${poll.counts[i]} votes`}
            style={{ minHeight: 42, borderRadius: 12, overflow: "hidden", backgroundColor: C.fill2, justifyContent: "center", borderWidth: 1.5, borderColor: on ? C.lime : "transparent" }}
          >
            {voted && <Bar share={share} on={on} />}
            <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 12, gap: 8 }}>
              {on && <Check size={15} color={C.lime} />}
              <T weight="semibold" style={{ flex: 1 }} numberOfLines={2}>
                {o}
              </T>
              {voted && (
                <T size={13} weight="bold" color={C.ink2}>
                  {poll.counts[i]}
                </T>
              )}
            </View>
          </Pressable>
        );
      })}
      <T size={12} color={C.ink2}>
        {poll.voters} {poll.voters === 1 ? "vote" : "votes"}
        {voted ? " · tap again to change" : ""}
      </T>
    </View>
  );
}

function Bar({ share, on }: { share: number; on: boolean }) {
  const a = useAnimatedStyle(() => ({ width: withSpring(`${Math.round(share * 100)}%`, { damping: 18 }) }));
  return <Animated.View style={[{ position: "absolute", left: 0, top: 0, bottom: 0, backgroundColor: on ? "rgba(193,239,98,0.28)" : "rgba(255,255,255,0.08)" }, a]} />;
}

export function NewPollSheet({ onClose, onSend }: { onClose: () => void; onSend: (q: string, options: string[], multi: boolean) => void }) {
  const [q, setQ] = useState("");
  const [opts, setOpts] = useState(["", ""]);
  const [multi, setMulti] = useState(false);
  const ready = q.trim() && opts.filter((o) => o.trim()).length >= 2;
  const input = { minHeight: 46, borderRadius: 14, paddingHorizontal: 14, backgroundColor: C.fill, color: C.ink, fontFamily: F.medium, fontSize: 15 } as const;
  return (
    <Sheet title="New poll" onClose={onClose}>
      <TextInput value={q} onChangeText={(v) => setQ(v.slice(0, 140))} placeholder="Ask something" placeholderTextColor={C.ink2} keyboardAppearance="dark" autoFocus style={input} />
      {opts.map((o, i) => (
        <View key={i} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <TextInput
            value={o}
            onChangeText={(v) => setOpts((l) => l.map((x, j) => (j === i ? v.slice(0, 60) : x)))}
            placeholder={`Option ${i + 1}`}
            placeholderTextColor={C.ink2}
            keyboardAppearance="dark"
            style={[input, { flex: 1 }]}
          />
          {opts.length > 2 && (
            <Pressable onPress={() => setOpts((l) => l.filter((_, j) => j !== i))} accessibilityLabel={`Remove option ${i + 1}`} hitSlop={8}>
              <X size={18} color={C.ink2} />
            </Pressable>
          )}
        </View>
      ))}
      {opts.length < 4 && (
        <Pressable onPress={() => setOpts((l) => [...l, ""])} style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 6 }}>
          <Plus size={16} color={C.lime} />
          <T weight="semibold" color={C.lime}>
            Add an option
          </T>
        </Pressable>
      )}
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <T weight="semibold">Let people pick more than one</T>
        <Switch value={multi} onValueChange={setMulti} trackColor={{ true: C.lime, false: C.fill2 }} thumbColor={C.ink} />
      </View>
      <Button
        title="Send poll"
        disabled={!ready}
        onPress={() => {
          onSend(q, opts, multi);
          onClose();
        }}
      />
    </Sheet>
  );
}
