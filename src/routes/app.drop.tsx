import { useDoing } from "@/lib/status";
import { Ico, TONE } from "@/components/Ico";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  Camera,
  Clock,
  Heart,
  Lock,
  MessageCircle,
  Send,
  X,
  Zap,
} from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { PersonLink } from "@/components/PersonLink";
import { Confetti, PageBand, Toast, buzz, clientOnly } from "@/components/SocialUI";
import { fileToImage, friendById, mutualFriends, meView, useSocial } from "@/lib/social";
import {
  WINDOW_MIN,
  addMonths,
  commentOnDrop,
  monthKey,
  monthName,
  dropTime,
  loadDrops,
  phaseOf,
  postDrop,
  addSecondDrop,
  isVideo,
  toggleDropLike,
  type DropPost,
  type DropTeaser,
} from "@/lib/drop";
import { personOf } from "@/components/FeedUI";
import {
  BigNum,
  Blocks,
  CameraArt,
  HourglassArt,
  Kicker,
  ON_PASTEL,
  PastelCard,
  pastelButton,
  type Pastel,
} from "@/components/Pastel";
import { CommentPhoto, CommentPhotoButton, isPhotoRef } from "@/components/CommentPhoto";
import { calendarDay as today } from "@/lib/daily";
import { onShot, refreshDropBadge, takeShot } from "@/lib/dropBadge";
import { DropCamera } from "@/components/DropCamera";

export const Route = createFileRoute("/app/drop")({
  head: () => ({ meta: [{ title: "The 25 Drop · 25" }] }),
  component: clientOnly(DropScreen),
});

const clock = (ms: number) =>
  new Date(ms).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });

function useNow(ms = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

function DropScreen() {
  useDoing({ doing: "drop", detail: "Drop" });
  useEffect(() => {
    try {
      localStorage.setItem("tf.seen.drop", "1");
    } catch {
      // ignore
    }
  }, []);
  useSocial();
  const now = useNow();
  const [at, setAt] = useState<number | null>(null);
  const [data, setData] = useState<{
    mine: DropPost | null;
    others: DropPost[];
    teasers: DropTeaser[];
  } | null>(null);
  const [image, setImage] = useState<string | null>(null);
  // A video Drop: the clip (image is then its first frame).
  const [video, setVideo] = useState<File | null>(null);
  const [caption, setCaption] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [party, setParty] = useState(0);
  // The camera: for your Drop (1) or your second one (2).
  const [cam, setCam] = useState<1 | 2 | null>(null);
  // Your second Drop of the day (two max).
  const [image2, setImage2] = useState<string | null>(null);
  const [video2, setVideo2] = useState<File | null>(null);
  const [caption2, setCaption2] = useState("");

  const reload = () => void loadDrops().then(setData);
  // A photo from the tab-bar camera: straight into your Drop.
  useEffect(() => {
    const pickUp = () => {
      const shot = takeShot();
      if (shot) {
        setImage(shot.image);
        setVideo(shot.video ?? null);
      }
    };
    pickUp();
    return onShot(pickUp);
  }, []);
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => {
    void dropTime().then(setAt);
    reload();
    // A Drop stays up until the next one: when that happens, switch over.
    const t = setInterval(
      () =>
        void dropTime().then((a) =>
          setAt((old) => {
            if (old !== null && old !== a) reload();
            return a;
          }),
        ),
      60_000,
    );
    return () => clearInterval(t);
  }, []);

  if (at === null || !data) return <p className="meta text-center pt-24">Loading…</p>;
  const phase = phaseOf(at, now);
  const left = Math.max(0, at + WINDOW_MIN * 60_000 - now);
  const mm = Math.floor(left / 60_000);
  const ss = String(Math.floor((left % 60_000) / 1000)).padStart(2, "0");
  // Still yesterday's Drop (today's hasn't happened yet)?
  const yesterday = at < Date.parse(`${today()}T00:00:00+05:30`);

  return (
    <div className="pb-8">
      <PageBand
        ring
        title="The Drop"
        sub="Once a day, at a surprise time. 10 minutes to post a real photo (and one more later, if you like). Post yours to see theirs."
        actions={
          <Link
            to="/app/recap"
            search={{ m: undefined }}
            aria-label="Your monthly recap"
            className="btn-secondary btn-icon"
          >
            <CalendarDays size={19} aria-hidden="true" />
          </Link>
        }
      />

      {Number(today().slice(8, 10)) <= 7 && (
        <Link
          to="/app/recap"
          search={{ m: addMonths(monthKey(today()), -1) }}
          className="mx-5 mb-4 rounded-[18px] px-4 py-3 flex items-center gap-3"
          style={{
            background: "var(--lime)",
            color: "var(--on-accent)",
            border: "var(--bd)",
            boxShadow: "var(--pop-sm)",
          }}
        >
          <CalendarDays size={22} aria-hidden="true" />
          <span className="flex-1 font-extrabold text-[15px]">
            Your {monthName(addMonths(monthKey(today()), -1))} recap is ready
          </span>
          <span aria-hidden="true">→</span>
        </Link>
      )}

      <DropHero
        phase={phase}
        clockLeft={`${mm}:${ss}`}
        at={at}
        yesterday={yesterday}
        posted={!!data.mine}
        streak={data.mine?.streak ?? 0}
        // Your friends only (you're "You're in"): never more than your 25.
        dropped={data.mine ? data.others.length : data.teasers.length}
        total={mutualFriends().length}
        second={!data.mine ? "none" : data.mine.image2 ? "done" : image2 ? "none" : "open"}
        onCamera={() => setCam(data.mine ? 2 : 1)}
      />

      {/* Your 25's Drops, blurred until you post, so you see who's in. */}
      {!data.mine && data.teasers.length > 0 && (
        <section className="px-5 mb-5">
          <div className="flex items-baseline justify-between mb-2.5 mt-6 px-1">
            <h2 className="display" style={{ fontSize: 19 }}>
              Already in
            </h2>
            <span className="meta font-bold" style={{ fontSize: 13 }}>
              <Lock size={13} className="inline -mt-0.5" aria-hidden="true" /> Post to see them
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {data.teasers.map((t) => (
              <TeaserCard
                key={t.id}
                t={t}
                onTap={() => setToast("Post your Drop to see theirs 🔒")}
              />
            ))}
            <StillHiding n={mutualFriends().length - data.teasers.length} />
          </div>
        </section>
      )}

      {data.mine && (
        <section className="px-5 mb-4">
          {image2 && (
            <div className="mt-3 card p-3">
              <div
                className="relative rounded-2xl overflow-hidden"
                style={{ aspectRatio: "3 / 4" }}
              >
                <ShotPreview image={image2} video={video2} label="Your second drop" />
                <button
                  onClick={() => {
                    setImage2(null);
                    setVideo2(null);
                  }}
                  className="absolute top-3 left-3 btn-quiet min-h-[36px] px-3 text-sm"
                  style={{ background: "rgba(0,0,0,0.55)", color: "#fff" }}
                >
                  Cancel
                </button>
              </div>
              <input
                value={caption2}
                onChange={(e) => setCaption2(e.target.value.slice(0, 120))}
                placeholder="Caption (optional)"
                className="input mt-3 w-full"
              />
              <button
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await addSecondDrop(image2, caption2, video2 ?? undefined);
                    setImage2(null);
                    setVideo2(null);
                    setCaption2("");
                    buzz(30);
                    reload();
                  } catch (e) {
                    setToast((e as Error).message);
                  } finally {
                    setBusy(false);
                  }
                }}
                className="btn-primary w-full mt-3"
                style={{ minHeight: 50 }}
              >
                {busy ? "Dropping…" : "Drop it"}
              </button>
            </div>
          )}
        </section>
      )}

      {data.mine && (
        <section className="px-5">
          <div className="flex items-baseline justify-between mb-2.5 mt-6 px-1">
            <h2 className="display" style={{ fontSize: 19 }}>
              {yesterday ? "Yesterday's Drops" : "Today's Drops"}
            </h2>
            {yesterday && (
              <span className="meta font-bold" style={{ fontSize: 12.5 }}>
                Up until today's lands
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <DropCard post={data.mine} onOpen={() => setOpen(data.mine!.id)} />
            {data.others.map((p) => (
              <DropCard key={p.id} post={p} onOpen={() => setOpen(p.id)} />
            ))}
          </div>
        </section>
      )}

      {open && data && (
        <DropViewer
          posts={[...(data.mine ? [data.mine] : []), ...data.others]}
          start={open}
          onClose={() => setOpen(null)}
          onChanged={reload}
        />
      )}
      {/* The camera: bottom right, where Scenes has its +. For your Drop, or your
          second one. */}
      {((!data.mine && phase !== "before") || (data.mine && !data.mine.image2 && !image2)) &&
        !image && (
          <button
            onClick={() => {
              buzz(15);
              setCam(data.mine ? 2 : 1);
            }}
            aria-label={data.mine ? "Take a second Drop" : "Take your Drop"}
            className={`fixed z-30 w-16 h-16 rounded-full flex items-center justify-center ${
              !data.mine ? "pulse-lime" : "lg"
            }`}
            style={{
              bottom: "calc(max(0.75rem, calc(env(safe-area-inset-bottom) - 0.5rem)) + 80px)",
              right: "max(16px, calc(50vw - 224px + 16px))",
              background: !data.mine ? "var(--lime)" : undefined,
              color: !data.mine ? "var(--on-accent)" : "#fff",
              boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
            }}
          >
            <Camera size={28} strokeWidth={2.4} aria-hidden="true" />
          </button>
        )}
      {/* Your Drop, just taken: check it and drop it (or retake), right here on top. */}
      {image && !data.mine && (
        <div
          className="fixed inset-0 z-[85] flex flex-col animate-soft-in"
          style={{ background: "var(--page)" }}
          role="dialog"
          aria-modal="true"
          aria-label="Your Drop"
        >
          <div className="mx-auto w-full max-w-md flex flex-col h-full overflow-y-auto px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <div className="flex items-center justify-between mb-3">
              <button
                onClick={() => {
                  setImage(null);
                  setVideo(null);
                }}
                className="font-semibold text-cream py-2"
              >
                Cancel
              </button>
              <p className="font-extrabold text-cream">
                {phase === "now" ? `Your Drop · ${mm}:${ss} left` : "Your Drop"}
              </p>
              <span className="w-12" />
            </div>
            <div
              className="relative rounded-3xl overflow-hidden shrink-0"
              style={{
                aspectRatio: "3 / 4",
                border: "var(--bd)",
                maxHeight: "58dvh",
                margin: "0 auto",
                width: "100%",
                maxWidth: "calc(58dvh * 0.75)",
              }}
            >
              <ShotPreview image={image} video={video} label="Your drop" />
              <button
                onClick={() => {
                  setImage(null);
                  setVideo(null);
                  setCam(1);
                }}
                className="absolute top-3 left-3 btn-quiet min-h-[36px] px-3 text-sm"
                style={{ background: "rgba(0,0,0,0.55)", color: "#fff" }}
              >
                Retake
              </button>
            </div>
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value.slice(0, 120))}
              placeholder="What's happening? (optional)"
              className="input mt-3 w-full"
            />
            <button
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await postDrop(image, caption, at, video ?? undefined);
                  setImage(null);
                  setVideo(null);
                  setCaption("");
                  window.scrollTo({ top: 0 });
                  setParty((n) => n + 1);
                  buzz(40);
                  reload();
                  void refreshDropBadge();
                } catch (e) {
                  setToast((e as Error).message);
                } finally {
                  setBusy(false);
                }
              }}
              className="btn-primary w-full mt-3"
              style={{ minHeight: 54, fontSize: 17 }}
            >
              {busy ? (
                "Dropping…"
              ) : (
                <>
                  <Camera size={18} aria-hidden="true" /> Drop it
                </>
              )}
            </button>
          </div>
        </div>
      )}
      {cam && (
        <DropCamera
          onClose={() => setCam(null)}
          onShot={(shot) => {
            if (cam === 2) {
              setImage2(shot.image);
              setVideo2(shot.video ?? null);
            } else {
              setImage(shot.image);
              setVideo(shot.video ?? null);
            }
            setCam(null);
          }}
        />
      )}
      {toast && <Toast text={toast} onDone={() => setToast(null)} />}
      <Confetti fire={party} />
    </div>
  );
}

/** A friend's Drop before you've posted: blurred, locked, just who and when. */
/**
 * The Drop at a glance: one soft card with the one thing that matters now
 * (the countdown, when it was, or that you're in), who's dropped as blocks,
 * and the button to take yours.
 */
function DropHero({
  phase,
  clockLeft,
  at,
  yesterday,
  posted,
  streak,
  dropped,
  total,
  second,
  onCamera,
}: {
  phase: "before" | "now" | "after";
  clockLeft: string;
  at: number;
  yesterday: boolean;
  posted: boolean;
  streak: number;
  dropped: number;
  total: number;
  second: "open" | "done" | "none";
  onCamera: () => void;
}) {
  const tone: Pastel = posted
    ? "mint"
    : phase === "now"
      ? "peach"
      : phase === "after"
        ? "butter"
        : "lilac";
  const counts = total > 0 && (posted || phase !== "before");
  return (
    <section className="px-5">
      <PastelCard tone={tone}>
        {!posted && phase !== "before" && (
          <CameraArt
            size={150}
            style={{ position: "absolute", right: -18, top: 16, transform: "rotate(-12deg)" }}
          />
        )}
        {!posted && phase === "before" && (
          <HourglassArt
            size={104}
            style={{ position: "absolute", right: 6, top: 12, transform: "rotate(8deg)" }}
          />
        )}
        <div className="relative" style={{ maxWidth: posted ? undefined : "62%" }}>
          {posted ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <Kicker>You're in</Kicker>
                {streak > 0 && (
                  <span
                    className="rounded-full px-2.5 py-1 font-extrabold"
                    style={{ background: ON_PASTEL, color: "#fff", fontSize: 12.5 }}
                    aria-label={`Your Drop streak: day ${streak}`}
                  >
                    🔥 Day {streak}
                  </span>
                )}
              </div>
              <BigNum size={46} tail={`of ${total}`} style={{ marginTop: 10 }}>
                {dropped}
              </BigNum>
              <p className="font-bold mt-1.5" style={{ fontSize: 13.5, opacity: 0.72 }}>
                of your friends dropped{yesterday ? " (yesterday's Drop)" : ""}
              </p>
            </>
          ) : phase === "now" ? (
            <>
              <Kicker>Live now · closes in</Kicker>
              <BigNum size={48} style={{ marginTop: 10 }}>
                {clockLeft}
              </BigNum>
              <p className="font-bold mt-1.5" style={{ fontSize: 13.5, opacity: 0.72 }}>
                left to post on time
              </p>
            </>
          ) : phase === "after" ? (
            <>
              <Kicker>{yesterday ? "Yesterday's Drop was at" : "Today's Drop was at"}</Kicker>
              <BigNum size={44} tail={clockParts(at)[1]} style={{ marginTop: 10 }}>
                {clockParts(at)[0]}
              </BigNum>
              <p className="font-bold mt-1.5" style={{ fontSize: 13.5, opacity: 0.72 }}>
                You can still post. Everyone will see it's late ⏰
              </p>
            </>
          ) : (
            <>
              <Kicker>Next Drop</Kicker>
              <BigNum size={44} style={{ marginTop: 10 }}>
                Soon
              </BigNum>
              <p className="font-bold mt-1.5" style={{ fontSize: 13.5, opacity: 0.72 }}>
                A surprise time between 10 AM and 10 PM. Keep 25 close.
              </p>
            </>
          )}
        </div>
        {counts && (
          <div className="relative mt-4">
            {!posted && (
              <div className="flex justify-between font-extrabold mb-1.5" style={{ fontSize: 13 }}>
                <span>
                  {dropped} of {total} dropped
                </span>
                <span style={{ opacity: 0.6 }}>
                  {dropped ? `${Math.max(0, total - dropped)} to go` : "be the first"}
                </span>
              </div>
            )}
            <Blocks
              on={dropped}
              total={total}
              height={18}
              label={`${dropped} of ${total} dropped`}
            />
          </div>
        )}
        {!posted && phase !== "before" && (
          <button onClick={onCamera} className="relative mt-4 w-full" style={pastelButton}>
            <Camera size={18} aria-hidden="true" /> Take your Drop
          </button>
        )}
        {posted && second === "open" && (
          <button onClick={onCamera} className="relative mt-4 w-full" style={pastelButton}>
            <Camera size={18} aria-hidden="true" /> Add a second Drop · 1 left today
          </button>
        )}
        {posted && second === "done" && (
          <p className="relative mt-3 font-bold" style={{ fontSize: 13, opacity: 0.7 }}>
            Both of today's Drops are in. See you tomorrow.
          </p>
        )}
      </PastelCard>
    </section>
  );
}

/** The last tile of the blurred grid: how many haven't dropped yet. */
function StillHiding({ n }: { n: number }) {
  if (n <= 0) return null;
  return (
    <div
      className="rounded-3xl flex flex-col items-center justify-center gap-1 text-center px-3"
      style={{
        aspectRatio: "3 / 4",
        border: "2px dashed var(--line)",
        background: "var(--surface)",
      }}
    >
      <span style={{ fontSize: 28 }} aria-hidden="true">
        🫣
      </span>
      <span className="font-extrabold text-cream" style={{ fontSize: 14 }}>
        {n} still hiding
      </span>
      <span className="meta" style={{ fontSize: 12 }}>
        They'll show up here
      </span>
    </div>
  );
}

/** The Drop's time (India time) as ["4:12", "PM"]. */
const clockParts = (ms: number) => {
  const [t, ap = ""] = clock(ms).split(/\s+/);
  return [t, ap.toUpperCase()] as const;
};

function TeaserCard({ t, onTap }: { t: DropTeaser; onTap: () => void }) {
  const f = friendById(t.id);
  return (
    <figure className="card overflow-hidden p-0 cursor-pointer" onClick={onTap}>
      <div className="relative overflow-hidden" style={{ aspectRatio: "3 / 4" }}>
        {t.blur ? (
          <img
            src={t.blur}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover"
            style={{ filter: "blur(14px) saturate(1.2)", transform: "scale(1.25)" }}
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(160deg, #4B3A6B, #1E1A2E)" }}
          />
        )}
        <span
          className="absolute inset-0 flex flex-col items-center justify-center gap-1.5"
          style={{ background: "rgba(10,8,18,0.25)" }}
        >
          <span
            className="w-11 h-11 rounded-full flex items-center justify-center"
            style={{ background: "rgba(10,8,18,0.55)", color: "#fff" }}
          >
            <Lock size={20} aria-hidden="true" />
          </span>
          <span className="text-[12px] font-extrabold" style={{ color: "#fff" }}>
            Post yours to see
          </span>
        </span>
        <span
          className={`sticker ${t.late ? "pink" : ""} absolute top-2 left-2 !text-[11px]`}
          style={{ transform: "rotate(-4deg)" }}
        >
          {t.late ? (
            <>
              <Ico i={Clock} size={11} /> {t.late}m late
            </>
          ) : (
            <>
              <Ico i={Zap} size={11} /> on time
            </>
          )}
        </span>
        {(t.streak ?? 0) > 0 && (
          <span
            className="absolute top-2 right-2 rounded-full px-2 py-0.5 font-extrabold text-[11px]"
            style={{ background: "rgba(0,0,0,0.62)", color: "#fff" }}
          >
            🔥 Day {t.streak}
          </span>
        )}
        {t.two && (
          <span
            className="absolute bottom-2 right-2 rounded-full w-6 h-6 flex items-center justify-center font-black text-[12px]"
            style={{ background: "var(--lime)", color: "var(--on-accent)", border: "var(--bd)" }}
            aria-label="Two photos"
          >
            2
          </span>
        )}
      </div>
      <figcaption className="p-2.5 flex items-center gap-2">
        <Avatar
          src={f?.avatar || undefined}
          initials={f?.initials ?? "?"}
          color={f?.color}
          size={26}
        />
        <span className="text-[13px] font-bold text-cream truncate">
          {f?.name.split(" ")[0] ?? "Someone"}
        </span>
      </figcaption>
    </figure>
  );
}

function DropCard({ post, onOpen }: { post: DropPost; onOpen: () => void }) {
  const me = post.id === "me";
  const f = me ? null : friendById(post.id);
  const who = me ? meView() : f;
  return (
    <figure className="card overflow-hidden p-0 cursor-pointer" onClick={onOpen}>
      <div className="relative" style={{ aspectRatio: "3 / 4" }}>
        {post.image ? (
          <DropMedia src={post.image} fit="cover" />
        ) : (
          <div className="absolute inset-0" style={{ background: "var(--fill)" }} />
        )}
        <span
          className={`sticker ${post.late ? "pink" : ""} absolute top-2 left-2 !text-[11px]`}
          style={{ transform: "rotate(-4deg)" }}
        >
          {post.late ? (
            <>
              <Ico i={Clock} size={11} /> {post.late}m late
            </>
          ) : (
            <>
              <Ico i={Zap} size={11} /> on time
            </>
          )}
        </span>
        {(post.streak ?? 0) > 0 && (
          <span
            className="absolute top-2 right-2 rounded-full px-2 py-0.5 font-extrabold text-[11px]"
            style={{ background: "rgba(0,0,0,0.62)", color: "#fff" }}
            aria-label={`Day ${post.streak} in a row`}
          >
            🔥 Day {post.streak}
          </span>
        )}
        {post.image2 && (
          <span
            className="absolute bottom-2 right-2 rounded-full w-6 h-6 flex items-center justify-center font-black text-[12px]"
            style={{ background: "var(--lime)", color: "var(--on-accent)", border: "var(--bd)" }}
            aria-label="Two photos"
          >
            2
          </span>
        )}
      </div>
      <figcaption className="p-2.5 flex items-center gap-2">
        <Avatar
          src={who?.avatar || undefined}
          initials={who?.initials ?? "?"}
          color={f?.color}
          size={26}
        />
        <span className="min-w-0">
          <span className="block text-[13px] font-bold text-cream truncate">
            {me ? "You" : who?.name.split(" ")[0]}
          </span>
          {post.caption && (
            <span className="block meta truncate" style={{ fontSize: 12 }}>
              {post.caption}
            </span>
          )}
        </span>
        <span className="ml-auto flex items-center gap-2 meta shrink-0" style={{ fontSize: 12 }}>
          <span className="flex items-center gap-0.5">
            <Heart size={13} fill={post.likes?.includes("me") ? "var(--pink)" : "none"} />{" "}
            {post.likes?.length ?? 0}
          </span>
          <span className="flex items-center gap-0.5">
            <MessageCircle size={13} /> {post.comments?.length ?? 0}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

/**
 * Open one Drop, then swipe through everyone's like a deck of cards: left for
 * the next, right to go back. Double tap to like.
 */
function DropViewer({
  posts,
  start,
  onClose,
  onChanged,
}: {
  posts: DropPost[];
  start: string;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [i, setI] = useState(() =>
    Math.max(
      0,
      posts.findIndex((p) => p.id === start),
    ),
  );
  const post = posts[Math.min(i, posts.length - 1)];
  if (!post) return null;
  return (
    <DropView
      key={post.id}
      post={post}
      pos={i}
      count={posts.length}
      onMove={(dir) => {
        const n = i + dir;
        if (n >= posts.length) onClose();
        else if (n >= 0) setI(n);
      }}
      onClose={onClose}
      onChanged={onChanged}
    />
  );
}

const SWIPE_PX = 90;

function DropView({
  post,
  pos,
  count,
  onMove,
  onClose,
  onChanged,
}: {
  post: DropPost;
  pos: number;
  count: number;
  onMove: (dir: 1 | -1) => void;
  onClose: () => void;
  onChanged: () => void;
}) {
  const by = personOf(post.id);
  // Two Drops today? Tap either side (or the dots) to switch.
  const pages = [
    { image: post.image, caption: post.caption },
    ...(post.image2 ? [{ image: post.image2, caption: post.caption2 ?? "" }] : []),
  ];
  const [page, setPage] = useState(0);
  const cur = pages[Math.min(page, pages.length - 1)];
  const [likes, setLikes] = useState(post.likes ?? []);
  const [comments, setComments] = useState(post.comments ?? []);
  const [text, setText] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const liked = likes.includes("me");
  const owner = post.owner;
  const like = () => {
    if (!owner) return;
    buzz(10);
    setLikes((l) => (liked ? l.filter((x) => x !== "me") : [...l, "me"]));
    void toggleDropLike(owner, liked).then(onChanged);
  };
  // The card follows your finger; let go far enough and it flies off.
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [heart, setHeart] = useState(0);
  const drag = useRef<{ x: number; y: number; h: boolean | null } | null>(null);
  const lastTap = useRef(0);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (tapTimer.current && clearTimeout(tapTimer.current)), []);
  const doubleTap = () => {
    setHeart((n) => n + 1);
    if (!liked) like();
    else buzz(10);
  };
  const onDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, y: e.clientY, h: null };
    setDragging(true);
  };
  const onDrag = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const mx = e.clientX - d.x;
    const my = e.clientY - d.y;
    if (d.h === null && (Math.abs(mx) > 8 || Math.abs(my) > 8)) {
      d.h = Math.abs(mx) > Math.abs(my);
      if (d.h) (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    }
    if (d.h) setDx(mx);
  };
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    if (!d) return;
    const mx = e.clientX - d.x;
    if (d.h) {
      const dir = mx < 0 ? 1 : -1; // left: next, right: back
      if (Math.abs(mx) > SWIPE_PX && !(dir === -1 && pos === 0)) {
        buzz(8);
        setDx(Math.sign(mx) * window.innerWidth * 1.3);
        setTimeout(() => onMove(dir), 200);
      } else setDx(0);
      return;
    }
    if (Math.abs(e.clientY - d.y) > 10) return;
    // A tap: twice quickly is a like; once switches between their two Drops.
    const now = Date.now();
    if (now - lastTap.current < 300) {
      lastTap.current = 0;
      if (tapTimer.current) clearTimeout(tapTimer.current);
      doubleTap();
      return;
    }
    lastTap.current = now;
    if (pages.length > 1) {
      const r = (e.currentTarget as Element).getBoundingClientRect();
      const right = e.clientX - r.left > r.width / 2;
      tapTimer.current = setTimeout(() => setPage(right ? 1 : 0), 300);
    }
  };

  const send = async (body?: string) => {
    const t = (body ?? text).trim();
    if (!t || !owner) return;
    if (!body) setText("");
    setComments((c) => [...c, { id: `tmp-${Date.now()}`, by: "me", body: t, at: Date.now() }]);
    try {
      await commentOnDrop(owner, t);
      onChanged();
    } catch (e) {
      setErr((e as Error).message);
    }
  };
  return (
    <div className="fixed inset-0 z-[70] flex flex-col" style={{ background: "#000" }}>
      <div className="mx-auto w-full max-w-md flex flex-col h-full">
        <header className="flex items-center gap-3 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2 text-white">
          <PersonLink id={post.id} username={by.username} label={by.name}>
            <Avatar src={by.avatar} initials={by.initials} color={by.color} size={34} />
          </PersonLink>
          <span className="flex-1 min-w-0">
            <span className="block font-bold truncate">{by.name}</span>
            <span className="block text-xs text-white/70">
              {post.late ? (
                <>
                  <Ico i={Clock} size={11} /> {post.late}m late
                </>
              ) : (
                <>
                  <Ico i={Zap} size={11} /> on time
                </>
              )}
              {(post.streak ?? 0) > 0 && <> · 🔥 Day {post.streak}</>}
            </span>
          </span>
          {count > 1 && (
            <span className="text-xs font-bold tabular-nums text-white/70">
              {pos + 1} / {count}
            </span>
          )}
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-10 h-10 flex items-center justify-center"
          >
            <X size={22} />
          </button>
        </header>
        <div
          className="relative flex-1 min-h-0 animate-soft-in"
          style={{ touchAction: "pan-y" }}
          onDragStart={(e) => e.preventDefault()}
          onPointerDown={onDown}
          onPointerMove={onDrag}
          onPointerUp={onUp}
          onPointerCancel={() => {
            drag.current = null;
            setDragging(false);
            setDx(0);
          }}
        >
          <div
            className="absolute inset-0 overflow-hidden rounded-[22px]"
            style={{
              transform: `translateX(${dx}px) rotate(${dx / 22}deg)`,
              transition: dragging ? "none" : "transform 220ms ease-out",
            }}
          >
            {cur.image && <DropMedia key={page} src={cur.image} fit="contain" tapForSound />}
            {/* Which way you're swiping, like a stamp on the card. */}
            {Math.abs(dx) > 30 && (
              <span
                className="absolute top-6 rounded-xl px-3 py-1 font-black text-[18px]"
                style={{
                  [dx < 0 ? "right" : "left"]: 18,
                  color: "#fff",
                  border: "3px solid #fff",
                  opacity: Math.min(1, Math.abs(dx) / SWIPE_PX),
                  transform: `rotate(${dx < 0 ? 12 : -12}deg)`,
                  background: "rgba(0,0,0,0.25)",
                }}
              >
                {dx < 0 ? (pos + 1 < count ? "NEXT" : "DONE") : pos > 0 ? "BACK" : ""}
              </span>
            )}
            {pages.length > 1 && (
              <div className="absolute top-2 inset-x-0 flex justify-center gap-1.5">
                {pages.map((_, i) => (
                  <span
                    key={i}
                    className="h-1 rounded-full"
                    style={{
                      width: 36,
                      background: i === page ? "#fff" : "rgba(255,255,255,0.35)",
                    }}
                  />
                ))}
              </div>
            )}
          </div>
          {heart > 0 && (
            <span
              key={heart}
              aria-hidden="true"
              className="heart-burst absolute inset-0 m-auto flex items-center justify-center pointer-events-none"
            >
              <Heart size={110} fill="var(--pink)" style={{ color: "var(--pink)" }} />
            </span>
          )}
        </div>
        <div className="px-4 pt-3 text-white">
          {cur.caption && <p className="text-[15px]">{cur.caption}</p>}
          <div className="flex items-center gap-4 mt-2">
            <button
              onClick={like}
              aria-label={liked ? "Unlike" : "Like"}
              className="flex items-center gap-1.5 font-bold"
            >
              <Heart
                size={24}
                fill={liked ? "var(--pink)" : "none"}
                style={{ color: liked ? "var(--pink)" : "#fff" }}
              />
              {likes.length}
            </button>
            <span className="flex items-center gap-1.5 font-bold">
              <MessageCircle size={22} /> {comments.length}
            </span>
          </div>
          {likes.length > 0 && (
            <p className="text-xs text-white/70 mt-1">
              Liked by {likes.map((id) => personOf(id).name.split(" ")[0]).join(", ")}
            </p>
          )}
          <ul className="mt-3 grid gap-2 max-h-64 overflow-y-auto">
            {comments.map((c) => {
              const p = personOf(c.by);
              return (
                <li key={c.id} className="text-[14px]">
                  <b className="mr-1.5">{p.name.split(" ")[0]}</b>
                  {isPhotoRef(c.body) ? <CommentPhoto value={c.body} size={160} /> : c.body}
                </li>
              );
            })}
          </ul>
          {err && (
            <p className="text-xs mt-1" style={{ color: "var(--pink)" }}>
              {err}
            </p>
          )}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
          className="flex items-center gap-2 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          <CommentPhotoButton
            className="w-11 h-11 shrink-0 rounded-full flex items-center justify-center"
            style={{ color: "#fff", background: "rgba(255,255,255,0.12)" }}
            onPicked={(b) => void send(b)}
            onError={setErr}
          />
          <input
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, 300))}
            placeholder="Add a comment…"
            className="input flex-1"
            style={{ borderRadius: 22 }}
          />
          <button
            type="submit"
            disabled={!text.trim()}
            aria-label="Send comment"
            className="w-12 h-12 shrink-0 rounded-full flex items-center justify-center disabled:opacity-40"
            style={{ background: "var(--accent)", color: "var(--on-accent)" }}
          >
            <Send size={19} />
          </button>
        </form>
      </div>
    </div>
  );
}

/** Your Drop before posting: the photo, or the video playing on loop. */
function ShotPreview({
  image,
  video,
  label,
}: {
  image: string;
  video: File | null;
  label: string;
}) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!video) return setUrl(null);
    const u = URL.createObjectURL(video);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [video]);
  return url ? (
    <video
      src={url}
      poster={image}
      autoPlay
      muted
      loop
      playsInline
      aria-label={label}
      className="absolute inset-0 w-full h-full object-cover"
    />
  ) : (
    <img src={image} alt={label} className="absolute inset-0 w-full h-full object-cover" />
  );
}

/** A posted Drop: a photo, or a short video playing silently on loop (tap for sound). */
function DropMedia({
  src,
  fit,
  tapForSound,
}: {
  src: string;
  fit: "cover" | "contain";
  tapForSound?: boolean;
}) {
  const [muted, setMuted] = useState(true);
  if (!isVideo(src))
    return (
      <img
        loading="lazy"
        decoding="async"
        src={src}
        alt=""
        className={`absolute inset-0 w-full h-full object-${fit}`}
      />
    );
  return (
    <>
      <video
        src={src}
        autoPlay
        muted={muted}
        loop
        playsInline
        className={`absolute inset-0 w-full h-full object-${fit}`}
        onClick={tapForSound ? () => setMuted((m) => !m) : undefined}
      />
      {tapForSound && (
        <button
          onClick={() => setMuted((m) => !m)}
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
          aria-label={muted ? "Turn sound on" : "Turn sound off"}
          className="absolute bottom-3 right-3 z-10 rounded-full px-3 py-1.5 text-[12.5px] font-bold"
          style={{ background: "rgba(0,0,0,0.55)", color: "#fff" }}
        >
          {muted ? "🔇 Tap for sound" : "🔊 Sound on"}
        </button>
      )}
    </>
  );
}
