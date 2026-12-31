/**
 * Scenes: a table where your 25 leave things for each other. Notes, printed
 * photos, tapes and cards; tap one to pick it up, and read or write on the back.
 * Tag people with @username, or everyone with @all.
 */
import { Tour } from "@/components/Tour";
import { PollPin } from "@/components/PollPin";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { PenLine, Plus } from "lucide-react";
import { OpenThing, type Side } from "@/components/OpenThing";
import { EmptyState, PageBand, Toast, buzz, clientOnly } from "@/components/SocialUI";
import { HeartSticker, useTaps } from "@/components/TapLike";
import { Thing } from "@/components/Things";
import { layTable, type Spot } from "@/lib/scenesTable";
import { sfx } from "@/lib/sfx";
import { useSocial } from "@/lib/social";

export const Route = createFileRoute("/app/feed")({
  // ?post=<id>: open that scene (from a notification).
  validateSearch: (s: Record<string, unknown>): { post?: string } =>
    typeof s.post === "string" ? { post: s.post } : {},
  component: clientOnly(Scenes),
});

// ---------- Page ----------
function Scenes() {
  const s = useSocial();
  const [open, setOpen] = useState<{ id: string; side: Side } | null>(null);
  // Just posted: the new thing lands on the table.
  const [landed] = useState(() => {
    try {
      const yes = !!sessionStorage.getItem("tf.scene.posted");
      sessionStorage.removeItem("tf.scene.posted");
      return yes;
    } catch {
      return false;
    }
  });
  const [toast, setToast] = useState<string | null>(null);
  const table = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!landed) return;
    const mine = s.posts.find((p) => p.by === "me");
    const el = mine && table.current?.querySelector(`[data-scene="${mine.id}"] > *`);
    const done = () => {
      sfx.paper();
      buzz(18);
      setToast("Posted. Your 25 can see it now.");
    };
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return done();
    const fall = el.animate(
      [
        { transform: "translateY(58vh) scale(1.35) rotate(-13deg)", opacity: 0.9 },
        { transform: "translateY(-5px) scale(1.06) rotate(2deg)", opacity: 1, offset: 0.76 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 520, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" },
    );
    const t = setTimeout(done, 400);
    return () => {
      clearTimeout(t);
      fall.cancel();
    };
    // Once, when the page opens after posting.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [landed]);
  const rows = useMemo(() => layTable(s.posts), [s.posts]);
  const opened = open && s.posts.find((p) => p.id === open.id);
  // From a notification (?post=<id>): show that scene and open its thread.
  const { post: wanted } = Route.useSearch();
  const navigate = useNavigate();
  useEffect(() => {
    if (!wanted || !s.posts.some((p) => p.id === wanted)) return;
    document
      .querySelector(`[data-scene="${wanted}"]`)
      ?.scrollIntoView({ block: "center", behavior: "smooth" });
    setOpen({ id: wanted, side: "back" });
    void navigate({ to: "/app/feed", search: {}, replace: true });
  }, [wanted, s.posts, navigate]);

  return (
    <div className="wood">
      <div className="relative">
        <Tour
          id="feed.tap"
          steps={[
            {
              at: "[data-scene]",
              title: "Scenes is a table now",
              body: "Tap something to turn it over and write on the back. Double tap to like it.",
            },
            {
              at: 'button[aria-label="New scene"]',
              title: "Leave something",
              body: "A note, a photo, a video or your voice. Only your 25 see it.",
            },
          ]}
        />
        <PageBand ring title="Scenes" sub="What your 25 are up to. Nobody else sees it." />
        <PollPin />
        {/* The near edge of the table falls into shadow, so the tab bar stays readable. */}
        <div aria-hidden="true" className="table-edge" />
        {/* New scene: a glass + that stays at the bottom right, above the tab bar. */}
        <button
          onClick={() => navigate({ to: "/app/scenes/new" })}
          aria-label="New scene"
          className="lg fixed z-30 w-14 h-14 rounded-full flex items-center justify-center"
          style={{
            bottom: "calc(max(0.75rem, calc(env(safe-area-inset-bottom) - 0.5rem)) + 80px)",
            right: "max(16px, calc(50vw - 224px + 16px))",
            color: "#fff",
            background: "rgba(27, 21, 26, 0.88)",
            boxShadow: "0 8px 24px rgba(0,0,0,0.6), inset 0 0 0 1px rgba(255,255,255,0.16)",
          }}
        >
          <Plus size={26} strokeWidth={2.4} />
        </button>

        {s.loading ? (
          <div aria-busy="true" aria-label="Loading scenes" className="px-5 grid gap-6">
            {[62, 80].map((w, i) => (
              <span
                key={w}
                className="skeleton"
                style={{
                  width: `${w}%`,
                  height: 130 + i * 120,
                  borderRadius: 2,
                  justifySelf: i ? "end" : "start",
                  transform: `rotate(${i ? 1.6 : -2}deg)`,
                }}
              />
            ))}
          </div>
        ) : s.posts.length === 0 ? (
          <EmptyState
            icon={PenLine}
            title="The table is empty"
            body="Leave a note, a photo or your voice. Only your 25 see it."
            action={
              <button
                onClick={() => navigate({ to: "/app/scenes/new" })}
                className="btn-primary px-5"
              >
                <Plus size={18} /> Leave the first thing
              </button>
            }
          />
        ) : (
          <>
            {/* Its own layer, so nothing here ever covers the tab bar. */}
            <div ref={table} className="relative isolate px-3 pt-2 grid gap-5">
              {rows.map((row, i) => (
                <div key={row[0].post.id} className="flex items-start">
                  {row.map((spot) => (
                    <OnTable
                      key={spot.post.id}
                      spot={spot}
                      z={rows.length - i}
                      tight={row.length > 1}
                      onOpen={() => setOpen({ id: spot.post.id, side: "back" })}
                    />
                  ))}
                </div>
              ))}
            </div>
            <p className="text-center meta mt-10 mb-2 px-8">You're all caught up.</p>
          </>
        )}
      </div>

      {open && opened && (
        <OpenThing
          key={open.id}
          post={opened}
          start={open.side}
          onClose={() => setOpen(null)}
          onDeleted={() => setToast("Scene deleted.")}
        />
      )}
      {toast && <Toast text={toast} onDone={() => setToast(null)} />}
    </div>
  );
}

/** One thing on the table: tap to turn it over, double tap to like. */
function OnTable({
  spot: { post, width, left, top, turn },
  z,
  tight,
  onOpen,
}: {
  spot: Spot;
  z: number;
  tight: boolean;
  onOpen: () => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const turnOver = () => {
    const card = el.current?.firstElementChild;
    if (!card || matchMedia("(prefers-reduced-motion: reduce)").matches) return onOpen();
    // It starts turning where it lies; the close-up finishes the turn.
    card
      .animate(
        [
          { transform: "perspective(900px)" },
          { transform: "perspective(900px) scale(1.04) rotateY(88deg)" },
        ],
        { duration: 130, easing: "ease-in" },
      )
      .finished.then(onOpen, onOpen);
  };
  const { onClick } = useTaps(post.id, turnOver);
  return (
    <div
      ref={el}
      className="thing"
      data-scene={post.id}
      onClick={onClick}
      style={{
        width: `${width}%`,
        marginLeft: `${left}%`,
        marginTop: top,
        zIndex: z,
        transform: `rotate(${turn}deg)`,
      }}
    >
      <Thing post={post} tight={tight} onNotes={onOpen} />
      <HeartSticker post={post} />
    </div>
  );
}
