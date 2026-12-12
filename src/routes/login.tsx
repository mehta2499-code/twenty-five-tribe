import { takePendingPath } from "@/lib/pending";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { SeatMark } from "@/components/Logo";
import { useEffect, useRef, useState } from "react";
import { birthdayProblem, latestAdultBirthday } from "@/lib/privacy";
import { ArrowLeft, ImagePlus } from "lucide-react";
import { account, initLive, passwordProblem } from "@/lib/live";
import { fileToImage, useSocial } from "@/lib/social";
import { clientOnly } from "@/components/SocialUI";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { PhotoCropper } from "@/components/PhotoCropper";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in or join · 25" },
      {
        name: "description",
        content: "Sign in to Twenty Five or claim a seat for your closest people.",
      },
      { property: "og:title", content: "Your seat at 25" },
      {
        property: "og:description",
        content: "A private little corner for the people who matter most.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: clientOnly(Login),
});

type Step = "email" | "code" | "profile" | "forgot" | "reset";

function Login() {
  const s = useSocial();
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [birthday, setBirthday] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  /** A photo waiting to be cropped. */
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);
  const [isSignup, setIsSignup] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  /** True once the password was chosen at sign-up, so the profile step doesn't ask again. */
  const [passwordSet, setPasswordSet] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => initLive(), []);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash.includes("type=recovery")) {
      setStep("reset");
      return;
    }
    if (hash.includes("access_token=") && hash.includes("type=signup")) {
      setIsSignup(true);
      setNotice("Email verified. Pick your username, password, and photo to finish.");
      setStep("profile");
    }
  }, []);

  // A verified signup may create a session; existing profiles continue straight into the app.
  useEffect(() => {
    if (s.mode !== "live" || s.loading || step === "reset") return;
    if (s.needsProfile) setStep("profile");
    else if (s.me && !s.me.vibeDone) navigate({ to: "/vibe" });
    else if (s.me) {
      let invite: string | null = null;
      try {
        invite = localStorage.getItem("tf.pendingInvite");
        localStorage.removeItem("tf.pendingInvite");
      } catch {
        // ignore
      }
      const pending = takePendingPath();
      if (invite) navigate({ to: "/in/$username", params: { username: invite } });
      else if (pending) navigate({ to: pending as "/app/home" });
      else navigate({ to: "/app/home" });
    }
  }, [s.mode, s.loading, s.needsProfile, s.me, navigate, step]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  const act = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const sendCode = () =>
    act(async () => {
      const normalizedEmail = email.trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) throw new Error("Enter a valid email address.");
      if (isSignup) await account.resendSignupCode(normalizedEmail);
      else await account.sendCode(normalizedEmail);
      setNotice("We sent a new code. Check your inbox and spam folder.");
      setStep("code");
      setResendIn(45);
    });

  const submitEmail = () =>
    act(async () => {
      const normalizedEmail = email.trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) throw new Error("Enter a valid email address.");
      if (isSignup) {
        if (password.length < 8) throw new Error("Use at least 8 characters for your password.");
        if (password !== confirmPassword) throw new Error("Those passwords don’t match yet.");
        const tooYoung = birthdayProblem(birthday);
        if (tooYoung) throw new Error(tooYoung);
        if (!agreed) throw new Error("Tick the box to agree to the privacy notice.");
        const { needsCode } = await account.signUp(normalizedEmail, password, birthday);
        setPasswordSet(true);
        if (needsCode) {
          setCode("");
          setNotice("We emailed you a 6-digit code. Enter it to claim your seat.");
          setStep("code");
          setResendIn(45);
          return;
        }
        setNotice(null);
        setStep("profile");
        await initLive();
        return;
      }
      if (!password) throw new Error("Enter your password.");
      const { error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });
      if (error)
        throw new Error(
          /invalid login credentials/i.test(error.message)
            ? "That email and password don’t match. Check them or reset your password."
            : error.message,
        );
      await initLive();
    });

  const sendReset = () =>
    act(async () => {
      const normalizedEmail = email.trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(normalizedEmail))
        throw new Error("Enter the email address on your account.");
      const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw new Error(passwordProblem(error.message));
      setResetSent(true);
      setCode("");
      setNotice(
        "If an account uses that email, we've sent a 6-digit code (and a link). Check your inbox and spam folder.",
      );
    });

  /** Reset with the code from the email (the link in it works too). */
  const verifyResetCode = () =>
    act(async () => {
      const { error } = await supabase.auth.verifyOtp({
        email: email.trim().toLowerCase(),
        token: code.trim(),
        type: "recovery",
      });
      if (error)
        throw new Error(
          /expired|invalid/i.test(error.message)
            ? "That code didn't work. Check it, or send a new one."
            : error.message,
        );
      setNotice(null);
      setPassword("");
      setConfirmPassword("");
      setStep("reset");
    });

  const saveNewPassword = () =>
    act(async () => {
      if (password.length < 8) throw new Error("Use at least 8 characters for your password.");
      if (password !== confirmPassword) throw new Error("Those passwords don’t match yet.");
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw new Error(passwordProblem(error.message));
      setNotice("Password updated. You’re all set.");
      setPassword("");
      setConfirmPassword("");
      setStep("email");
    });

  // Errors show right under the button you pressed, not at the bottom of the page.
  const errorBox = error ? (
    <p
      role="alert"
      className="rounded-2xl px-4 py-3 bg-[rgba(214,62,98,0.12)] text-[#F08AA3] border border-[rgba(214,62,98,0.35)] font-semibold text-sm"
    >
      {error}
    </p>
  ) : null;

  const field = "input";
  const primary = "btn-primary w-full";

  return (
    <main
      className="min-h-screen text-white flex flex-col px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]"
      style={{
        background:
          "radial-gradient(700px 420px at 50% -10%, rgba(181,219,94,0.18), transparent 65%), #0B0A0F",
      }}
    >
      <div className="mx-auto w-full max-w-sm flex-1 flex flex-col">
        <div className="flex items-center justify-between h-10">
          {step !== "email" ? (
            <button
              onClick={() => {
                setStep("email");
                setError(null);
              }}
              aria-label="Back"
              className="p-1 -ml-1"
            >
              <ArrowLeft size={22} />
            </button>
          ) : (
            <span />
          )}
          <Link to="/" className="text-sm font-semibold text-white/90 underline underline-offset-4">
            What's 25?
          </Link>
        </div>

        <h1 className="mt-10">
          <SeatMark size={120} label="25" />
        </h1>

        {step === "email" && (
          <form
            noValidate
            className="mt-8 flex flex-col gap-4 animate-soft-in"
            onSubmit={(e) => {
              e.preventDefault();
              void submitEmail();
            }}
          >
            <p className="chalk-title" style={{ fontSize: 40 }}>
              Claim your <span className="chalk-lime chalk-underline">seat.</span>
            </p>
            <p className="text-white/85" style={{ fontSize: 15, lineHeight: 1.5 }}>
              {isSignup
                ? "A little corner of the internet, just for your people."
                : "Your people are right where you left them."}
            </p>
            <label htmlFor="login-email" className="sr-only">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={field}
            />
            <label htmlFor="account-password" className="sr-only">
              Password
            </label>
            <Input
              id="account-password"
              type="password"
              autoComplete={isSignup ? "new-password" : "current-password"}
              placeholder={isSignup ? "Create a password (8+ characters)" : "Password"}
              value={password}
              onChange={(e) => setPassword(e.target.value.slice(0, 128))}
              className={field}
              required
            />
            {isSignup && (
              <Input
                aria-label="Confirm password"
                type="password"
                autoComplete="new-password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value.slice(0, 128))}
                className={field}
                required
              />
            )}
            {isSignup && password.length > 0 && (
              <PasswordChecks password={password} confirm={confirmPassword} />
            )}
            {isSignup && (
              <>
                <label className="flex flex-col gap-1.5">
                  <span className="text-sm font-semibold text-white/90">Date of birth</span>
                  <input
                    type="date"
                    value={birthday}
                    max={latestAdultBirthday()}
                    min="1900-01-01"
                    onChange={(e) => setBirthday(e.target.value)}
                    className={field}
                    required
                  />
                  <span className="text-xs text-white/70">25 is for people 13 and older.</span>
                </label>
                <label className="flex items-start gap-3 text-left text-sm text-white/85 leading-snug">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--lime)]"
                  />
                  <span>
                    I'm 13 or older and I agree to the{" "}
                    <a
                      href="/privacy-notice"
                      target="_blank"
                      rel="noreferrer"
                      className="underline underline-offset-4 font-semibold text-white"
                    >
                      privacy notice
                    </a>
                    .
                  </span>
                </label>
              </>
            )}
            <button
              type="submit"
              disabled={
                busy ||
                !email ||
                (isSignup
                  ? password.length < 8 || password !== confirmPassword || !birthday || !agreed
                  : !password)
              }
              className={primary}
            >
              {busy
                ? isSignup
                  ? "Creating your seat…"
                  : "Signing in…"
                : isSignup
                  ? "Create account"
                  : "Sign in"}
            </button>
            {!isSignup && (
              <button
                type="button"
                onClick={() => {
                  setStep("forgot");
                  setError(null);
                  setResetSent(false);
                }}
                className="text-sm text-white/80 underline underline-offset-4"
              >
                Forgot password?
              </button>
            )}
            <p className="text-center text-sm text-white/80">
              {isSignup ? "Already have a seat?" : "New around here?"}{" "}
              <button
                type="button"
                onClick={() => {
                  setIsSignup(!isSignup);
                  setPassword("");
                  setConfirmPassword("");
                  setError(null);
                  setNotice(null);
                }}
                className="font-semibold text-white underline underline-offset-4"
              >
                {isSignup ? "Sign in" : "Create an account"}
              </button>
            </p>
            {errorBox}
          </form>
        )}

        {step === "code" && (
          <form
            className="mt-8 flex flex-col gap-4 animate-soft-in"
            onSubmit={(e) => {
              e.preventDefault();
              void act(async () => {
                await account.verifyCode(email, code);
                setNotice(
                  passwordSet
                    ? "Email verified. Now choose your name, username and photo."
                    : "Email verified. Now choose your username, password, and photo.",
                );
                setStep("profile");
                await initLive();
              });
            }}
          >
            <p className="chalk-title" style={{ fontSize: 34 }}>
              Check your email.
            </p>
            <p className="text-cool" style={{ fontSize: 15, lineHeight: 1.5 }}>
              Enter the 6-digit code we sent to{" "}
              <span className="font-semibold text-cream">{email}</span>.
            </p>
            <label htmlFor="login-code" className="sr-only">
              6-digit code
            </label>
            <input
              id="login-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={8}
              placeholder="123456"
              autoFocus
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              className={`${field} text-center tracking-[0.5em] text-2xl font-bold`}
            />
            <button type="submit" disabled={busy || code.length < 6} className={primary}>
              {busy ? "Checking…" : "Verify email"}
            </button>
            <p className="text-center text-sm text-faint">
              {isSignup
                ? "New codes can take a minute. Check spam too."
                : "Nothing yet? Check spam, or request a fresh code."}
            </p>
            <button
              type="button"
              disabled={resendIn > 0 || busy}
              onClick={() => void sendCode()}
              className="text-sm font-semibold text-white/90 disabled:text-white/60"
            >
              {resendIn > 0 ? `Send a new code in ${resendIn}s` : "Send a new code"}
            </button>
            {errorBox}
          </form>
        )}

        {step === "profile" && (
          <form
            className="mt-8 flex flex-col gap-4 animate-soft-in"
            onSubmit={(e) => {
              e.preventDefault();
              void act(() =>
                account.createProfile({
                  name,
                  username,
                  avatar: avatar ?? undefined,
                  ...(passwordSet ? {} : { password, confirmPassword }),
                }),
              );
            }}
          >
            <p className="chalk-title" style={{ fontSize: 34 }}>
              Who's sitting down?
            </p>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                aria-label="Add a profile photo"
                className="w-20 h-20 shrink-0 rounded-full overflow-hidden flex items-center justify-center bg-white/20 border-2 border-white/60"
              >
                {avatar ? (
                  <img
                    loading="lazy"
                    decoding="async"
                    src={avatar}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImagePlus size={24} />
                )}
              </button>
              <p className="text-white/85 text-sm">
                Add a photo so your people recognise you. Required to save your seat.
              </p>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                hidden
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (!f) return;
                  if (!/^(image\/(jpeg|png|webp|gif|bmp|avif))$/.test(f.type)) {
                    setError("Choose a JPG, PNG, WebP, GIF, BMP, or AVIF photo.");
                    return;
                  }
                  if (f.size > 5 * 1024 * 1024) {
                    setError("Choose a photo smaller than 5 MB.");
                    return;
                  }
                  try {
                    setError(null);
                    // Open the cropper on a larger copy so zooming stays sharp.
                    setCropSrc(await fileToImage(f, 1600));
                  } catch {
                    setError("That photo couldn’t be opened. Try a different image.");
                  }
                }}
              />
            </div>
            <label htmlFor="login-name" className="text-sm font-semibold">
              Your name
            </label>
            <input
              id="login-name"
              value={name}
              onChange={(e) => setName(e.target.value.slice(0, 40))}
              placeholder="Ananya Shah"
              className={field}
            />
            <label htmlFor="login-username" className="text-sm font-semibold">
              Username <span className="font-normal text-white/80">(how friends find you)</span>
            </label>
            <input
              id="login-username"
              value={username}
              onChange={(e) =>
                setUsername(
                  e.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9_.]/g, "")
                    .slice(0, 20),
                )
              }
              placeholder="ananya.s"
              autoCapitalize="none"
              className={field}
            />
            {!passwordSet && (
              <>
                <label htmlFor="new-password" className="text-sm font-semibold">
                  Create a password
                </label>
                <Input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value.slice(0, 128))}
                  className={field}
                  minLength={8}
                  required
                />
                <Input
                  aria-label="Confirm password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value.slice(0, 128))}
                  className={field}
                  minLength={8}
                  required
                />
              </>
            )}
            <button
              type="submit"
              disabled={
                busy ||
                s.mode !== "live" ||
                s.loading ||
                !name.trim() ||
                username.length < 3 ||
                !avatar ||
                (!passwordSet && (password.length < 8 || password !== confirmPassword))
              }
              className={primary}
            >
              {busy ? "Saving…" : "Pull up a chair"}
            </button>
            {errorBox}
          </form>
        )}

        {step === "forgot" && (
          <form
            className="mt-8 flex flex-col gap-4 animate-soft-in"
            onSubmit={(e) => {
              e.preventDefault();
              void sendReset();
            }}
          >
            <p className="chalk-title" style={{ fontSize: 34 }}>
              A fresh key for your seat.
            </p>
            <p className="text-white/85" style={{ fontSize: 15, lineHeight: 1.5 }}>
              Enter your email and we’ll send a code to reset your password.
            </p>
            <Input
              aria-label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={field}
              required
            />
            {!resetSent ? (
              <button type="submit" disabled={busy} className={primary}>
                {busy ? "Sending…" : "Send reset code"}
              </button>
            ) : (
              <>
                <label htmlFor="reset-code" className="text-sm font-semibold">
                  6-digit code from the email
                </label>
                <input
                  id="reset-code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={8}
                  placeholder="123456"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  className={`${field} text-center tracking-[0.5em] text-2xl font-bold`}
                />
                <button
                  type="button"
                  onClick={() => void verifyResetCode()}
                  disabled={busy || code.length < 6}
                  className={primary}
                >
                  {busy ? "Checking…" : "Continue"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setResetSent(false);
                    void sendReset();
                  }}
                  disabled={busy}
                  className="text-sm font-semibold text-white/90"
                >
                  Send a new code
                </button>
              </>
            )}
            {errorBox}
          </form>
        )}

        {step === "reset" && (
          <form
            className="mt-8 flex flex-col gap-4 animate-soft-in"
            onSubmit={(e) => {
              e.preventDefault();
              void saveNewPassword();
            }}
          >
            <p className="chalk-title" style={{ fontSize: 34 }}>
              Choose a new password.
            </p>
            <Input
              aria-label="New password"
              type="password"
              autoComplete="new-password"
              placeholder="New password (8+ characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value.slice(0, 128))}
              className={field}
              minLength={8}
              required
            />
            <Input
              aria-label="Confirm new password"
              type="password"
              autoComplete="new-password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value.slice(0, 128))}
              className={field}
              minLength={8}
              required
            />
            {password.length > 0 && (
              <PasswordChecks password={password} confirm={confirmPassword} />
            )}
            <button
              type="submit"
              disabled={busy || password.length < 8 || password !== confirmPassword}
              className={primary}
            >
              {busy ? "Saving…" : "Save new password"}
            </button>
            {errorBox}
          </form>
        )}

        {notice && (
          <p
            role="status"
            className="mt-4 rounded-2xl px-4 py-3 bg-white/10 text-white border border-white/20 text-sm"
          >
            {notice}
          </p>
        )}

        <p className="mt-auto pt-10 text-center text-white/80 text-xs">Everyone else is noise.</p>
      </div>
      {cropSrc && (
        <PhotoCropper
          src={cropSrc}
          onCancel={() => setCropSrc(null)}
          onDone={(url) => {
            setAvatar(url);
            setCropSrc(null);
          }}
        />
      )}
    </main>
  );
}

/** Live checklist under a new password: what's done, what's still needed. */
function PasswordChecks({ password, confirm }: { password: string; confirm: string }) {
  const rules = [
    { ok: password.length >= 8, text: "At least 8 characters" },
    { ok: confirm.length > 0 && password === confirm, text: "Both passwords match" },
  ];
  return (
    <ul className="grid gap-1 -mt-1 text-sm" aria-label="Password requirements">
      {rules.map((r) => (
        <li
          key={r.text}
          className="flex items-center gap-2"
          style={{ color: r.ok ? "#C1EF62" : "rgba(255,255,255,0.7)" }}
        >
          <span aria-hidden="true">{r.ok ? "✓" : "○"}</span>
          {r.text}
          <span className="sr-only">{r.ok ? "(done)" : "(not yet)"}</span>
        </li>
      ))}
    </ul>
  );
}
