import { FeedGlyph } from "~/ui/glyphs";
import { Soon } from "~/ui/Soon";
import { C } from "~/ui/theme";

export default function Screen() {
  return <Soon title="Scenes" line="Scenes from your 25 are coming to the app next." path="/app/feed" icon={<FeedGlyph size={56} color={C.lime} />} />;
}
