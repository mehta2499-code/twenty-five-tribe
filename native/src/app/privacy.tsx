/** Privacy: screenshots on or off, your data (download, nominee, contact), and the people you've blocked. Phone version of app.privacy.tsx. */
import { useEffect, useState } from "react";
import { Switch, View } from "react-native";
import { account } from "@/lib/live";
import { useSocial } from "@/lib/social";
import { allowScreenshots, setAllowScreenshots } from "~/lib/privacy";
import { Avatar, Button, Card, T } from "~/ui/kit";
import { Page, SectionTitle, useToast } from "~/ui/page";
import { YourData } from "~/ui/consent";
import { C } from "~/ui/theme";

type Blocked = { id: string; name: string; username: string };

export default function Privacy() {
  const [allow, setAllow] = useState(allowScreenshots);
  const s = useSocial();
  const [blocked, setBlocked] = useState<Blocked[] | null>(null);
  const [toast, say] = useToast();
  useEffect(() => {
    void account.blockedPeople().then(setBlocked, () => setBlocked([]));
  }, [s.me?.id]);

  return (
    <View style={{ flex: 1 }}>
      <Page title="What's in 25 stays in 25." sub="These are private rooms. We do what we can to keep them that way.">
        <View style={{ paddingHorizontal: 20, gap: 12 }}>
          <Card style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
            <View style={{ flex: 1 }}>
              <T weight="bold">Allow screenshots</T>
              <T size={12.5} color={C.ink2} style={{ marginTop: 2, lineHeight: 18 }}>
                Off by default. When off, screenshots and screen recording are blocked on Android, and the app hides itself in the app switcher.
              </T>
            </View>
            <Switch
              value={allow}
              onValueChange={(v) => {
                setAllow(v);
                setAllowScreenshots(v);
              }}
              trackColor={{ true: C.lime, false: C.fill2 }}
              thumbColor={C.ink}
              accessibilityLabel="Allow screenshots"
            />
          </Card>
        </View>
        <SectionTitle sub="Download it, name a nominee, or ask us anything.">Your data</SectionTitle>
        <View style={{ paddingHorizontal: 20 }}>
          <YourData say={say} />
        </View>
        <SectionTitle sub="They can't find you or seat you. They aren't told.">Blocked</SectionTitle>
        <View style={{ paddingHorizontal: 20, gap: 10 }}>
          {!blocked ? (
            <T color={C.ink2}>Loading…</T>
          ) : blocked.length === 0 ? (
            <T color={C.ink2}>Nobody. Love that for you.</T>
          ) : (
            blocked.map((p) => (
              <Card key={p.id} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <Avatar initials={p.name.slice(0, 2).toUpperCase()} size={40} />
                <View style={{ flex: 1 }}>
                  <T weight="semibold">{p.name}</T>
                  <T size={13} color={C.ink2}>
                    @{p.username}
                  </T>
                </View>
                <Button
                  title="Unblock"
                  kind="secondary"
                  style={{ minHeight: 38, paddingHorizontal: 14 }}
                  onPress={() =>
                    void account.unblock(p.id).then(
                      () => {
                        setBlocked((l) => (l ?? []).filter((x) => x.id !== p.id));
                        say(`${p.name.split(" ")[0]} is unblocked.`);
                      },
                      (e: Error) => say(e.message),
                    )
                  }
                />
              </Card>
            ))
          )}
        </View>
        <T size={11.5} color={C.ink2} center style={{ marginTop: 40, paddingHorizontal: 30, lineHeight: 17 }}>
          3D art: table props made for 25 in Blender. Other emoji art from Microsoft Fluent Emoji (MIT licence).
        </T>
      </Page>
      {toast}
    </View>
  );
}
