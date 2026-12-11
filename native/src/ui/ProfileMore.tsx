/**
 * The rest of the You page: the song you're sharing, your invite link, the
 * pages under You (your 25, vibe check, cards, privacy, activity),
 * notifications, and deleting your account.
 */
import * as Notifications from "expo-notifications";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Bell, Cake, ChevronRight, Headphones, Search, Share2, ShieldCheck, Sparkles, Users } from "lucide-react-native";
import { useEffect, useState, type ReactNode } from "react";
import { ActivityIndicator, AppState, Linking, Platform, Pressable, Share, TextInput, View } from "react-native";
import { account } from "@/lib/live";
import { cleanTitle, isListening, mainArtist, searchSpotify, setNowPlaying, type Track } from "@/lib/music";
import { useSocial } from "@/lib/social";
import { shareUrl } from "@/lib/vibes";
import { registerPush } from "~/lib/push";
import { Button, buzz, Card, ErrorText, T } from "./kit";
import { Sheet } from "./Sheet";
import { C, F } from "./theme";

export function ProfileMore() {
  const s = useSocial();
  const me = s.me;
  const [pickSong, setPickSong] = useState(false);
  if (!me) return null;
  return (
    <View style={{ gap: 16 }}>
      {isListening(me) && me.np ? (
        <Card style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          {me.np.image ? <Image source={{ uri: me.np.image }} style={{ width: 52, height: 52, borderRadius: 10 }} /> : null}
          <View style={{ flex: 1 }}>
            <T size={11} weight="black" color={C.lime} style={{ letterSpacing: 0.9, textTransform: "uppercase" }}>
              Sharing now
            </T>
            <T weight="bold" numberOfLines={1}>
              {cleanTitle(me.np.title)}
            </T>
            <T size={13} color={C.ink2} numberOfLines={1}>
              {mainArtist(me.np.artist)}
            </T>
          </View>
          <Button title="Change" kind="secondary" onPress={() => setPickSong(true)} style={{ minHeight: 38, paddingHorizontal: 14 }} />
        </Card>
      ) : (
        <Row
          icon={<Headphones size={20} color={C.lime} />}
          label="Share what you're listening to"
          note="Pick a song on Spotify. Your 25 see it for 24h."
          onPress={() => setPickSong(true)}
        />
      )}
      {me.vibeDone && !!me.username && (
        <Row
          icon={<Share2 size={20} color={C.pink} />}
          label="Are you in my 25?"
          note="Send your link. Friends prove they know you to get a seat."
          onPress={() => {
            buzz("light");
            void Share.share({ message: `Are you in my 25? 👀 Prove it. ${shareUrl(me.username!)}`, url: shareUrl(me.username!) });
          }}
        />
      )}
      <Card style={{ padding: 0, overflow: "hidden" }}>
        <Item icon={<Users size={19} color={C.ink} />} label="Your 25" note="Seat people, seat back, free a seat." to="/people" />
        <Item icon={<Sparkles size={19} color={C.ink} />} label="Vibe check" note="Change your this-or-that answers and birthday." to="/vibe" />
        <Item icon={<Cake size={19} color={C.ink} />} label="Birthday cards" note="Your card this year, and every one your 25 signed before." to="/card/me" />
        <Item icon={<Bell size={19} color={C.ink} />} label="Activity" note="Who seated you, liked, commented, picked you." to="/activity" />
        <Item icon={<ShieldCheck size={19} color={C.ink} />} label="Privacy" note="Screenshots, blocked people." to="/privacy" last />
      </Card>
      <PushRow />
      <DeleteAccount />
      {pickSong && <SongPicker onClose={() => setPickSong(false)} />}
    </View>
  );
}

function Row({ icon, label, note, onPress }: { icon: ReactNode; label: string; note: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
      {({ pressed }) => (
        <Card style={{ flexDirection: "row", alignItems: "center", gap: 12, opacity: pressed ? 0.75 : 1 }}>
          {icon}
          <View style={{ flex: 1 }}>
            <T weight="semibold">{label}</T>
            <T size={13} color={C.ink2}>
              {note}
            </T>
          </View>
          <ChevronRight size={18} color={C.ink2} />
        </Card>
      )}
    </Pressable>
  );
}

function Item({ icon, label, note, to, last }: { icon: ReactNode; label: string; note: string; to: string; last?: boolean }) {
  return (
    <Pressable
      onPress={() => router.push(to as never)}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        backgroundColor: pressed ? C.fill : "transparent",
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: C.line,
      })}
    >
      {icon}
      <View style={{ flex: 1 }}>
        <T weight="semibold">{label}</T>
        <T size={12.5} color={C.ink2}>
          {note}
        </T>
      </View>
      <ChevronRight size={18} color={C.ink2} />
    </Pressable>
  );
}

/** Notifications on or off for this phone; tap to turn on (or open Settings if refused before). */
function PushRow() {
  const [state, setState] = useState<"on" | "off" | "blocked" | null>(null);
  const check = () =>
    void Notifications.getPermissionsAsync().then(
      (p) => setState(p.granted ? "on" : p.canAskAgain ? "off" : "blocked"),
      () => setState(null),
    );
  useEffect(() => {
    if (Platform.OS === "web") return;
    check();
    const sub = AppState.addEventListener("change", (a) => a === "active" && check());
    return () => sub.remove();
  }, []);
  if (Platform.OS === "web" || !state) return null;
  return (
    <Card style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
      <Bell size={20} color={state === "on" ? C.lime : C.ink2} />
      <View style={{ flex: 1 }}>
        <T weight="semibold">Notifications</T>
        <T size={13} color={C.ink2}>
          {state === "on" ? "On. Messages, seats, Drop time and games." : state === "blocked" ? "Off in Settings for 25." : "Off. Don't miss Drop time."}
        </T>
      </View>
      {state !== "on" && (
        <Button
          title={state === "blocked" ? "Settings" : "Turn on"}
          onPress={() => (state === "blocked" ? void Linking.openSettings() : void registerPush(true).then(check))}
          style={{ minHeight: 38, paddingHorizontal: 14 }}
        />
      )}
    </Card>
  );
}

function SongPicker({ onClose }: { onClose: () => void }) {
  const s = useSocial();
  const [q, setQ] = useState("");
  const [list, setList] = useState<Track[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (q.trim().length < 2) {
      setList(null);
      return;
    }
    setBusy(true);
    const t = setTimeout(() => {
      searchSpotify(q.trim())
        .then((r) => {
          setList(r);
          setError(null);
        })
        .catch((e: Error) => setError(e.message))
        .finally(() => setBusy(false));
    }, 350);
    return () => clearTimeout(t);
  }, [q]);
  const choose = async (t: Track | null) => {
    try {
      await setNowPlaying(t);
      buzz("success");
      onClose();
    } catch (e) {
      setError((e as Error).message);
    }
  };
  return (
    <Sheet title="What are you listening to?" onClose={onClose}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: C.fill, borderRadius: 14, paddingHorizontal: 12 }}>
        <Search size={18} color={C.ink2} />
        <TextInput
          value={q}
          onChangeText={setQ}
          autoFocus
          placeholder="Search Spotify"
          placeholderTextColor={C.ink2}
          keyboardAppearance="dark"
          returnKeyType="search"
          style={{ flex: 1, minHeight: 48, color: C.ink, fontFamily: F.medium, fontSize: 15 }}
        />
        {busy && <ActivityIndicator color={C.ink2} />}
      </View>
      <ErrorText>{error}</ErrorText>
      {(list ?? []).map((t) => (
        <Pressable key={t.id} onPress={() => void choose(t)} style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 12, padding: 8, borderRadius: 14, backgroundColor: pressed ? C.fill : "transparent" })}>
          {t.image ? <Image source={{ uri: t.image }} style={{ width: 48, height: 48, borderRadius: 8 }} /> : <View style={{ width: 48, height: 48, borderRadius: 8, backgroundColor: C.fill2 }} />}
          <View style={{ flex: 1 }}>
            <T weight="bold" numberOfLines={1}>
              {cleanTitle(t.name)}
            </T>
            <T size={13} color={C.ink2} numberOfLines={1}>
              {mainArtist(t.artists)}
            </T>
          </View>
        </Pressable>
      ))}
      {list && list.length === 0 && <T color={C.ink2}>No songs found.</T>}
      {isListening(s.me) && <Button title="Stop sharing" kind="quiet" onPress={() => void choose(null)} />}
    </Sheet>
  );
}

export function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <>
      <Pressable onPress={() => setOpen(true)} accessibilityRole="button" style={{ alignSelf: "center", padding: 8 }}>
        <T size={14} weight="semibold" color={C.pink}>
          Delete my account
        </T>
      </Pressable>
      {open && (
        <Sheet title="Delete your account?" onClose={() => setOpen(false)}>
          <T color={C.ink2} style={{ lineHeight: 21 }}>
            This deletes your profile, posts, chats, scores and photos. Your seats in other people's 25 go too. It can't be undone.
          </T>
          <T weight="bold">Type DELETE to confirm</T>
          <TextInput
            value={typed}
            onChangeText={setTyped}
            autoCapitalize="characters"
            autoCorrect={false}
            keyboardAppearance="dark"
            style={{ minHeight: 48, borderRadius: 14, paddingHorizontal: 14, backgroundColor: C.fill, color: C.ink, fontFamily: F.bold, fontSize: 16 }}
          />
          <ErrorText>{error}</ErrorText>
          <Button
            title={busy ? "Deleting…" : "Delete everything"}
            kind="danger"
            busy={busy}
            disabled={typed !== "DELETE"}
            onPress={async () => {
              setBusy(true);
              setError(null);
              try {
                await account.deleteAccount();
              } catch (e) {
                setError((e as Error).message);
                setBusy(false);
              }
            }}
          />
        </Sheet>
      )}
    </>
  );
}
