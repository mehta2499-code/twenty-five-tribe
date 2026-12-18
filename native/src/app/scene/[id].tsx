/** One scene with its replies (or comments), and a box to add yours. Also edits your own. */
import { router, useLocalSearchParams } from "expo-router";
import { ArrowUp, ChevronLeft } from "lucide-react-native";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, TextInput, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { social, timeAgo, useSocial } from "@/lib/social";
import { personOf } from "~/lib/people";
import { Avatar, Button, buzz, T } from "~/ui/kit";
import { Scene } from "~/ui/scene/Scene";
import { C, F } from "~/ui/theme";
import { CommentPhoto, CommentPhotoButton, isPhotoRef } from "~/ui/CommentPhoto";

export default function SceneThread() {
  const { id, edit } = useLocalSearchParams<{ id: string; edit?: string }>();
  const inset = useSafeAreaInsets();
  const s = useSocial();
  const post = s.posts.find((p) => p.id === id);
  const [text, setText] = useState("");
  const [editing, setEditing] = useState(edit === "1");
  const [draft, setDraft] = useState(post?.caption ?? "");

  if (!post)
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 14 }}>
        <T color={C.ink2}>This scene is gone.</T>
        <Button title="Back" kind="secondary" onPress={() => router.back()} />
      </View>
    );

  const send = () => {
    if (!text.trim()) return;
    buzz("light");
    social.comment("post", post.id, text);
    setText("");
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.page }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={{ paddingTop: inset.top + 6, paddingHorizontal: 8, paddingBottom: 8, flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderBottomColor: C.glassLine }}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="Back" style={{ flexDirection: "row", alignItems: "center", padding: 4 }}>
          <ChevronLeft color={C.ink} size={28} />
          <T weight="semibold">Scenes</T>
        </Pressable>
      </View>

      {editing ? (
        <View style={{ padding: 20, gap: 14 }}>
          <T size={18} weight="bold">
            {post.text ? "Edit scene" : "Edit caption"}
          </T>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            multiline
            autoFocus
            maxLength={500}
            keyboardAppearance="dark"
            selectionColor={C.lime}
            style={{ minHeight: 120, borderRadius: 16, padding: 16, backgroundColor: C.fill, color: C.ink, fontFamily: F.medium, fontSize: 16, textAlignVertical: "top" }}
          />
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Button title="Cancel" kind="secondary" style={{ flex: 1 }} onPress={() => setEditing(false)} />
            <Button
              title="Save"
              style={{ flex: 1 }}
              disabled={post.text && !post.voice ? !draft.trim() : false}
              onPress={() => {
                social.editPost(post.id, draft);
                buzz("success");
                setEditing(false);
              }}
            />
          </View>
        </View>
      ) : (
        <FlatList
          data={post.comments}
          keyExtractor={(c) => c.id}
          keyboardDismissMode="interactive"
          ListHeaderComponent={<Scene post={post} onOpen={() => undefined} onEdit={() => (setDraft(post.caption), setEditing(true))} />}
          ListEmptyComponent={
            <T center color={C.ink2} style={{ marginTop: 28 }}>
              {post.text ? "No replies yet. Say something." : "No comments yet. Be the first."}
            </T>
          }
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item: c }) => {
            const by = personOf(c.by);
            return (
              <Animated.View
                entering={Date.now() - c.at < 4000 ? FadeInDown.springify().damping(16) : undefined}
                style={{ flexDirection: "row", gap: 10, paddingHorizontal: 16, paddingVertical: 10, marginLeft: 24 }}
              >
                <Avatar src={by.avatar} initials={by.initials} color={by.color} size={32} />
                <View style={{ flex: 1 }}>
                  <T size={13.5} weight="bold">
                    {by.name}{" "}
                    <T size={12.5} color="rgba(245,241,250,0.5)" weight="regular">
                      · {timeAgo(c.at)}
                    </T>
                  </T>
                  {isPhotoRef(c.text) ? (
                    <CommentPhoto value={c.text} />
                  ) : (
                    <T size={15} style={{ marginTop: 2, lineHeight: 21 }}>
                      {c.text}
                    </T>
                  )}
                </View>
              </Animated.View>
            );
          }}
        />
      )}

      {!editing && (
        <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8, paddingHorizontal: 12, paddingTop: 8, paddingBottom: Math.max(inset.bottom, 10), borderTopWidth: 1, borderTopColor: C.glassLine }}>
          <CommentPhotoButton
            onPicked={(b) => {
              buzz("light");
              social.comment("post", post.id, b);
            }}
          />
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder={post.text ? "Reply…" : "Add a comment…"}
            placeholderTextColor="rgba(245,241,250,0.4)"
            keyboardAppearance="dark"
            selectionColor={C.lime}
            multiline
            maxLength={500}
            style={{ flex: 1, minHeight: 44, maxHeight: 120, paddingHorizontal: 16, paddingTop: 11, paddingBottom: 11, borderRadius: 22, backgroundColor: C.fill, color: C.ink, fontFamily: F.medium, fontSize: 16 }}
          />
          <Pressable
            onPress={send}
            disabled={!text.trim()}
            accessibilityLabel="Send"
            style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.lime, opacity: text.trim() ? 1 : 0.45, alignItems: "center", justifyContent: "center" }}
          >
            <ArrowUp size={22} strokeWidth={2.6} color={C.onAccent} />
          </Pressable>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
