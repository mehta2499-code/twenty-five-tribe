import { ChatsGlyph } from "~/ui/glyphs";
import { Soon } from "~/ui/Soon";
import { C } from "~/ui/theme";

export default function Screen() {
  return <Soon title="Chats" line="Chats are coming to the app next. Your messages are safe on the web." path="/app/chats" icon={<ChatsGlyph size={56} color={C.lime} />} />;
}
