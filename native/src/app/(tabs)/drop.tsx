import { DropGlyph } from "~/ui/glyphs";
import { Soon } from "~/ui/Soon";
import { C } from "~/ui/theme";

export default function Screen() {
  return <Soon title="Drop" line="The Drop camera is coming to the app next." path="/app/drop" icon={<DropGlyph size={56} color={C.lime} />} />;
}
