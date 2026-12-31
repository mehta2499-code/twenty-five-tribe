/** The things people leave in Scenes: notes, prints, tapes and cards. */
import { useEffect, type CSSProperties, type ReactNode } from "react";
import { Avatar } from "@/components/Avatar";
import { EmojiText } from "@/components/Glyph3D";
import { GameCallCard } from "@/components/GameCallCard";
import { LazyVideo } from "@/components/LazyVideo";
import { Kicker, ON_PASTEL, PASTEL } from "@/components/Pastel";
import { PersonLink } from "@/components/PersonLink";
import { PollView, Tagged } from "@/components/SceneParts";
import { fmtSecs, useVoice } from "@/components/ChatExtras";
import { personOf } from "@/components/FeedUI";
import { timeAgo, type Post } from "@/lib/social";
import { LONG, PAPERS, isBig, noteSize, paperOf, penOf, type Paper } from "@/lib/scenesTable";

const firstName = (n: string) => n.split(" ")[0];
export const notesLabel = (n: number) => `${n} note${n === 1 ? "" : "s"}`;

/** Words in someone's own handwriting (long ones in the reading font). */
export function Written({
  by,
  text,
  size,
  children,
  style,
}: {
  by: string;
  text: string;
  size: number;
  children?: ReactNode;
  style?: CSSProperties;
}) {
  const pen = penOf(by);
  const long = text.length > LONG;
  return (
    <p
      style={{
        whiteSpace: "pre-wrap",
        overflowWrap: "anywhere",
        ...(long
          ? { fontSize: 16, lineHeight: 1.45, fontWeight: 500, color: "#25232e" }
          : {
              fontFamily: pen.font,
              fontWeight: pen.weight,
              fontSize: size * pen.size,
              lineHeight: pen.line,
              color: pen.ink,
            }),
        ...style,
      }}
    >
      {children ?? <Tagged text={text} pen />}
    </p>
  );
}

export function PaperSheet({
  paper = "cream",
  className = "",
  style,
  children,
}: {
  paper?: Paper;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <div className={`paper ${className}`} style={{ backgroundColor: PAPERS[paper], ...style }}>
      {children}
    </div>
  );
}

/** Who left it, when, and how many notes are on the back. */
function Byline({ post, onNotes, light }: { post: Post; onNotes: () => void; light?: boolean }) {
  const by = personOf(post.by);
  const n = post.comments.length;
  return (
    <div
      className="flex items-center gap-1.5 min-w-0"
      style={{ fontSize: 12.5, fontWeight: 650, color: light ? "#cfc8da" : "#4c4756" }}
    >
      <PersonLink
        id={post.by}
        username={by.username}
        label={by.name}
        className="flex items-center gap-1.5 min-w-0"
      >
        <Avatar src={by.avatar} initials={by.initials} color={by.color} size={24} noHat />
        <span className="truncate">{firstName(by.name)}</span>
      </PersonLink>
      <span className="shrink-0" style={{ opacity: 0.75, fontWeight: 500 }}>
        {timeAgo(post.at)}
      </span>
      <button
        type="button"
        data-tap
        onClick={(e) => {
          e.stopPropagation();
          onNotes();
        }}
        aria-label={`${notesLabel(n)}. Write on the back`}
        className="ml-auto shrink-0 -my-2 py-2 pl-2 whitespace-nowrap"
      >
        {n ? notesLabel(n) : "Write"}
      </button>
    </div>
  );
}

const Reel = ({ size, on }: { size: number; on: boolean }) => (
  <span
    className={`tape-reel ${on ? "tape-on" : ""}`}
    style={{ width: size, height: size, borderWidth: size * 0.24 }}
  />
);

/** The tape itself; `label` is written on it. */
export function TapeShell({
  label,
  foot,
  spinning,
  windowAction,
}: {
  label: ReactNode;
  foot: ReactNode;
  spinning: boolean;
  /** Tapping the window (play or pause). */
  windowAction?: { label: string; run: () => void };
}) {
  const inner = (
    <>
      <Reel size={34} on={spinning} />
      <span className="tape-window">
        {windowAction && (
          <svg viewBox="0 0 24 24" width="17" height="17" fill="#f6efe2" aria-hidden="true">
            {spinning ? <path d="M6 4h4v16H6zM14 4h4v16h-4z" /> : <path d="M7 4l13 8-13 8z" />}
          </svg>
        )}
      </span>
      <Reel size={34} on={spinning} />
    </>
  );
  return (
    <div className="tape">
      <div className="paper tape-label">
        <div className="px-3 pt-1.5 min-h-[38px]">{label}</div>
        {windowAction ? (
          <button
            type="button"
            data-tap
            className="tape-deck"
            aria-label={windowAction.label}
            onClick={(e) => {
              e.stopPropagation();
              windowAction.run();
            }}
          >
            {inner}
          </button>
        ) : (
          <div className="tape-deck">{inner}</div>
        )}
      </div>
      <div className="px-1 pt-2.5">{foot}</div>
    </div>
  );
}

function Tape({ post, foot }: { post: Post; foot: ReactNode }) {
  const v = useVoice(post.voice!);
  const audio = v?.audio;
  // Leaving Scenes stops the tape.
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
      label={
        <div className="flex items-start gap-2">
          <div className="flex-1 min-w-0">
            {post.caption && <Written by={post.by} text={post.caption} size={21} />}
          </div>
          <span
            className="tabular-nums shrink-0 pt-1"
            style={{ fontSize: 12, fontWeight: 700, color: "#4c4756" }}
          >
            {fmtSecs(v.playing ? Math.floor(v.t) : v.secs)}
          </span>
        </div>
      }
      foot={foot}
    />
  );
}

/** A game die left on the corner of an invite. */
export const Die = ({ size = 38 }: { size?: number }) => (
  <span className="die" style={{ width: size, height: size }} aria-hidden="true">
    <i />
    <i />
    <i />
    <i />
  </span>
);

/** Keep prints between 4:5 and 3:2, whatever the photo's shape. */
const shape = (e: React.SyntheticEvent<HTMLImageElement>) => {
  const i = e.currentTarget;
  if (i.naturalWidth)
    i.style.aspectRatio = String(Math.min(1.5, Math.max(0.8, i.naturalWidth / i.naturalHeight)));
};

/** One scene as it lies on the table. `tight`: it shares its row. */
export function Thing({
  post,
  tight,
  onNotes,
}: {
  post: Post;
  tight: boolean;
  onNotes: () => void;
}) {
  const by = personOf(post.by);
  const foot = <Byline post={post} onNotes={onNotes} light={!!post.voice} />;
  if (post.voice) return <Tape post={post} foot={foot} />;

  if (post.poll || post.call || post.ask)
    return (
      <PaperSheet className="p-4 pb-3">
        {post.call && (
          <span className="absolute -top-3 right-3">
            <Die />
          </span>
        )}
        {post.caption && !post.ask && (
          <Written
            by={post.by}
            text={post.caption}
            size={27}
            style={post.call ? { paddingRight: 44 } : undefined}
          />
        )}
        {post.ask && <AskCard post={post} />}
        {(post.poll || post.call) && (
          <div data-tap className="mb-3" onClick={(e) => e.stopPropagation()}>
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
        {foot}
      </PaperSheet>
    );

  if (post.text)
    return (
      <PaperSheet
        paper={paperOf(post)}
        className={`flex flex-col ${tight ? "px-3.5 pt-4 pb-2.5" : "px-5 pt-5 pb-3"}`}
        style={{ minHeight: tight ? 128 : 120 }}
      >
        <Written
          by={post.by}
          text={post.caption}
          size={noteSize(post.caption.length, !tight) + (isBig(post) ? 5 : 0)}
        />
        <div className="mt-auto pt-3">{foot}</div>
      </PaperSheet>
    );

  return (
    <PaperSheet className={tight ? "p-2 pb-2.5" : "p-2.5 pb-3"}>
      {post.video ? (
        <div data-tap onClick={(e) => e.stopPropagation()}>
          <LazyVideo
            src={post.video}
            label={`Video from ${by.name}`}
            className="w-full print"
            fitShape
          />
        </div>
      ) : post.image ? (
        <img
          src={post.image}
          alt={post.caption || `Photo from ${by.name}`}
          loading="lazy"
          decoding="async"
          draggable={false}
          onLoad={shape}
          className="print block w-full object-cover"
          style={{ aspectRatio: "4 / 5" }}
        />
      ) : (
        <div className="w-full aspect-[4/5] skeleton" style={{ borderRadius: 0 }} />
      )}
      {post.caption && (
        <Written
          by={post.by}
          text={post.caption}
          size={tight ? 20 : 24}
          style={{ padding: "10px 4px 0" }}
        />
      )}
      <div className="px-1 pt-2.5">{foot}</div>
    </PaperSheet>
  );
}

/** A friend's anonymous question, answered and shared to Scenes. */
export function AskCard({ post }: { post: Post }) {
  const a = post.ask!;
  const p = personOf(a.pick);
  const name = a.pick === "me" ? "You" : p.name === "Someone" ? (a.pickName ?? "Someone") : p.name;
  const self = a.pick === post.by;
  return (
    <div
      className="mb-3 rounded-[14px] p-4"
      style={{ background: PASTEL.butter, color: ON_PASTEL }}
    >
      <Kicker>Someone asked me 🤫</Kicker>
      <p className="display mt-1" style={{ fontSize: 21, lineHeight: 1.15 }}>
        <EmojiText text={a.question} />
      </p>
      <div className="mt-3 flex items-center gap-2.5">
        <Avatar src={p.avatar} initials={p.initials} color={p.color} size={34} />
        <span className="font-extrabold text-[15px]">→ {self ? "Myself 😌" : name}</span>
      </div>
      {a.reply && (
        <p
          className="mt-2.5 rounded-[14px] px-3 py-2 text-[14px] font-semibold"
          style={{ background: "rgba(255,255,255,0.45)" }}
        >
          “<EmojiText text={a.reply} />”
        </p>
      )}
    </div>
  );
}
