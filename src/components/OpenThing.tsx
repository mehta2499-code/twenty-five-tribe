/**
 * A scene picked up from the table: its front, and your 25's notes written on
 * the back. Turn it over, write, and it stays there.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { MoreHorizontal, Pencil, Trash2, X } from "lucide-react";
import { VoicePlayer } from "@/components/ChatExtras";
import { CommentPhoto, CommentPhotoButton, isPhotoRef } from "@/components/CommentPhoto";
import { personOf } from "@/components/FeedUI";
import { GameCallCard } from "@/components/GameCallCard";
import { GifPicker, RichBubble, isRich } from "@/components/GifPicker";
import { LazyVideo } from "@/components/LazyVideo";
import { PersonLink } from "@/components/PersonLink";
import { ZoomablePhoto } from "@/components/PhotoZoom";
import { EditSheet, PollView, TagPicker, withTag } from "@/components/SceneParts";
import { Sheet, buzz, useVisibleViewport } from "@/components/SocialUI";
import { HeartSticker, likedBy, useTaps } from "@/components/TapLike";
import { AskCard, PaperSheet, Written, notesLabel } from "@/components/Things";
import { hashOf, noteSize, paperOf, penOf } from "@/lib/scenesTable";
import { sfx } from "@/lib/sfx";
import { social, timeAgo, type Post } from "@/lib/social";

export type Side = "front" | "back";
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const DAY = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});
const firstName = (n: string) => n.split(" ")[0];
const whatIs = (p: Post) =>
  p.voice ? "tape" : p.video ? "video" : p.text ? (p.poll ? "poll" : "note") : "photo";

export function OpenThing({
  post,
  start,
  onClose,
  onDeleted,
}: {
  post: Post;
  start: Side;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const [side, setSide] = useState<Side>(start);
  const [text, setText] = useState("");
  const [sheet, setSheet] = useState<null | "options" | "edit" | "delete">(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [gifOpen, setGifOpen] = useState(false);
  const [photoErr, setPhotoErr] = useState<string | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLInputElement>(null);
  const vv = useVisibleViewport();
  const by = personOf(post.by);
  const mine = post.by === "me";
  const n = post.comments.length;

  // Picked up off the table: it rises, turning over if it opens on the back.
  useEffect(() => {
    if (calm()) return;
    card.current?.animate(
      [
        {
          transform: `translateY(46px) scale(0.86) rotateY(${start === "back" ? -88 : 0}deg) rotate(-3deg)`,
          opacity: 0.4,
        },
        { transform: "none", opacity: 1 },
      ],
      { duration: 300, easing: "cubic-bezier(0.2, 0.75, 0.3, 1)" },
    );
    if (start === "back") sfx.turnPaper();
  }, [start]);

  const busy = useRef(false);
  const turnTo = useCallback(async (to: Side) => {
    const el = card.current;
    if (busy.current || !el) return;
    buzz(8);
    sfx.turnPaper();
    if (calm()) return setSide(to);
    busy.current = true;
    const dir = to === "back" ? 1 : -1;
    // Edge-on, the other side takes over: the two halves read as one turn.
    await el
      .animate([{ transform: "none" }, { transform: `scale(0.94) rotateY(${90 * dir}deg)` }], {
        duration: 150,
        easing: "ease-in",
        fill: "forwards",
      })
      .finished.catch(() => undefined);
    setSide(to);
    requestAnimationFrame(() => {
      el.getAnimations().forEach((a) => a.cancel());
      el.animate([{ transform: `scale(0.94) rotateY(${-90 * dir}deg)` }, { transform: "none" }], {
        duration: 210,
        easing: "cubic-bezier(0.2, 0.7, 0.3, 1)",
      });
      busy.current = false;
    });
  }, []);

  const overlay = sheet || menuFor || editing || gifOpen;
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && !overlay && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose, overlay]);

  // The newest note is at the bottom: keep it in view.
  useEffect(() => {
    if (side === "back") list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [side, n, vv?.height]);

  const leave = (body: string) => {
    buzz(8);
    social.comment("post", post.id, body);
    if (side === "front") void turnTo("back");
  };
  const send = () => {
    const t = text.trim();
    if (!t) return;
    leave(t);
    setText("");
  };
  const flip = () => void turnTo(side === "front" ? "back" : "front");
  const { tap, onClick } = useTaps(post.id, flip);
  const menuC = post.comments.find((c) => c.id === menuFor);
  const editC = post.comments.find((c) => c.id === editing);
  const me = penOf("me");

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${by.name}: ${whatIs(post)}`}
        data-noswipe
        className="fixed inset-x-0 z-[60] flex justify-center animate-soft-in"
        style={{
          top: vv?.top ?? 0,
          height: vv?.height ?? "100%",
          background: "rgba(8, 5, 5, 0.92)",
        }}
        onClick={onClose}
      >
        <div className="w-full max-w-md flex flex-col min-h-0">
          <div
            className="flex items-center gap-2 px-3 shrink-0"
            style={{ paddingTop: vv ? 8 : "max(0.75rem, env(safe-area-inset-top))" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              aria-label="Put it back"
              className="w-11 h-11 rounded-full flex items-center justify-center text-cream"
            >
              <X size={22} />
            </button>
            <h2 className="flex-1 min-w-0 truncate font-bold text-cream" style={{ fontSize: 16.5 }}>
              {mine ? `Your ${whatIs(post)}` : `${firstName(by.name)}'s ${whatIs(post)}`}
            </h2>
            {mine && (
              <button
                onClick={() => setSheet(post.ask ? "delete" : "options")}
                aria-label="Scene options"
                className="w-11 h-11 rounded-full flex items-center justify-center text-cream"
              >
                <MoreHorizontal size={20} />
              </button>
            )}
          </div>

          <div
            className="flex-1 min-h-0 flex flex-col items-center justify-center px-5 py-3"
            style={{ perspective: 1300 }}
          >
            <div
              ref={card}
              className="w-full min-h-0 flex flex-col"
              style={{ touchAction: "manipulation" }}
              onClick={(e) => {
                e.stopPropagation();
                onClick(e);
              }}
            >
              {side === "front" ? (
                <Front post={post} onTap={tap} />
              ) : (
                <PaperSheet
                  paper={post.text && !post.voice && !post.poll ? paperOf(post) : "cream"}
                  className="lift min-h-0 flex flex-col"
                  style={{ height: "min(62dvh, 540px)", flexShrink: 1 }}
                >
                  <div
                    className="flex items-baseline px-5 pt-4 pb-1 shrink-0"
                    style={{
                      fontFamily: penOf(post.by).font,
                      fontSize: 21 * penOf(post.by).size,
                      color: "#4c4756",
                    }}
                  >
                    <PersonLink id={post.by} username={by.username} className="min-w-0 truncate">
                      {mine ? "You" : firstName(by.name)}
                    </PersonLink>
                    <span className="shrink-0 whitespace-pre">, {DAY.format(post.at)}</span>
                    {post.edited && (
                      <span
                        className="ml-2"
                        style={{ fontFamily: "var(--font-sans)", fontSize: 12, color: "#6b6575" }}
                      >
                        edited
                      </span>
                    )}
                  </div>
                  <div ref={list} className="flex-1 min-h-0 overflow-y-auto px-5 pb-5">
                    {n === 0 ? (
                      <button
                        onClick={() => box.current?.focus()}
                        className="w-full text-left pt-6"
                        style={{
                          fontFamily: me.font,
                          fontSize: 27 * me.size,
                          lineHeight: me.line,
                          color: me.ink,
                          opacity: 0.4,
                        }}
                      >
                        Nobody has written here yet. Go first.
                      </button>
                    ) : (
                      <ul className="flex flex-col">
                        {post.comments.map((c, i) => {
                          const p = personOf(c.by);
                          const h = hashOf(c.id);
                          const right = i % 2 === 1;
                          const long = c.text.length > 160;
                          const rich = isPhotoRef(c.text) || isRich(c.text);
                          return (
                            <li
                              key={c.id}
                              className="pt-3.5"
                              style={{
                                alignSelf: right && !long ? "flex-end" : "flex-start",
                                maxWidth: long ? "100%" : "82%",
                                marginLeft: right || long ? 0 : h % 18,
                                marginRight: right && !long ? h % 14 : 0,
                                transform: long
                                  ? undefined
                                  : `rotate(${(((h >> 5) % 100) / 100 - 0.5) * 4.6}deg)`,
                              }}
                            >
                              {rich ? (
                                <span className="block lift bg-white p-1.5">
                                  {isPhotoRef(c.text) ? (
                                    <CommentPhoto value={c.text} size={170} />
                                  ) : (
                                    <RichBubble value={c.text} />
                                  )}
                                </span>
                              ) : (
                                <Written
                                  by={c.by}
                                  text={c.text}
                                  size={c.text.length > 90 ? 21 : 25}
                                />
                              )}
                              <span
                                className="flex items-center gap-1"
                                style={{ fontSize: 12, fontWeight: 600, color: "#5d5768" }}
                              >
                                <PersonLink id={c.by} username={p.username} label={p.name}>
                                  {firstName(p.name)}
                                </PersonLink>
                                <span style={{ fontWeight: 500 }}>
                                  · {timeAgo(c.at)}
                                  {c.edited ? " · edited" : ""}
                                </span>
                                {(c.by === "me" || mine) && (
                                  <button
                                    onClick={() => setMenuFor(c.id)}
                                    aria-label="Options for this note"
                                    className="w-9 h-8 -my-2 flex items-center justify-center"
                                  >
                                    <MoreHorizontal size={16} />
                                  </button>
                                )}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </PaperSheet>
              )}
            </div>
            <div
              className="shrink-0 mt-3 flex items-center gap-2"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={flip}
                className="px-5 rounded-full font-semibold text-cream"
                style={{ minHeight: 40, fontSize: 14, background: "rgba(255,255,255,0.1)" }}
              >
                {side === "front" && n ? `Turn over · ${notesLabel(n)}` : "Turn over"}
              </button>
              <HeartSticker post={post} always />
            </div>
            {!vv && post.likes.length > 0 && (
              <p className="shrink-0 mt-2 text-cool" style={{ fontSize: 12.5 }}>
                {likedBy(post)}
              </p>
            )}
          </div>

          <div
            className="shrink-0 px-3"
            style={{ paddingBottom: vv ? 8 : "max(0.9rem, env(safe-area-inset-bottom))" }}
            onClick={(e) => e.stopPropagation()}
          >
            <TagPicker
              text={text}
              onPick={(h) => {
                setText((t) => withTag(t, h));
                box.current?.focus();
              }}
            />
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
              className="flex items-center gap-1 rounded-full pl-1.5 pr-1.5"
              style={{ background: "#f6f1e4", minHeight: 52, color: "#4c4756" }}
            >
              <button
                type="button"
                onClick={() => setGifOpen(true)}
                aria-label="Send a GIF"
                className="w-9 h-10 shrink-0 flex items-center justify-center"
              >
                <span
                  className="rounded-md px-1 font-extrabold"
                  style={{ fontSize: 10.5, border: "1.5px solid currentColor", lineHeight: "15px" }}
                >
                  GIF
                </span>
              </button>
              <CommentPhotoButton
                className="w-9 h-10 shrink-0 flex items-center justify-center"
                onPicked={leave}
                onError={setPhotoErr}
                style={{ color: "#4c4756" }}
              />
              <label htmlFor="thread-input" className="sr-only">
                Write a note
              </label>
              <input
                id="thread-input"
                ref={box}
                value={text}
                onChange={(e) => setText(e.target.value.slice(0, 500))}
                placeholder="Write on the back"
                className="write-on flex-1 min-w-0 px-1"
                style={{ fontFamily: me.font, fontSize: Math.max(16, 21 * me.size), color: me.ink }}
                autoComplete="off"
                enterKeyHint="send"
              />
              <button
                type="submit"
                disabled={!text.trim()}
                className="shrink-0 rounded-full px-4 font-bold transition-opacity disabled:opacity-40"
                style={{
                  minHeight: 40,
                  fontSize: 14,
                  background: "var(--lime)",
                  color: "var(--on-accent)",
                }}
              >
                Write
              </button>
            </form>
            {photoErr && (
              <p className="mt-2 text-center" style={{ fontSize: 13, color: "var(--pink)" }}>
                {photoErr}
              </p>
            )}
          </div>
        </div>
      </div>

      {sheet === "options" && (
        <Sheet title="Your scene" onClose={() => setSheet(null)}>
          <div className="grid gap-2 pb-1">
            <button onClick={() => setSheet("edit")} className="btn-secondary w-full">
              <Pencil size={18} /> Edit {post.text ? "text" : "caption"}
            </button>
            <button onClick={() => setSheet("delete")} className="btn-danger w-full">
              <Trash2 size={18} /> Delete scene
            </button>
          </div>
        </Sheet>
      )}
      {sheet === "edit" && (
        <EditSheet
          title={post.text ? "Edit scene" : "Edit caption"}
          initial={post.caption}
          allowEmpty={!post.text || !!post.voice}
          onSave={(t) => social.editPost(post.id, t)}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === "delete" && (
        <Sheet title="Delete this scene?" onClose={() => setSheet(null)}>
          <p className="text-cool text-sm">
            It disappears for everyone, along with the notes on its back. This can't be undone.
          </p>
          <button
            onClick={() => {
              onDeleted();
              onClose();
              social.deletePost(post.id);
            }}
            className="btn-danger w-full mt-4"
          >
            <Trash2 size={18} /> Delete scene
          </button>
          <button onClick={() => setSheet(null)} className="btn-quiet w-full mt-2">
            Keep it
          </button>
        </Sheet>
      )}
      {menuC && (
        <Sheet
          title={menuC.by === "me" ? "Your note" : `${firstName(personOf(menuC.by).name)}'s note`}
          onClose={() => setMenuFor(null)}
        >
          <div className="grid gap-2 pb-1">
            {menuC.by === "me" && !isRich(menuC.text) && !isPhotoRef(menuC.text) && (
              <button
                onClick={() => {
                  setMenuFor(null);
                  setEditing(menuC.id);
                }}
                className="btn-secondary w-full"
              >
                <Pencil size={18} /> Edit note
              </button>
            )}
            <button
              onClick={() => {
                setMenuFor(null);
                social.deleteComment(post.id, menuC.id);
              }}
              className="btn-danger w-full"
            >
              <Trash2 size={18} /> Delete note
            </button>
          </div>
        </Sheet>
      )}
      {editC && (
        <EditSheet
          title="Edit note"
          initial={editC.text}
          allowEmpty={false}
          onSave={(t) => social.editComment(post.id, editC.id, t)}
          onClose={() => setEditing(null)}
        />
      )}
      {gifOpen && (
        <GifPicker
          gifsOnly
          onClose={() => setGifOpen(false)}
          onPick={(ref) => {
            setGifOpen(false);
            leave(ref);
          }}
        />
      )}
    </>
  );
}

/** The front, close up. Pinch a photo to zoom. */
function Front({ post, onTap }: { post: Post; onTap: (at: { x: number; y: number }) => void }) {
  const by = personOf(post.by);
  if (post.text)
    return (
      <PaperSheet
        paper={post.voice || post.poll || post.call || post.ask ? "cream" : paperOf(post)}
        className="lift min-h-0 overflow-y-auto px-6 py-7 cursor-pointer"
        style={{ minHeight: 210 }}
      >
        <div style={{ minHeight: 150 }}>
          {post.ask ? (
            <AskCard post={post} />
          ) : (
            <Written by={post.by} text={post.caption} size={noteSize(post.caption.length) + 6} />
          )}
          {(post.voice || post.poll || post.call) && (
            <div className="mt-4" onClick={(e) => e.stopPropagation()}>
              {post.voice && <VoicePlayer value={post.voice} mine />}
              {post.poll && <PollView postId={post.id} poll={post.poll} />}
              {post.call && (
                <GameCallCard
                  postId={post.id}
                  call={post.call}
                  mine={post.by === "me"}
                  at={post.at}
                />
              )}
            </div>
          )}
        </div>
      </PaperSheet>
    );
  return (
    <PaperSheet className="lift min-h-0 p-3 pb-4 flex flex-col cursor-pointer">
      {post.video ? (
        <div data-own-tap className="min-h-0">
          <LazyVideo
            src={post.video}
            label={`Video from ${by.name}`}
            className="w-full min-h-0"
            style={{ maxHeight: "56dvh" }}
            fitShape
          />
        </div>
      ) : (
        <ZoomablePhoto
          src={post.image}
          alt={post.caption || `Photo from ${by.name}`}
          onTap={onTap}
          className="block w-full min-h-0 object-contain"
          style={{ maxHeight: "56dvh", background: "#17131a" }}
        />
      )}
      <div style={{ minHeight: 34 }}>
        {post.caption && (
          <Written by={post.by} text={post.caption} size={28} style={{ padding: "14px 6px 2px" }} />
        )}
      </div>
    </PaperSheet>
  );
}
