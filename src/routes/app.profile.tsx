import { BigNum, Kicker, ON_PASTEL, PASTEL, type Pastel } from "@/components/Pastel";
import { useMySeason } from "@/components/Scoreboard";
import { WalletSheet } from "@/components/GemWallet";
import { useGems } from "@/lib/gems";
import { PhotoCropper } from "@/components/PhotoCropper";
import { NowPlayingCard, NowPlayingPicker } from "@/components/NowPlaying";
import { Glyph3D } from "@/components/Glyph3D";
import { KnowsBest } from "@/components/QuizBadges";
import { SeasonBadge } from "@/components/SeasonBadge";
import { DeleteAccount } from "@/components/Safety";
import { PushSetting } from "@/components/PushPrompt";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, Headphones } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { ME, SEATS_TOTAL, ME_DESCRIPTIONS, QUIETLY } from "@/lib/data";
import { fileToImage, seatedFriends, useSocial } from "@/lib/social";
import { useRef, useState } from "react";
import { account } from "@/lib/live";
import { VOICE } from "@/lib/copy";
import { PageBand } from "@/components/SocialUI";
import { ShareCard } from "@/components/ShareCard";

export const Route = createFileRoute("/app/profile")({
  component: Profile,
});

// Uppercase and letter-spacing come from the .label-caps style.
function spaced(s: string) {
  return s;
}

type Item = {
  label: string;
  note: string;
  to: "/app/privacy" | "/app/people" | "/vibe" | "/app/card/$id";
  params?: { id: string };
  live: boolean; // available with your real 25 (the rest are demo-only for now)
};
const ITEMS: Item[] = [
  {
    label: "Your 25",
    note: "Seat people, seat back, free a seat.",
    to: "/app/people",
    live: true,
  },
  {
    label: "Vibe check",
    note: "Change your this-or-that answers and birthday.",
    to: "/vibe",
    live: true,
  },
  {
    label: "Birthday cards",
    note: "Your card this year, and every one your 25 signed before.",
    to: "/app/card/$id",
    params: { id: "me" },
    live: true,
  },
  {
    label: "Privacy",
    note: "Screenshots, screen recording, blur.",
    to: "/app/privacy",
    live: true,
  },
];

function HowTheySeeYou() {
  return (
    <section className="mt-9">
      <p className="label-caps text-center">{spaced(VOICE.you.seeingMe)}</p>
      <ul className="mt-5 space-y-4">
        {ME_DESCRIPTIONS.map((d, i) => (
          <li key={i} className="text-center px-4">
            <p
              className="font-display italic text-cream"
              style={{ fontSize: 19, lineHeight: 1.45, letterSpacing: "-0.01em" }}
            >
              "{d.quote}"
            </p>
            <p
              className="font-display italic mt-1"
              style={{ color: "var(--text-muted)", fontSize: 12 }}
            >
              — {d.from}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function QuietlyHappening() {
  const items = [
    { n: QUIETLY.momentsThisMonth, label: "moments this month" },
    { n: QUIETLY.thoughtsExchanged, label: "thoughts exchanged" },
    { n: QUIETLY.verdictsCast, label: "verdicts cast" },
  ];
  return (
    <section className="mt-10">
      <p className="label-caps text-center mb-5">{spaced(VOICE.you.quietly)}</p>
      <div className="grid grid-cols-3 gap-2">
        {items.map((i) => (
          <div key={i.label} className="text-center">
            <div className="font-display text-cream" style={{ fontSize: 32, lineHeight: 1 }}>
              {i.n}
            </div>
            <div
              className="font-display italic mt-1.5"
              style={{ color: "var(--text-muted)", fontSize: 11, lineHeight: 1.3 }}
            >
              {i.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Your numbers as soft tiles: seats, season, gems and streak. Each opens its page. */
function ProfileStats({ seats }: { seats: number }) {
  const mine = useMySeason();
  const gems = useGems();
  const [wallet, setWallet] = useState(false);
  const tile = (
    tone: Pastel,
    kicker: string,
    big: React.ReactNode,
    sub: string,
    art: string,
    to?: string,
    onClick?: () => void,
  ) => {
    const body = (
      <>
        <Kicker>{kicker}</Kicker>
        <BigNum size={36} style={{ marginTop: 8 }}>
          {big}
        </BigNum>
        <p className="font-bold mt-1" style={{ fontSize: 12.5, opacity: 0.7 }}>
          {sub}
        </p>
        <span aria-hidden="true" className="absolute" style={{ right: 10, top: 12, lineHeight: 0 }}>
          <Glyph3D emoji={art} size={34} />
        </span>
      </>
    );
    const cls =
      "relative overflow-hidden rounded-[24px] p-4 text-left block active:scale-[0.98] transition-transform";
    const st = { background: PASTEL[tone], color: ON_PASTEL, minHeight: 118 };
    return to ? (
      <Link to={to} className={cls} style={st}>
        {body}
      </Link>
    ) : (
      <button onClick={onClick} className={cls} style={st}>
        {body}
      </button>
    );
  };
  return (
    <section className="px-5 mt-5 grid grid-cols-2 gap-3" aria-label="Your numbers">
      {tile("mint", "Your Table", seats, `of ${SEATS_TOTAL} seats filled`, "🪑", "/app/people")}
      {tile(
        "sky",
        `Season ${mine.season}`,
        mine.points,
        mine.rank ? `points · ${ordinal(mine.rank)} in your 25` : "points so far",
        "🏆",
        "/app/games",
      )}
      {tile(
        "lilac",
        "Gems",
        gems ? gems.balance : "…",
        "tap for your wallet",
        "💎",
        undefined,
        () => setWallet(true),
      )}
      {tile(
        "butter",
        "Game streak",
        mine.streak,
        mine.streak === 1 ? "day of playing" : "days in a row",
        "🔥",
        "/app/games",
      )}
      {wallet && <WalletSheet onClose={() => setWallet(false)} />}
    </section>
  );
}

const ordinal = (n: number) =>
  `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th")}`;

function Profile() {
  const s = useSocial();
  const name = s.me?.name ?? ME.name;
  const taken = seatedFriends().length;
  const live = s.mode === "live";
  const fileRef = useRef<HTMLInputElement>(null);
  const [photoState, setPhotoState] = useState<string | null>(null);
  const [confirmOut, setConfirmOut] = useState(false);
  // Pick a photo → crop it → upload.
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const changePhoto = async (file?: File) => {
    if (!file) return;
    try {
      setCropSrc(await fileToImage(file, 1600));
    } catch {
      setPhotoState("That photo couldn't be opened. Try a different image.");
    }
  };
  const savePhoto = async (url: string) => {
    setCropSrc(null);
    setPhotoState("Uploading…");
    try {
      await account.updateAvatar(url);
      setPhotoState("Photo updated.");
    } catch (e) {
      setPhotoState((e as Error).message);
    }
  };
  const [pickSong, setPickSong] = useState(false);
  // Fix your name.
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [nameBusy, setNameBusy] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const saveName = async () => {
    if (nameDraft === null) return;
    if (nameDraft.trim() === name) return setNameDraft(null);
    setNameBusy(true);
    setNameError(null);
    try {
      await account.updateName(nameDraft);
      setNameDraft(null);
    } catch (e) {
      setNameError((e as Error).message);
    } finally {
      setNameBusy(false);
    }
  };
  return (
    <div className="pb-6">
      <PageBand title="You" back />
      {cropSrc && (
        <PhotoCropper
          src={cropSrc}
          onCancel={() => setCropSrc(null)}
          onDone={(u) => void savePhoto(u)}
        />
      )}
      <section className="px-5 flex items-center gap-4">
        <div className="relative shrink-0">
          <Avatar
            src={s.me ? s.me.avatar : ME.avatar}
            initials={s.me?.initials ?? ME.initials}
            size={84}
          />
        </div>
        <div className="min-w-0">
          {nameDraft === null ? (
            <p className="heading truncate">{name}</p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void saveName();
              }}
            >
              <label htmlFor="edit-name" className="sr-only">
                Your name
              </label>
              <input
                id="edit-name"
                autoFocus
                value={nameDraft}
                maxLength={40}
                autoComplete="name"
                onChange={(e) => setNameDraft(e.target.value)}
                className="input w-full"
                style={{ minHeight: 40 }}
              />
              <div className="mt-1.5 flex gap-2">
                <button
                  type="submit"
                  disabled={nameBusy || !nameDraft.trim()}
                  className="btn-primary px-4 min-h-[36px] text-sm"
                >
                  {nameBusy ? "Saving…" : "Save"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNameDraft(null);
                    setNameError(null);
                  }}
                  className="btn-quiet px-3 min-h-[36px] text-sm"
                >
                  Cancel
                </button>
              </div>
              {nameError && (
                <p className="mt-1 text-sm" style={{ color: "var(--pink)" }}>
                  {nameError}
                </p>
              )}
            </form>
          )}
          {s.me && <p className="meta truncate">@{s.me.username}</p>}
          <div className="mt-1.5 empty:hidden">
            <SeasonBadge userId={s.me?.id} />
          </div>
          {live && (
            <>
              <div className="mt-2 flex flex-wrap gap-x-4">
                <button
                  onClick={() => fileRef.current?.click()}
                  className="text-sm font-semibold text-bronze py-1"
                >
                  {s.me?.avatar ? "Change photo" : "Add a photo"}
                </button>
                {nameDraft === null && (
                  <button
                    onClick={() => setNameDraft(name)}
                    className="text-sm font-semibold text-bronze py-1"
                  >
                    Edit name
                  </button>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  void changePhoto(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </>
          )}
        </div>
      </section>
      <ProfileStats seats={taken} />
      <section className="px-5 mt-4">
        {s.me?.np ? (
          <div className="grid gap-2">
            <NowPlayingCard np={s.me.np} />
            <button
              onClick={() => setPickSong(true)}
              className="btn-secondary min-h-[40px] text-[14px]"
            >
              <Headphones size={16} aria-hidden="true" /> Change song
            </button>
          </div>
        ) : (
          <button
            onClick={() => setPickSong(true)}
            className="card w-full p-3.5 flex items-center gap-3 text-left"
          >
            <Glyph3D name="headphones" size={34} />
            <span className="flex-1">
              <span className="block font-semibold">Share what you're listening to</span>
              <span className="block meta">Pick a song on Spotify. Your 25 see it for 24h.</span>
            </span>
          </button>
        )}
        {pickSong && <NowPlayingPicker start="search" onClose={() => setPickSong(false)} />}
      </section>
      {photoState && (
        <p className="px-5 mt-2 text-sm text-cool" role="status">
          {photoState}
        </p>
      )}

      {live && s.me?.vibeDone && (
        <div className="mt-6">
          <ShareCard />
        </div>
      )}

      {live && s.me && <KnowsBest userId={s.me.id} title="Knows you best" />}

      {!live && (
        <>
          <div className="hairline mx-8 mt-8" />
          <HowTheySeeYou />
          <div className="hairline mx-8 mt-10" />
          <QuietlyHappening />
        </>
      )}

      <ul
        className="mx-5 mt-8 card overflow-hidden divide-y"
        style={{ borderColor: "var(--line)" }}
      >
        {ITEMS.filter((i) => !live || i.live).map((i) => (
          <li key={i.label}>
            <Link
              to={i.to}
              params={i.params as never}
              className="w-full text-left px-4 py-3.5 flex items-center gap-3 hover:bg-[var(--fill)]"
            >
              <span className="flex-1 min-w-0">
                <span className="block font-semibold text-cream" style={{ fontSize: 15 }}>
                  {i.label}
                </span>
                <span className="block meta mt-0.5">{i.note}</span>
              </span>
              <ChevronRight size={18} className="text-faint shrink-0" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>

      {live && (
        <div className="px-5 mt-8">
          <PushSetting />
        </div>
      )}

      <div className="px-5 mt-8">
        {live ? (
          confirmOut ? (
            <div className="card p-4" role="alertdialog" aria-label="Sign out">
              <p className="font-semibold text-cream">Sign out of 25 on this device?</p>
              <p className="meta mt-1">
                Your chats, posts and 25 stay saved. Sign back in any time with your email.
              </p>
              <div className="mt-4 flex gap-2">
                <button onClick={() => setConfirmOut(false)} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button onClick={() => void account.signOut()} className="btn-danger flex-1">
                  Sign out
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setConfirmOut(true)}
              className="btn-secondary w-full"
              style={{ color: "var(--coral-deep)" }}
            >
              Sign out
            </button>
          )
        ) : (
          <Link to="/login" className="btn-primary w-full">
            Sign in to use 25 with real friends
          </Link>
        )}
        <DeleteAccount />
      </div>
    </div>
  );
}
