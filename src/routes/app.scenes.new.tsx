/**
 * New scene: you make the thing itself (a note, a print, a tape, a poll card or
 * a game invite), write on it by hand, and put it down on the table. Tag people
 * with @, or everyone with @all.
 */
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Mic, Minus, Play, Plus, Square, X } from "lucide-react";
import { fmtSecs, useVoice, useWebRecorder } from "@/components/ChatExtras";
import { voiceRef } from "@/lib/voice";
import { AudienceNote, buzz, clientOnly, useVisibleViewport } from "@/components/SocialUI";
import { MAX_CHARS, TagPicker, withTag } from "@/components/SceneParts";
import { Die, PaperSheet, TapeShell } from "@/components/Things";
import { HandSheet } from "@/components/HandSheet";
import { LONG, PAPERS, PAPER_IDS, noteSize, penOf, type Paper } from "@/lib/scenesTable";
import { fileToImage, social, useSocial, type CallKind } from "@/lib/social";
import { CALL_GAMES } from "@/lib/gameCalls";
import { GameArt, type ArtKind } from "@/components/GameArt";
import { track } from "@/lib/track";
import { TRIVIA_PACKS, type TriviaPack } from "@/lib/data";
import { thisWeekIds } from "@/lib/triviaWeeks";
import { PackIcon } from "@/components/PackIcon";

const MAX_VIDEO_MB = 50;
type Kind = "note" | "photo" | "voice" | "poll" | "game";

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
  const s = useSocial();
  const vv = useVisibleViewport();
  const fileRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLTextAreaElement>(null);
  const thing = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("");
  const [paper, setPaper] = useState<Paper>("cream");
  const [image, setImage] = useState<string | null>(null);
  const [video, setVideo] = useState<{ file: File; url: string } | null>(null);
  // A poll: 2-4 options, single or multiple choice.
  const [poll, setPoll] = useState<{ options: string[]; multi: boolean } | null>(null);
  const pollReady = !poll || poll.options.filter((o) => o.trim()).length >= 2;
  // A game call: "Who's up for Ludo?", friends tap to join. (?game=ludo opens with one.)
  const [call, setCall] = useState<{ kind: CallKind; spots: number; pack?: string } | null>(() => {
    const k = new URLSearchParams(window.location.search).get("game") as CallKind | null;
    return k && k in CALL_GAMES
      ? { kind: k, spots: CALL_GAMES[k].max, pack: k === "trivia" ? thisWeekIds()[0] : undefined }
      : null;
  });
  const [kind, setKind] = useState<Kind>(call ? "game" : "note");
  const [error, setError] = useState<string | null>(null);
  // A voice note: record, listen back, then put it down.
  const [voice, setVoice] = useState<{ blob: Blob; secs: number; url: string } | null>(null);
  const recorder = useWebRecorder((blob, secs) => {
    setVoice({ blob, secs, url: URL.createObjectURL(blob) });
    setError(null);
  }, setError);

  // The first thing you ever leave: choose how your writing looks.
  const [hands, setHands] = useState(false);
  const firstTime = useRef(s.mode === "live" && !!s.me && !s.me.hand);
  useEffect(() => {
    if (!firstTime.current) return boxRef.current?.focus();
    try {
      if (localStorage.getItem("tf.hand.asked") === "1") return boxRef.current?.focus();
      localStorage.setItem("tf.hand.asked", "1");
    } catch {
      // ignore
    }
    setHands(true);
  }, []);

  const pen = penOf("me");
  const long = text.length > LONG;
  const size =
    kind === "note"
      ? noteSize(text.length) + (text.length <= 56 ? 5 : 2)
      : kind === "voice"
        ? 24
        : 27;
  const ink = long
    ? { fontSize: 17, lineHeight: 1.45, fontWeight: 500, color: "#25232e" }
    : {
        fontFamily: pen.font,
        fontWeight: pen.weight,
        fontSize: Math.max(16, size * pen.size),
        lineHeight: pen.line,
        color: pen.ink,
      };
  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const fit = () => {
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    };
    fit();
    // Again once the handwriting has loaded: its letters are a different size.
    let on = true;
    void document.fonts?.ready.then(() => on && fit());
    return () => {
      on = false;
    };
  }, [text, kind, pen.hand, image, video]);

  const put = (handle: string) => {
    setText((t) => withTag(t, handle));
    boxRef.current?.focus();
  };

  const left = MAX_CHARS - text.length;
  const words = text.trim().length > 0;
  const canPost =
    !recorder.on &&
    left >= 0 &&
    (kind === "game"
      ? !!call
      : kind === "poll"
        ? words && pollReady
        : kind === "photo"
          ? !!image || !!video
          : kind === "voice"
            ? !!voice
            : words);

  const sent = useRef(false);
  const post = () => {
    if (!canPost || sent.current) return;
    sent.current = true;
    if (kind === "game" && call) track("game_call_posted", { game: call.kind, spots: call.spots });
    social.addPost(
      kind === "photo" ? (image ?? "") : "",
      kind === "game" && call && !words ? callLine(call) : text,
      kind === "photo" ? video?.file : undefined,
      kind === "poll" && poll
        ? { options: poll.options.map((o) => o.trim()).filter(Boolean), multi: poll.multi }
        : undefined,
      kind === "game" ? (call ?? undefined) : undefined,
      undefined,
      kind === "voice" && voice ? { source: voice.blob, secs: voice.secs } : undefined,
      kind === "note" ? paper : undefined,
    );
    try {
      sessionStorage.setItem("tf.scene.posted", "1");
    } catch {
      // ignore
    }
    buzz(10);
    boxRef.current?.blur();
    const el = thing.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return close();
    // Off it goes; Scenes shows it landing.
    el.animate(
      [
        { transform: getComputedStyle(el).transform, opacity: 1 },
        { transform: "translateY(-70vh) rotate(9deg) scale(0.8)", opacity: 0.8 },
      ],
      { duration: 220, easing: "ease-in", fill: "forwards" },
    );
    setTimeout(close, 210);
  };
  const postRef = useRef(post);
  postRef.current = post;
  const flickable = canPost && kind !== "poll" && kind !== "game";
  const canFlick = useRef(flickable);
  canFlick.current = flickable;

  // Flick it up to put it down, like the button. Not while the page itself
  // needs scrolling, so a scroll never posts anything.
  useEffect(() => {
    const el = thing.current;
    const box = area.current;
    if (!el || !box) return;
    let from: { x: number; y: number; t: number } | null = null;
    const rest = () => {
      from = null;
      el.style.transition = "transform 0.2s ease-out";
      el.style.transform = "";
    };
    const start = (e: TouchEvent) => {
      from = null;
      if (e.touches.length !== 1 || !canFlick.current) return;
      if (box.scrollHeight > box.clientHeight + 4) return;
      if ((e.target as HTMLElement).closest("button, video")) return;
      from = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: e.timeStamp };
    };
    const move = (e: TouchEvent) => {
      if (!from) return;
      const dy = e.touches[0].clientY - from.y;
      const dx = e.touches[0].clientX - from.x;
      // Holding first is how you select words: leave that alone.
      if (e.timeStamp - from.t > 600) return rest();
      if (dy > -12 || Math.abs(dx) > Math.abs(dy)) return;
      if (e.cancelable) e.preventDefault();
      el.style.transition = "none";
      el.style.transform = `translateY(${dy}px) rotate(${dx * 0.04}deg)`;
    };
    const end = (e: TouchEvent) => {
      if (!from) return;
      const dy = e.changedTouches[0].clientY - from.y;
      const dx = e.changedTouches[0].clientX - from.x;
      const quick = e.timeStamp - from.t < 500;
      if (quick && dy < -110 && Math.abs(dx) < -dy) {
        from = null;
        postRef.current();
      } else rest();
    };
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchmove", move, { passive: false });
    el.addEventListener("touchend", end);
    el.addEventListener("touchcancel", rest);
    return () => {
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchmove", move);
      el.removeEventListener("touchend", end);
      el.removeEventListener("touchcancel", rest);
    };
  }, []);

  const pick = (k: Kind) => {
    if (recorder.on) return;
    buzz(6);
    setError(null);
    if (k === "photo") return fileRef.current?.click();
    if (k === "poll" && !poll) setPoll({ options: ["", ""], multi: false });
    if (k === "game" && !call) setCall({ kind: "ludo", spots: 3 });
    setKind(k);
    if (k !== "game" && k !== "voice") setTimeout(() => boxRef.current?.focus(), 30);
  };

  const writing = (
    <>
      <label htmlFor="scene-text" className="sr-only">
        {kind === "poll" ? "Your question" : "Write on it"}
      </label>
      <textarea
        id="scene-text"
        ref={boxRef}
        value={text}
        onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS + 20))}
        placeholder={
          kind === "game" && call
            ? callLine(call)
            : kind === "poll"
              ? "Ask a question"
              : kind === "photo"
                ? "Write on it (optional)"
                : kind === "voice"
                  ? "Label it (optional)"
                  : "What's up?"
        }
        rows={1}
        className="write-on"
        style={ink}
      />
    </>
  );

  return (
    <div
      className="fixed inset-x-0 z-50 flex flex-col wood-page"
      style={{ top: vv?.top ?? 0, height: vv?.height ?? "100%" }}
    >
      <div className="mx-auto w-full max-w-md flex flex-col h-full app-column">
        <header className="flex items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2 shrink-0">
          <button
            onClick={close}
            aria-label="Cancel"
            className="w-11 h-11 rounded-full flex items-center justify-center"
            style={{ background: "rgba(0,0,0,0.42)", color: "#fff" }}
          >
            <X size={21} />
          </button>
          <h1 className="sr-only">New scene</h1>
          <span
            className="tabular-nums font-bold"
            style={{ fontSize: 13, color: left < 0 ? "#ff9d8c" : "#f4d27a" }}
            aria-live="polite"
          >
            {left <= 40 ? left : ""}
          </span>
          <button
            disabled={!canPost}
            onClick={post}
            className="rounded-full px-5 font-bold transition-opacity disabled:opacity-40"
            style={{
              minHeight: 44,
              fontSize: 15,
              background: "var(--lime)",
              color: "var(--on-accent)",
            }}
          >
            Put it down
          </button>
        </header>

        <div ref={area} className="flex-1 min-h-0 overflow-y-auto px-6 flex flex-col" data-noswipe>
          <div className="my-auto py-4">
            <div ref={thing} className="touch-pan-y">
              {kind === "note" && (
                <PaperSheet
                  paper={paper}
                  className="lift mx-auto px-6 py-6"
                  style={{
                    maxWidth: 310,
                    minHeight: vv ? 170 : 250,
                    transform: "rotate(-1.2deg)",
                    transition: "background-color 0.2s",
                  }}
                >
                  <div className="cursor-text" onClick={() => boxRef.current?.focus()}>
                    {writing}
                  </div>
                </PaperSheet>
              )}
              {kind === "photo" && (
                <PaperSheet
                  className="lift mx-auto p-3 pb-5"
                  style={{ maxWidth: 330, transform: "rotate(1.1deg)" }}
                >
                  <div className="relative">
                    {video ? (
                      <video
                        src={video.url}
                        muted
                        autoPlay
                        loop
                        playsInline
                        className="print w-full object-cover"
                        style={{ maxHeight: vv ? 170 : "46dvh" }}
                      />
                    ) : (
                      <img
                        src={image ?? undefined}
                        alt="Your photo"
                        className="print w-full object-cover"
                        style={{ maxHeight: vv ? 170 : "46dvh" }}
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setImage(null);
                        setVideo(null);
                        setKind("note");
                      }}
                      aria-label="Remove photo or video"
                      className="absolute top-2 right-2 w-9 h-9 rounded-full flex items-center justify-center"
                      style={{ background: "rgba(0,0,0,0.6)", color: "#fff" }}
                    >
                      <X size={17} />
                    </button>
                  </div>
                  <div className="px-1 pt-3.5">{writing}</div>
                </PaperSheet>
              )}
              {kind === "voice" && (
                <div
                  className="lift mx-auto"
                  style={{ maxWidth: 330, borderRadius: 10, transform: "rotate(-1.2deg)" }}
                >
                  {voice && !recorder.on ? (
                    <MyTape key={voice.url} url={voice.url} secs={voice.secs} label={writing} />
                  ) : (
                    <TapeShell
                      spinning={recorder.on}
                      label={writing}
                      foot={
                        <span
                          className="font-bold tabular-nums"
                          style={{ fontSize: 14, color: recorder.on ? "#ff7f8d" : "#cfc8da" }}
                          aria-live="polite"
                        >
                          {recorder.on ? `● Recording ${fmtSecs(recorder.secs)}` : "Blank tape"}
                        </span>
                      }
                    />
                  )}
                </div>
              )}
              {(kind === "poll" || kind === "game") && (
                <PaperSheet
                  className="lift p-4 pt-5"
                  style={{ backgroundColor: kind === "poll" ? "#d9c8fb" : "#fff" }}
                >
                  {kind === "game" && (
                    <span className="absolute -top-3 right-4">
                      <Die />
                    </span>
                  )}
                  <div className="px-1 pb-3" style={{ paddingRight: kind === "game" ? 46 : 4 }}>
                    {writing}
                  </div>
                  {kind === "poll" && poll && (
                    <div
                      className="mt-1 mb-2 rounded-2xl p-3 grid gap-2"
                      style={{ background: "rgba(37,35,46,0.07)" }}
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
                            className="flex-1 min-w-0 rounded-xl px-3 outline-none font-bold"
                            style={{
                              minHeight: 44,
                              fontSize: 16,
                              background: "rgba(255,255,255,0.6)",
                            }}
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
                              className="w-8 h-8 rounded-full flex items-center justify-center opacity-70 "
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
                          style={{ fontSize: 14 }}
                        >
                          <Plus size={16} aria-hidden="true" /> Add option
                        </button>
                      )}
                      <label
                        className="flex items-center justify-between gap-3 pt-1"
                        style={{ fontSize: 14 }}
                      >
                        <span className="font-semibold">Allow multiple answers</span>
                        <input
                          type="checkbox"
                          checked={poll.multi}
                          onChange={(e) =>
                            setPoll((p) => (p ? { ...p, multi: e.target.checked } : p))
                          }
                          className="w-5 h-5 accent-[#25232e]"
                        />
                      </label>
                    </div>
                  )}
                  {kind === "game" && call && (
                    <div
                      className="mt-1 mb-2 rounded-2xl p-3"
                      style={{ background: "rgba(37,35,46,0.07)" }}
                    >
                      <p className="font-bold" style={{ fontSize: 14 }}>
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
                              background: call.kind === k ? "#fff" : "rgba(255,255,255,0.6)",
                              outline: call.kind === k ? "2.5px solid #25232e" : "none",
                            }}
                          >
                            <GameArt kind={CALL_GAMES[k].art as ArtKind} size={34} />
                            <span className="text-[10.5px] font-bold leading-tight text-center">
                              {CALL_GAMES[k].name}
                            </span>
                          </button>
                        ))}
                      </div>
                      {call.kind === "trivia" && (
                        <div className="mt-3">
                          <p className="font-bold" style={{ fontSize: 14 }}>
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
                                      call.pack === p.id ? "#fff" : "rgba(255,255,255,0.6)",
                                    outline: call.pack === p.id ? "2.5px solid #25232e" : "none",
                                  }}
                                >
                                  <PackIcon id={p.id} size={30} />
                                  <span className="flex-1 min-w-0">
                                    <span className="block font-bold text-[14px] truncate">
                                      {p.name}
                                    </span>
                                    <span className="block opacity-70 text-[12px] truncate">
                                      {p.tagline}
                                    </span>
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
                          <span className="font-semibold">Spots for friends</span>
                          <span className="flex items-center gap-2">
                            <button
                              type="button"
                              aria-label="Fewer spots"
                              disabled={call.spots <= 1}
                              onClick={() => setCall({ ...call, spots: call.spots - 1 })}
                              className="w-8 h-8 rounded-full flex items-center justify-center disabled:opacity-30"
                              style={{ background: "rgba(255,255,255,0.6)" }}
                            >
                              <Minus size={15} />
                            </button>
                            <span className="w-5 text-center font-extrabold tabular-nums">
                              {call.spots}
                            </span>
                            <button
                              type="button"
                              aria-label="More spots"
                              disabled={call.spots >= CALL_GAMES[call.kind].max}
                              onClick={() => setCall({ ...call, spots: call.spots + 1 })}
                              className="w-8 h-8 rounded-full flex items-center justify-center disabled:opacity-30"
                              style={{ background: "rgba(255,255,255,0.6)" }}
                            >
                              <Plus size={15} />
                            </button>
                          </span>
                        </div>
                      )}
                      <p className="opacity-70 mt-2" style={{ fontSize: 12.5 }}>
                        Your 25 tap "I'm in". You start the game when you're ready.
                      </p>
                    </div>
                  )}
                </PaperSheet>
              )}
            </div>
            <div className="mt-3">
              <TagPicker text={text} onPick={put} />
            </div>

            {kind === "voice" && (
              <div className="mt-6 flex flex-col items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (recorder.on) return recorder.stop(true);
                    setVoice(null);
                    void recorder.start();
                  }}
                  aria-label={
                    recorder.on
                      ? "Stop recording"
                      : voice
                        ? "Record the voice note again"
                        : "Record a voice note"
                  }
                  className="w-[72px] h-[72px] rounded-full flex items-center justify-center"
                  style={{
                    background: "#e8435a",
                    color: "#fff",
                    boxShadow: "0 0 0 6px rgba(255,255,255,0.13), 0 10px 24px rgba(0,0,0,0.6)",
                  }}
                >
                  {recorder.on ? <Square size={24} fill="currentColor" /> : <Mic size={28} />}
                </button>
                <span className="font-semibold text-cream" style={{ fontSize: 13.5 }}>
                  {recorder.on ? "Tap to stop" : voice ? "Record again" : "Tap to record"}
                </span>
                {recorder.on && (
                  <button
                    type="button"
                    onClick={() => recorder.stop(false)}
                    className="px-4 py-2 font-semibold"
                    style={{ fontSize: 13.5, color: "#cfc8da" }}
                  >
                    Discard
                  </button>
                )}
              </div>
            )}
            {error && (
              <p
                className="mt-3 text-sm text-center font-semibold"
                style={{ color: "#ff9d8c" }}
                role="alert"
              >
                {error}
              </p>
            )}
          </div>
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
                  setVoice(null);
                  setVideo({ file: f, url: URL.createObjectURL(f) });
                } else {
                  setVideo(null);
                  setImage(await fileToImage(f));
                  setVoice(null);
                }
                setError(null);
                setKind("photo");
              } catch (err) {
                setError((err as Error).message);
              }
            }}
          />
        </div>

        <footer
          className="shrink-0 px-3 pt-1"
          style={{ paddingBottom: vv ? 8 : "max(1rem, env(safe-area-inset-bottom))" }}
        >
          <div className="flex items-center justify-center gap-2 mb-2" style={{ minHeight: 44 }}>
            {kind === "note" &&
              PAPER_IDS.map((c) => (
                <button
                  key={c}
                  type="button"
                  // Keeps the keyboard open.
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => {
                    buzz(6);
                    setPaper(c);
                  }}
                  aria-label={`${c} paper`}
                  aria-pressed={paper === c}
                  className="w-10 h-10 flex items-center justify-center"
                >
                  <span
                    className="block w-7 h-7 rounded-full"
                    style={{
                      background: c === "cream" ? "#f8f2e4" : PAPERS[c],
                      boxShadow: "0 2px 5px rgba(0,0,0,0.6)",
                      outline: paper === c ? "2.5px solid var(--lime)" : "none",
                      outlineOffset: 3,
                    }}
                  />
                </button>
              ))}
            <button
              type="button"
              onClick={() => setHands(true)}
              aria-label="Change your handwriting"
              className="h-10 px-3.5 rounded-full ml-1"
              style={{
                background: "rgba(0,0,0,0.42)",
                color: "#fff",
                fontFamily: pen.font,
                fontSize: 19 * pen.size,
              }}
            >
              Aa
            </button>
          </div>
          <div className="flex justify-around" role="tablist" aria-label="What to leave">
            {TRAY.map(({ kind: k, label, art }) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={kind === k}
                disabled={recorder.on}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => pick(k)}
                className="w-16 flex flex-col items-center gap-1 py-1 disabled:opacity-40"
                style={{
                  fontSize: 12,
                  fontWeight: 650,
                  color: kind === k ? "var(--lime)" : "#d8d1e2",
                }}
              >
                <span className="h-11 flex items-center justify-center">{art}</span>
                {label}
              </button>
            ))}
          </div>
          {!vv && (
            <div className="mt-2">
              <AudienceNote>Only people at your Table will see this.</AudienceNote>
            </div>
          )}
        </footer>
      </div>
      {hands && (
        <HandSheet
          onClose={() => {
            setHands(false);
            setTimeout(() => boxRef.current?.focus(), 60);
          }}
        />
      )}
    </div>
  );
}

/** What you just recorded: tap the window to hear it back. */
function MyTape({ url, secs, label }: { url: string; secs: number; label: ReactNode }) {
  const v = useVoice(voiceRef(url, secs));
  const audio = v?.audio;
  useEffect(
    () => () => {
      audio?.current?.pause();
    },
    [audio],
  );
  if (!v) return null;
  return (
    <TapeShell
      spinning={v.playing}
      windowAction={{ label: v.playing ? "Pause voice note" : "Play voice note", run: v.toggle }}
      label={label}
      foot={
        <span
          className="font-bold tabular-nums flex items-center gap-1.5"
          style={{ fontSize: 14, color: "#cfc8da" }}
        >
          <Play size={13} fill="currentColor" aria-hidden="true" />
          {fmtSecs(v.playing ? Math.floor(v.t) : secs)}
        </span>
      }
    />
  );
}

const small = "0 2px 3px rgba(0,0,0,0.5), 0 6px 11px rgba(0,0,0,0.5)";
const bar = (w: string, o: number) => (
  <span
    className="block h-1.5 rounded-full"
    style={{ width: w, background: "#3b2c66", opacity: o }}
  />
);
/** The five things you can leave, as the things themselves. */
const TRAY: { kind: Kind; label: string; art: ReactNode }[] = [
  {
    kind: "note",
    label: "Note",
    art: (
      <span
        className="paper grid place-items-center"
        style={{
          width: 36,
          height: 38,
          backgroundColor: "#fff",
          boxShadow: small,
          transform: "rotate(-5deg)",
          fontFamily: "var(--font-hand)",
          fontSize: 16,
          color: "#23306e",
        }}
      >
        Aa
      </span>
    ),
  },
  {
    kind: "photo",
    label: "Photo",
    art: (
      <span
        className="paper block"
        style={{
          width: 37,
          height: 42,
          padding: "3px 3px 9px",
          backgroundColor: "#fff",
          boxShadow: small,
          transform: "rotate(4deg)",
        }}
      >
        <span
          className="block w-full h-full"
          style={{
            background:
              "radial-gradient(circle at 66% 60%, #fff6dc 0 9%, transparent 11%), linear-gradient(#4b4a78, #e07a5f 52%, #ffce86 66%, #5b4763 67%, #2b2b4d)",
          }}
        />
      </span>
    ),
  },
  {
    kind: "voice",
    label: "Voice",
    art: (
      <span
        className="block"
        style={{
          width: 50,
          height: 33,
          padding: 4,
          borderRadius: 5,
          background: "linear-gradient(#4a4552, #1b1920)",
          boxShadow: small,
          transform: "rotate(-3deg)",
        }}
      >
        <span
          className="paper flex items-center justify-center gap-2"
          style={{ height: 20, backgroundColor: "#fff", borderRadius: 2 }}
        >
          {[0, 1].map((i) => (
            <span
              key={i}
              className="block rounded-full"
              style={{ width: 11, height: 11, border: "3px solid #25232e" }}
            />
          ))}
        </span>
      </span>
    ),
  },
  {
    kind: "poll",
    label: "Poll",
    art: (
      <span
        className="paper grid content-center gap-1"
        style={{
          width: 36,
          height: 40,
          padding: 6,
          backgroundColor: "#d9c8fb",
          boxShadow: small,
          transform: "rotate(3deg)",
        }}
      >
        {bar("100%", 1)}
        {bar("70%", 0.65)}
        {bar("45%", 0.4)}
      </span>
    ),
  },
  { kind: "game", label: "Game", art: <Die size={35} /> },
];
