/**
 * Privacy pieces for the phone app (India's DPDP Rules): a date-of-birth
 * picker for sign-up (13+ only), the "agree to the privacy notice" tick, the
 * gate that asks existing people to agree (and stops under-18s), and the
 * "Your data" section: download, nominee, contact, notice.
 */
import DateTimePicker from "@react-native-community/datetimepicker";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Check, Download, FileText, Mail, UserRoundCheck } from "lucide-react-native";
import { useEffect, useState, type ReactNode } from "react";
import { Linking, Modal, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { supabase } from "@/integrations/supabase/client";
import {
  DATA_WE_USE,
  MIN_AGE,
  NOTICE_URL,
  PRIVACY_EMAIL,
  agreePrivacy,
  agreedAtSignup,
  birthdayProblem,
  exportFileName,
  exportMyData,
  getNominee,
  latestAdultBirthday,
  myPrivacyStatus,
  removeNominee,
  saveNominee,
  type Nominee,
  type PrivacyStatus,
} from "@/lib/privacy";
import { useSocial } from "@/lib/social";
import { Field } from "./form";
import { Button, Card, ErrorText, SeatMark, T, buzz } from "./kit";
import { DeleteAccount } from "./ProfileMore";
import { Sheet } from "./Sheet";
import { C } from "./theme";

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const openNotice = () => void Linking.openURL(NOTICE_URL);

/** Date of birth: a button that opens the picker (inline spinner on iPhone). Latest date allowed is 13 years ago. */
export function BirthdayField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const latest = new Date(`${latestAdultBirthday()}T12:00:00`);
  return (
    <View style={{ gap: 6 }}>
      <T size={13} weight="semibold" color={C.ink2}>
        Date of birth
      </T>
      <Button
        kind="secondary"
        title={value ? value.split("-").reverse().join(" / ") : "Pick your date of birth"}
        onPress={() => setOpen((o) => !o)}
      />
      {open && (
        <DateTimePicker
          value={value ? new Date(`${value}T12:00:00`) : new Date(2000, 0, 1)}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          maximumDate={latest}
          minimumDate={new Date(1900, 0, 1)}
          themeVariant="dark"
          onChange={(e, d) => {
            if (Platform.OS !== "ios") setOpen(false);
            if (e.type === "set" && d) onChange(iso(d));
          }}
        />
      )}
      <T size={12} color={C.ink2}>
        25 is for people {MIN_AGE} and older.
      </T>
    </View>
  );
}

/** "I'm 13 or older and I agree to the privacy notice." */
export function AgreeRow({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12 }}>
      <Pressable
        onPress={() => {
          buzz("select");
          onChange(!value);
        }}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: value }}
        hitSlop={8}
        style={{
          width: 24,
          height: 24,
          borderRadius: 7,
          borderWidth: 2,
          borderColor: value ? C.lime : C.ink2,
          backgroundColor: value ? C.lime : "transparent",
          alignItems: "center",
          justifyContent: "center",
          marginTop: 1,
        }}
      >
        {value && <Check size={16} color={C.onAccent} strokeWidth={3} />}
      </Pressable>
      <T size={14} color={C.ink2} style={{ flex: 1, lineHeight: 20 }}>
        I'm {MIN_AGE} or older and I agree to the{" "}
        <T size={14} weight="bold" color={C.ink} onPress={openNotice} style={{ textDecorationLine: "underline" }}>
          privacy notice
        </T>
        .
      </T>
    </View>
  );
}

// ---------- The gate ----------
export function PrivacyGate() {
  const s = useSocial();
  const live = s.mode === "live" && !!s.me;
  const [status, setStatus] = useState<PrivacyStatus | null>(null);
  useEffect(() => {
    if (!live) return;
    let alive = true;
    void (async () => {
      try {
        let st = await myPrivacyStatus();
        if (!st.agreed && st.adult !== false && (await agreedAtSignup().catch(() => false))) st = await myPrivacyStatus();
        if (alive) setStatus(st);
      } catch {
        // Offline or the server's behind: don't lock anyone out over it.
      }
    })();
    return () => {
      alive = false;
    };
  }, [live]);
  if (!live || !status || (status.agreed && status.adult !== false)) return null;
  return (
    <GateShell>
      {status.adult === false ? <TooYoung /> : <Agree needBirthday={!status.birthdayKnown} onDone={setStatus} />}
    </GateShell>
  );
}

function GateShell({ children }: { children: ReactNode }) {
  const inset = useSafeAreaInsets();
  return (
    <Modal visible animationType="fade" statusBarTranslucent onRequestClose={() => {}}>
      <ScrollView
        style={{ flex: 1, backgroundColor: C.page }}
        contentContainerStyle={{ padding: 24, paddingTop: inset.top + 24, paddingBottom: inset.bottom + 32, gap: 14 }}
      >
        <SeatMark size={56} />
        {children}
      </ScrollView>
    </Modal>
  );
}

function Agree({ needBirthday, onDone }: { needBirthday: boolean; onDone: (s: PrivacyStatus) => void }) {
  const [birthday, setBirthday] = useState("");
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const agree = async () => {
    setError(null);
    if (needBirthday) {
      const p = birthdayProblem(birthday);
      if (p) return setError(p);
    }
    setBusy(true);
    try {
      await agreePrivacy(needBirthday ? birthday : undefined);
      buzz("success");
      onDone(await myPrivacyStatus());
    } catch (e) {
      buzz("heavy");
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <T weight="extrabold" size={27} style={{ marginTop: 8 }}>
        Your data, in plain words
      </T>
      <T color={C.ink2} style={{ lineHeight: 21 }}>
        Here's what 25 uses and why. We don't sell it or show ads.
      </T>
      <View style={{ gap: 9 }}>
        {DATA_WE_USE.map((d) => (
          <T key={d.what} size={14} color={C.ink2} style={{ lineHeight: 20 }}>
            <T size={14} weight="bold">
              {d.what}:
            </T>{" "}
            {d.why.charAt(0).toLowerCase() + d.why.slice(1)}
          </T>
        ))}
      </View>
      <T size={14} color={C.ink2} style={{ lineHeight: 20 }}>
        You can download your data, name a nominee or delete your account anytime in Profile.{" "}
        <T size={14} weight="bold" onPress={openNotice} style={{ textDecorationLine: "underline" }}>
          Read the full privacy notice
        </T>
      </T>
      {needBirthday && <BirthdayField value={birthday} onChange={setBirthday} />}
      <AgreeRow value={ok} onChange={setOk} />
      <ErrorText>{error}</ErrorText>
      <Button title={busy ? "Saving…" : "I agree"} busy={busy} disabled={!ok || (needBirthday && !birthday)} onPress={() => void agree()} />
      <Pressable onPress={() => void supabase.auth.signOut()} style={{ alignSelf: "center", padding: 8 }}>
        <T size={14} weight="semibold" color={C.ink2}>
          Sign out
        </T>
      </Pressable>
    </>
  );
}

function TooYoung() {
  return (
    <>
      <T weight="extrabold" size={27} style={{ marginTop: 8 }}>
        25 is for {MIN_AGE}+
      </T>
      <T color={C.ink2} style={{ lineHeight: 22 }}>
        The birthday on this account says you're under {MIN_AGE}, so you can't use 25 for now. You can delete your account and
        everything in it, or sign out. If your birthday is wrong, email {PRIVACY_EMAIL} from the address on your account.
      </T>
      <DeleteAccount />
      <Pressable onPress={() => void supabase.auth.signOut()} style={{ alignSelf: "center", padding: 8 }}>
        <T size={14} weight="semibold" color={C.ink2}>
          Sign out
        </T>
      </Pressable>
    </>
  );
}

// ---------- Your data (Privacy screen) ----------
function Row({ icon, title, note, onPress }: { icon: ReactNode; title: string; note: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button">
      <Card style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        {icon}
        <View style={{ flex: 1 }}>
          <T weight="bold">{title}</T>
          <T size={12.5} color={C.ink2} style={{ marginTop: 2, lineHeight: 18 }}>
            {note}
          </T>
        </View>
      </Card>
    </Pressable>
  );
}

export function YourData({ say }: { say: (t: string) => void }) {
  const s = useSocial();
  const [busy, setBusy] = useState(false);
  const [nominee, setNominee] = useState<Nominee | null>(null);
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    if (s.mode === "live") void getNominee().then(setNominee, () => setNominee(null));
  }, [s.mode, s.me?.id]);
  if (s.mode !== "live") return null;

  const download = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const data = await exportMyData();
      const file = new File(Paths.cache, exportFileName());
      if (file.exists) file.delete();
      file.create();
      file.write(JSON.stringify(data, null, 2));
      if (await Sharing.isAvailableAsync())
        await Sharing.shareAsync(file.uri, { mimeType: "application/json", dialogTitle: "Your 25 data", UTI: "public.json" });
      else say("Saved, but this phone can't share files.");
    } catch (e) {
      say((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const icon = (I: typeof Download) => <I size={20} color={C.lime} />;
  return (
    <View style={{ gap: 12 }}>
      <Row
        icon={icon(Download)}
        title={busy ? "Getting your data…" : "Download my data"}
        note="Your profile, messages you sent, posts, votes and scores, as one file."
        onPress={() => void download()}
      />
      <Row
        icon={icon(UserRoundCheck)}
        title={nominee ? `Nominee: ${nominee.name}` : "Nominee"}
        note="Someone who can ask for your data or delete your account if you die or can't act yourself."
        onPress={() => setEditing(true)}
      />
      <Row
        icon={icon(Mail)}
        title="Questions or complaints"
        note={`${PRIVACY_EMAIL}. We reply within 90 days, usually much sooner.`}
        onPress={() => void Linking.openURL(`mailto:${PRIVACY_EMAIL}`)}
      />
      <Row icon={icon(FileText)} title="Privacy notice" note="What 25 collects, why, and your rights." onPress={openNotice} />
      {editing && (
        <NomineeSheet
          current={nominee}
          onClose={() => setEditing(false)}
          onSaved={(n, msg) => {
            setNominee(n);
            setEditing(false);
            say(msg);
          }}
        />
      )}
    </View>
  );
}

function NomineeSheet({
  current,
  onClose,
  onSaved,
}: {
  current: Nominee | null;
  onClose: () => void;
  onSaved: (n: Nominee | null, msg: string) => void;
}) {
  const [name, setName] = useState(current?.name ?? "");
  const [contact, setContact] = useState(current?.contact ?? "");
  const [relation, setRelation] = useState(current?.relation ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Sheet title="Your nominee" onClose={onClose}>
      <T color={C.ink2} style={{ lineHeight: 21 }}>
        If you die or can't act yourself, this person can email us to get a copy of your data or have your account deleted. We'll
        ask them for proof first. They don't get into your account.
      </T>
      <Field placeholder="Their name" value={name} onChangeText={setName} maxLength={80} />
      <Field placeholder="Their phone number or email" value={contact} onChangeText={setContact} maxLength={120} autoCapitalize="none" />
      <Field placeholder="How you know them (optional)" value={relation} onChangeText={setRelation} maxLength={40} />
      <ErrorText>{error}</ErrorText>
      <Button
        title={busy ? "Saving…" : "Save"}
        busy={busy}
        onPress={() =>
          void run(async () => {
            const n = { name, contact, relation: relation || null };
            await saveNominee(n);
            onSaved(n, "Nominee saved.");
          })
        }
      />
      {current && (
        <Button
          kind="quiet"
          title="Remove nominee"
          onPress={() =>
            void run(async () => {
              await removeNominee();
              onSaved(null, "Nominee removed.");
            })
          }
        />
      )}
    </Sheet>
  );
}
