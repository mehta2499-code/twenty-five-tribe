import { GamesGlyph } from "~/ui/glyphs";
import { Soon } from "~/ui/Soon";
import { C } from "~/ui/theme";

export default function Screen() {
  return <Soon title="Games" line="Daily games and live rooms are on their way." path="/app/games" icon={<GamesGlyph size={56} color={C.lime} />} />;
}
