/**
 * New scene: a full page (not a pop-up) to write a text post, or share a photo
 * or video (or a voice note) with an optional caption. Tag people with @, or everyone with @all.
 * The text box and tools sit at the top, so the keyboard never covers them.
 */
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  AtSign,
  BarChart3,
  Gamepad2,
  ImagePlus,
  Mic,
  Minus,
  Plus,
  Square,
  Trash2,
  X,
} from "lucide-react";
import { VoicePlayer, fmtSecs, useWebRecorder } from "@/components/ChatExtras";
import { voiceRef } from "@/lib/voice";
import { Avatar } from "@/components/Avatar";
import { AudienceNote, clientOnly } from "@/components/SocialUI";
import { MAX_CHARS, TagPicker, withTag } from "@/components/SceneParts";
import { fileToImage, meView, social, type CallKind } from "@/lib/social";
import { CALL_GAMES } from "@/lib/gameCalls";
import { GameArt, type ArtKind } from "@/components/GameArt";
import { track } from "@/lib/track";
import { TRIVIA_PACKS, type TriviaPack } from "@/lib/data";
import { thisWeekIds } from "@/lib/triviaWeeks";
import { PackIcon } from "@/components/PackIcon";

const MAX_VIDEO_MB = 50;

export const Route = createFileRoute("/app/scenes/new")({
  component: clientOnly(NewScene),
});

/** The default words for a game call ("Trivia duel on Bollywood 90s, anyone? 🧠"). */
function callLine(call: { kind: CallKind; pack?: string }) {
  const topic = call.pack ? TRIVIA_PACKS.find((p) => p.id === call.pack)?.name : undefined;
  return topic ? `Trivia duel on ${topic}, anyone? 🧠` : CALL_GAMES[call.kind].line;
}

function NewScene() {
  const navigate = useNavigate();
  const close = () => {
    if (window.history.length > 1) window.history.back();
    else void navigate({ to: "/app/feed" });
  };
  const me = meView();
  const fileRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [video, setVideo] = useState<{ file: File; url: string } | null>(null);
  // A poll: 2-4 options, single or multiple choice (text scenes only).
  const [poll, setPoll] = useState<{ options: string[]; multi: boolean } | null>(null);
  const pollReady = !poll || poll.options.filter((o) => o.trim()).length >= 2;
  // A game call: "Who's up for Ludo?", friends tap to join. (?game=ludo opens with one.)
  const [call, setCall] = useState<{ kind: CallKind; spots: number; pack?: string } | null>(() => {
    const k = new URLSearchParams(window.location.search).get("game") as CallKind | null;
    return k && k in CALL_GAMES
      ? { kind: k, spots: CALL_GAMES[k].max, pack: k === "trivia" ? thisWeekIds()[0] : undefined }
      : null;
  });
  const [error, setError] = useState<string | null>(null);
  // A voice note (text scenes only): record, listen back, then post.
  const [voice, setVoice] = useState<{ blob: Blob; secs: number; url: string } | null>(null);
  const recorder = useWebRecorder((blob, secs) => {
    setVoice({ blob, secs, url: URL.createObjectURL(blob) });
    setError(null);
  }, setError);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }, [text]);

  const put = (handle: string) => {
    setText((t) => withTag(t, handle));
    boxRef.current?.focus();
  };
  const addAt = () => {
    setText((t) => (t && !/\s$/.test(t) ? `${t} @` : `${t}@`));
    boxRef.current?.focus();
  };

  const left = MAX_CHARS - text.length;
  const canPost =
    !recorder.on &&
    (call
      ? true
      : poll
        ? text.trim().length > 0 && pollReady
        : text.trim().length > 0 || !!image || !!video || !!voice) &&
    left >= 0;

  return (
    <div className="fixed inset-0 z-50 flex flex-col" style={{ background: "var(--page)" }}>
      <div className="mx-auto w-full max-w-md flex flex-col h-full app-column">
        {/* Top bar: Cancel and Post, like X. */}
        <header
          className="flex items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2"
          style={{ borderBottom: "1px solid var(--line)" }}
        >
          <button
            onClick={close}
            className="font-semibold text-cream py-2"
            style={{ fontSize: 15.5 }}
          >
            Cancel
          </button>
          <h1 className="sr-only">New scene</h1>
          <button
            disabled={!canPost}
            onClick={() => {
              if (call) track("game_call_posted", { game: call.kind, spots: call.spots });
              social.addPost(
                poll || call ? "" : (image ?? ""),
                call && !text.trim() ? callLine(call) : text,
                poll || call ? undefined : video?.file,
                poll && !call
                  ? {
                      options: poll.options.map((o) => o.trim()).filter(Boolean),
                      multi: poll.multi,
                    }
                  : undefined,
                call ?? undefined,
                undefined,
                voice && !poll && !call ? { source: voice.blob, secs: voice.secs } : undefined,
              );
              try {
                sessionStorage.setItem("tf.scene.posted", "1");
              } catch {
                // ignore
              }
              close();
            }}
            className="rounded-full px-5 font-bold transition-opacity disabled:opacity-40"
            style={{
              minHeight: 38,
              fontSize: 15,
              background: "var(--lime)",
              color: "var(--on-accent)",
            }}
          >
            Post
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-4" data-noswipe>
          <div className="flex gap-3 pt-4">
            <Avatar src={me.avatar} initials={me.initials} size={40} />
            <div className="flex-1 min-w-0">
              <label htmlFor="scene-text" className="sr-only">
                What's happening
              </label>
              <textarea
                id="scene-text"
                ref={boxRef}
                autoFocus
                value={text}
                onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS + 20))}
                placeholder={
                  call
                    ? callLine(call)
                    : poll
                      ? "Ask a question"
                      : image || video || voice
                        ? "Add a caption (optional)"
                        : "What's happening?"
                }
                rows={2}
                className="w-full resize-none bg-transparent outline-none text-cream pt-2"
                style={{ fontSize: 18, lineHeight: 1.4 }}
              />
              <TagPicker text={text} onPick={put} />
              {poll && (
                <div
                  className="mt-1 mb-2 rounded-2xl p-3 grid gap-2"
                  style={{ border: "1px solid var(--line)" }}
                >
                  {poll.options.map((o, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <input
                        value={o}
                        onChange={(e) =>
                          setPoll((p) =>
                            p
                              ? {
                                  ...p,
                                  options: p.options.map((x, k) =>
                                    k === i ? e.target.value.slice(0, 40) : x,
                                  ),
                                }
                              : p,
                          )
                        }
                        aria-label={`Option ${i + 1}`}
                        placeholder={`Option ${i + 1}`}
                        className="input flex-1"
                        style={{ minHeight: 42 }}
                      />
                      {poll.options.length > 2 && (
                        <button
                          type="button"
                          onClick={() =>
                            setPoll((p) =>
                              p ? { ...p, options: p.options.filter((_, k) => k !== i) } : p,
                            )
                          }
                          aria-label={`Remove option ${i + 1}`}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-cool hover:bg-[var(--fill)]"
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                  {poll.options.length < 4 && (
                    <button
                      type="button"
                      onClick={() =>
                        setPoll((p) => (p ? { ...p, options: [...p.options, ""] } : p))
                      }
                      className="flex items-center gap-1.5 font-semibold self-start px-1"
                      style={{ color: "var(--lime)", fontSize: 14 }}
                    >
                      <Plus size={16} aria-hidden="true" /> Add option
                    </button>
                  )}
                  <label
                    className="flex items-center justify-between gap-3 pt-1"
                    style={{ fontSize: 14 }}
                  >
                    <span className="text-cream font-semibold">Allow multiple answers</span>
                    <input
                      type="checkbox"
                      checked={poll.multi}
                      onChange={(e) => setPoll((p) => (p ? { ...p, multi: e.target.checked } : p))}
                      className="w-5 h-5 accent-[#C1EF62]"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setPoll(null)}
                    className="meta self-start px-1"
                    style={{ fontSize: 13 }}
                  >
                    Remove poll
                  </button>
                </div>
              )}
              {call && (
                <div
                  className="mt-1 mb-2 rounded-2xl p-3"
                  style={{ border: "1px solid var(--line)" }}
                >
                  <p className="font-bold text-cream" style={{ fontSize: 14 }}>
                    Play what?
                  </p>
                  <div className="mt-2 grid grid-cols-5 gap-1.5" role="radiogroup">
                    {(Object.keys(CALL_GAMES) as CallKind[]).map((k) => (
                      <button
                        key={k}
                        type="button"
                        role="radio"
                        aria-checked={call.kind === k}
                        onClick={() =>
                          setCall({
                            kind: k,
                            spots: CALL_GAMES[k].max,
                            pack: k === "trivia" ? thisWeekIds()[0] : undefined,
                          })
                        }
                        className="rounded-xl py-1.5 flex flex-col items-center gap-1"
                        style={{
                          background: call.kind === k ? "rgba(193,239,98,0.16)" : "var(--fill)",
                          outline: call.kind === k ? "2px solid var(--lime)" : "none",
                        }}
                      >
                        <GameArt kind={CALL_GAMES[k].art as ArtKind} size={34} />
                        <span className="text-[10.5px] font-bold text-cream leading-tight text-center">
                          {CALL_GAMES[k].name}
                        </span>
                      </button>
                    ))}
                  </div>
                  {call.kind === "trivia" && (
                    <div className="mt-3">
                      <p className="font-bold text-cream" style={{ fontSize: 14 }}>
                        Topic
                      </p>
                      <div
                        className="mt-2 grid gap-1.5"
                        role="radiogroup"
                        aria-label="Trivia topic"
                      >
                        {thisWeekIds()
                          .map((id) => TRIVIA_PACKS.find((p) => p.id === id))
                          .filter((p): p is TriviaPack => !!p)
                          .map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              role="radio"
                              aria-checked={call.pack === p.id}
                              onClick={() => setCall({ ...call, pack: p.id })}
                              className="rounded-xl px-2.5 py-2 flex items-center gap-2.5 text-left"
                              style={{
                                background:
                                  call.pack === p.id ? "rgba(193,239,98,0.16)" : "var(--fill)",
                                outline: call.pack === p.id ? "2px solid var(--lime)" : "none",
                              }}
                            >
                              <PackIcon id={p.id} size={30} />
                              <span className="flex-1 min-w-0">
                                <span className="block font-bold text-cream text-[14px] truncate">
                                  {p.name}
                                </span>
                                <span className="block meta text-[12px] truncate">{p.tagline}</span>
                              </span>
                            </button>
                          ))}
                      </div>
                    </div>
                  )}
                  {CALL_GAMES[call.kind].max > 1 && (
                    <div
                      className="mt-3 flex items-center justify-between"
                      style={{ fontSize: 14 }}
                    >
                      <span className="text-cream font-semibold">Spots for friends</span>
                      <span className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Fewer spots"
                          disabled={call.spots <= 1}
                          onClick={() => setCall({ ...call, spots: call.spots - 1 })}
                          className="w-8 h-8 rounded-full flex items-center justify-center disabled:opacity-30"
                          style={{ background: "var(--fill)" }}
                        >
                          <Minus size={15} />
                        </button>
                        <span className="w-5 text-center font-extrabold tabular-nums text-cream">
                          {call.spots}
                        </span>
                        <button
                          type="button"
                          aria-label="More spots"
                          disabled={call.spots >= CALL_GAMES[call.kind].max}
                          onClick={() => setCall({ ...call, spots: call.spots + 1 })}
                          className="w-8 h-8 rounded-full flex items-center justify-center disabled:opacity-30"
                          style={{ background: "var(--fill)" }}
                        >
                          <Plus size={15} />
                        </button>
                      </span>
                    </div>
                  )}
                  <p className="meta mt-2" style={{ fontSize: 12.5 }}>
                    Your 25 tap "I'm in". You start the game when you're ready.
                  </p>
                  <button
                    type="button"
                    onClick={() => setCall(null)}
                    className="meta self-start px-1 mt-1"
                    style={{ fontSize: 13 }}
                  >
                    Remove game
                  </button>
                </div>
              )}
              {recorder.on && (
                <div
                  className="mt-1 mb-2 rounded-2xl px-2 py-2 flex items-center gap-2"
                  style={{ border: "1px solid var(--line)" }}
                >
                  <button
                    type="button"
                    onClick={() => recorder.stop(false)}
                    aria-label="Discard voice note"
                    className="w-10 h-10 rounded-full flex items-center justify-center text-cool"
                  >
                    <Trash2 size={18} />
                  </button>
                  <span
                    className="flex-1 flex items-center gap-2 font-bold"
                    style={{ color: "var(--pink)" }}
                    aria-live="polite"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full soft-pulse-dot"
                      style={{ background: "var(--pink)" }}
                    />
                    {fmtSecs(recorder.secs)} recording…
                  </span>
                  <button
                    type="button"
                    onClick={() => recorder.stop(true)}
                    aria-label="Stop recording"
                    className="w-11 h-11 shrink-0 rounded-full flex items-center justify-center"
                    style={{ background: "var(--accent)", color: "var(--on-accent)" }}
                  >
                    <Square size={16} fill="currentColor" />
                  </button>
                </div>
              )}
              {voice && !recorder.on && (
                <div
                  className="mt-1 mb-2 rounded-2xl pl-3 pr-1.5 py-1.5 flex items-center gap-2 text-cream"
                  style={{ border: "1px solid var(--line)", background: "var(--fill)" }}
                >
                  <div className="flex-1 min-w-0">
                    <VoicePlayer value={voiceRef(voice.url, voice.secs)} mine={false} />
                  </div>
                  <button
                    type="button"
                    onClick={() => setVoice(null)}
                    aria-label="Remove voice note"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-cool hover:bg-[var(--line)]"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}
              {(image || video) && (
                <div
                  className="relative mt-1 rounded-2xl overflow-hidden"
                  style={{ border: "1px solid var(--line)" }}
                >
                  {video ? (
                    <video
                      src={video.url}
                      muted
                      autoPlay
                      loop
                      playsInline
                      className="w-full max-h-[320px] object-cover"
                    />
                  ) : (
                    <img
                      src={image!}
                      alt="Your photo"
                      className="w-full max-h-[320px] object-cover"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setImage(null);
                      setVideo(null);
                    }}
                    aria-label="Remove photo or video"
                    className="absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center"
                    style={{ background: "rgba(0,0,0,0.6)", color: "#fff" }}
                  >
                    <X size={16} />
                  </button>
                </div>
              )}
            </div>
          </div>
          {error && (
            <p className="mt-2 text-sm" style={{ color: "var(--coral-deep)" }} role="alert">
              {error}
            </p>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*,video/*"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              try {
                if (f.type.startsWith("video/")) {
                  if (f.size > MAX_VIDEO_MB * 1024 * 1024)
                    throw new Error(
                      `Videos can be up to ${MAX_VIDEO_MB} MB. Trim it a bit and try again.`,
                    );
                  setImage(null);
                  setVideo({ file: f, url: URL.createObjectURL(f) });
                } else {
                  setVideo(null);
                  setImage(await fileToImage(f));
                }
                setError(null);
              } catch (err) {
                setError((err as Error).message);
              }
            }}
          />
          {/* Toolbar */}
          <div
            className="flex items-center gap-1 mt-3 pt-3"
            style={{ borderTop: "1px solid var(--line)" }}
          >
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              aria-label="Add a photo or video"
              disabled={!!poll || !!call || !!voice || recorder.on}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[var(--fill)] disabled:opacity-40"
              style={{ color: "var(--lime)" }}
            >
              <ImagePlus size={21} />
            </button>
            <button
              type="button"
              onClick={() => {
                setImage(null);
                setVideo(null);
                setPoll(null);
                setCall(null);
                setVoice(null);
                void recorder.start();
              }}
              aria-label={voice ? "Record the voice note again" : "Record a voice note"}
              disabled={recorder.on}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[var(--fill)] disabled:opacity-40"
              style={{
                color: "var(--lime)",
                background: voice ? "rgba(193,239,98,0.14)" : undefined,
              }}
            >
              <Mic size={21} />
            </button>
            <button
              type="button"
              onClick={() => {
                setImage(null);
                setVideo(null);
                setCall(null);
                setVoice(null);
                setPoll((p) => (p ? null : { options: ["", ""], multi: false }));
              }}
              aria-label={poll ? "Remove poll" : "Add a poll"}
              aria-pressed={!!poll}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[var(--fill)]"
              style={{
                color: "var(--lime)",
                background: poll ? "rgba(193,239,98,0.14)" : undefined,
              }}
            >
              <BarChart3 size={21} />
            </button>
            <button
              type="button"
              onClick={() => {
                setImage(null);
                setVideo(null);
                setPoll(null);
                setVoice(null);
                setCall((c) => (c ? null : { kind: "ludo", spots: 3 }));
              }}
              aria-label={call ? "Remove game" : "Find people to play a game"}
              aria-pressed={!!call}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[var(--fill)]"
              style={{
                color: "var(--lime)",
                background: call ? "rgba(193,239,98,0.14)" : undefined,
              }}
            >
              <Gamepad2 size={21} />
            </button>
            <button
              type="button"
              onClick={addAt}
              aria-label="Tag someone"
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[var(--fill)]"
              style={{ color: "var(--lime)" }}
            >
              <AtSign size={21} />
            </button>
            <span
              className="ml-auto mr-2 tabular-nums meta"
              style={{
                fontSize: 12.5,
                color: left < 0 ? "var(--coral-deep)" : left <= 20 ? "var(--sun)" : undefined,
              }}
              aria-live="polite"
            >
              {left <= 40 ? left : ""}
            </span>
          </div>
          <div className="mt-3 pb-6">
            <AudienceNote>Only people at your Table will see this.</AudienceNote>
          </div>
        </div>
      </div>
    </div>
  );
}
