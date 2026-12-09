/** Where the app opens: waits for the saved session, then sends you on. */
import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { scheduleReload } from "@/lib/live";
import { useSocial } from "@/lib/social";
import { useGate } from "~/lib/gate";
import { Button, SeatMark, T } from "~/ui/kit";
import { C } from "~/ui/theme";

export default function Index() {
  const s = useSocial();
  const g = useGate();
  const live = s.mode === "live";
  if (g.hold) return <Redirect href="/welcome" />;
  if (live && s.me) return <Redirect href="/home" />;
  if (live && s.needsProfile) return <Redirect href="/setup" />;
  if (g.checked && !g.hasSession && !live) return <Redirect href="/welcome" />;
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 18, padding: 32 }}>
      <SeatMark size={96} />
      {live && s.error ? (
        <>
          <T center color={C.ink2}>
            {s.error}
          </T>
          <Button title="Try again" kind="secondary" onPress={() => scheduleReload(0)} />
        </>
      ) : (
        <ActivityIndicator color={C.lime} />
      )}
    </View>
  );
}
