/**
 * Sign in, claim a seat (sign up with an email code), or reset a password.
 * One screen with steps that slide, so the keyboard never jumps.
 */
import { useEffect, useRef, useState } from "react";
import { Pressable, View, type TextInputInstance } from "react-native";
import Animated, { FadeInDown, FadeOutUp, LinearTransition } from "react-native-reanimated";
import { account, passwordProblem } from "@/lib/live";
import { birthdayProblem } from "@/lib/privacy";
import { AgreeRow, BirthdayField } from "~/ui/consent";
import { supabase } from "@/integrations/supabase/client";
import { holdGate } from "~/lib/gate";
import { CodeBoxes, Field, FormPage, Notice } from "~/ui/form";
import { Button, buzz, ErrorText, SeatMark, T } from "~/ui/kit";
import { C } from "~/ui/theme";

type Step = "email" | "code" | "forgot" | "reset";
const okEmail = (e: string) => /^\S+@\S+\.\S+$/.test(e);

export default function Welcome() {
  const [step, setStep] = useState<Step>("email");
  const [signup, setSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [birthday, setBirthday] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [code, setCode] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);
  const pass = useRef<TextInputInstance>(null);
  const conf = useRef<TextInputInstance>(null);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);
  // Leaving this screen for good always lifts the reset hold.
  useEffect(() => () => holdGate(false), []);

  const go = (s: Step) => {
    setError(null);
    setStep(s);
  };
  const act = async (fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      buzz("heavy");
      setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  };
  const mail = () => email.trim().toLowerCase();

  const submit = () =>
    act(async () => {
      if (!okEmail(mail())) throw new Error("Enter a valid email address.");
      if (signup) {
        if (password.length < 8) throw new Error("Use at least 8 characters for your password.");
        if (password !== confirm) throw new Error("Those passwords don’t match yet.");
        const tooYoung = birthdayProblem(birthday);
        if (tooYoung) throw new Error(tooYoung);
        if (!agreed) throw new Error("Tick the box to agree to the privacy notice.");
        const { needsCode } = await account.signUp(mail(), password, birthday);
        if (needsCode) {
          setCode("");
          setNotice("We emailed you a 6-digit code. Enter it to claim your seat.");
          setResendIn(45);
          go("code");
        }
        return;
      }
      if (!password) throw new Error("Enter your password.");
      const { error } = await supabase.auth.signInWithPassword({ email: mail(), password });
      if (error)
        throw new Error(
          /invalid login credentials/i.test(error.message)
            ? "That email and password don’t match. Check them or reset your password."
            : error.message,
        );
      buzz("success");
    });

  const verify = (token = code) =>
    act(async () => {
      if (token.length !== 6) throw new Error("Enter the 6-digit code from the email.");
      await account.verifyCode(mail(), token);
      buzz("success");
    });

  const sendReset = () =>
    act(async () => {
      if (!okEmail(mail())) throw new Error("Enter the email address on your account.");
      const { error } = await supabase.auth.resetPasswordForEmail(mail(), {
        redirectTo: "https://the25.world/reset-password",
      });
      if (error) throw new Error(passwordProblem(error.message));
      setResetSent(true);
      setCode("");
      setResendIn(45);
      setNotice("If an account uses that email, we've sent a 6-digit code. Check your inbox and spam folder.");
    });

  const verifyReset = (token = code) =>
    act(async () => {
      holdGate(true);
      const { error } = await supabase.auth.verifyOtp({ email: mail(), token: token.trim(), type: "recovery" });
      if (error) {
        holdGate(false);
        throw new Error(
          /expired|invalid/i.test(error.message) ? "That code didn't work. Check it, or send a new one." : error.message,
        );
      }
      setNotice(null);
      setPassword("");
      setConfirm("");
      go("reset");
    });

  const saveNew = () =>
    act(async () => {
      if (password.length < 8) throw new Error("Use at least 8 characters for your password.");
      if (password !== confirm) throw new Error("Those passwords don’t match yet.");
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw new Error(passwordProblem(error.message));
      buzz("success");
      holdGate(false);
    });

  const resend = () =>
    act(async () => {
      if (step === "code") await account.resendSignupCode(mail());
      else await sendReset();
      setResendIn(45);
      setNotice("We sent a new code. Check your inbox and spam folder.");
    });

  const enter = FadeInDown.duration(380).springify().damping(18);
  return (
    <FormPage>
      <Animated.View entering={FadeInDown.duration(500)} style={{ marginTop: 16, marginBottom: 8 }}>
        <SeatMark size={104} />
      </Animated.View>

      {step === "email" && (
        <Animated.View key={signup ? "up" : "in"} entering={enter} exiting={FadeOutUp.duration(160)} style={{ gap: 14 }}>
          <T weight="chalk" size={40} style={{ lineHeight: 46 }}>
            Claim your <T weight="chalk" size={40} color={C.lime}>seat.</T>
          </T>
          <T color={C.ink2} style={{ lineHeight: 22 }}>
            {signup ? "A little corner of the internet, just for your people." : "Your people are right where you left them."}
          </T>
          <Field
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            autoComplete="email"
            textContentType={signup ? "username" : "emailAddress"}
            returnKeyType="next"
            onSubmitEditing={() => pass.current?.focus()}
            accessibilityLabel="Email"
          />
          <Field
            ref={pass}
            placeholder={signup ? "Create a password (8+ characters)" : "Password"}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete={signup ? "new-password" : "current-password"}
            textContentType={signup ? "newPassword" : "password"}
            returnKeyType={signup ? "next" : "go"}
            onSubmitEditing={() => (signup ? conf.current?.focus() : void submit())}
            accessibilityLabel="Password"
          />
          {signup && (
            <Animated.View entering={enter} layout={LinearTransition}>
              <Field
                ref={conf}
                placeholder="Confirm your password"
                value={confirm}
                onChangeText={setConfirm}
                secureTextEntry
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="go"
                onSubmitEditing={() => void submit()}
                accessibilityLabel="Confirm password"
              />
            </Animated.View>
          )}
          {signup && (
            <Animated.View entering={enter} layout={LinearTransition} style={{ gap: 16 }}>
              <BirthdayField value={birthday} onChange={setBirthday} />
              <AgreeRow value={agreed} onChange={setAgreed} />
            </Animated.View>
          )}
          <ErrorText>{error}</ErrorText>
          <Button
            title={busy ? (signup ? "Creating your seat…" : "Signing in…") : signup ? "Create account" : "Sign in"}
            busy={busy}
            onPress={() => void submit()}
          />
          {!signup && (
            <Pressable onPress={() => go("forgot")} hitSlop={10} style={{ alignSelf: "center" }}>
              <T size={14} weight="semibold" color={C.ink2}>
                Forgot password?
              </T>
            </Pressable>
          )}
          <View style={{ flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 8 }}>
            <T size={14} color={C.ink2}>
              {signup ? "Already have a seat?" : "New around here?"}
            </T>
            <Pressable
              hitSlop={10}
              onPress={() => {
                buzz("select");
                setError(null);
                setSignup((v) => !v);
              }}
            >
              <T size={14} weight="bold" color={C.lime}>
                {signup ? "Sign in" : "Create an account"}
              </T>
            </Pressable>
          </View>
        </Animated.View>
      )}

      {(step === "code" || (step === "forgot" && resetSent)) && (
        <Animated.View key="code" entering={enter} exiting={FadeOutUp.duration(160)} style={{ gap: 16 }}>
          <T weight="chalk" size={36}>
            Check your email
          </T>
          <Notice>{notice}</Notice>
          <T color={C.ink2}>Sent to {mail()}</T>
          <CodeBoxes
            value={code}
            onChange={setCode}
            onDone={(v) => void (step === "code" ? verify(v) : verifyReset(v))}
          />
          <ErrorText>{error}</ErrorText>
          <Button
            title={busy ? "Checking…" : "Continue"}
            busy={busy}
            disabled={code.length !== 6}
            onPress={() => void (step === "code" ? verify() : verifyReset())}
          />
          <Pressable onPress={resendIn > 0 ? undefined : () => void resend()} style={{ alignSelf: "center" }} hitSlop={10}>
            <T size={14} weight="semibold" color={resendIn > 0 ? C.ink2 : C.lime}>
              {resendIn > 0 ? `Send a new code in ${resendIn}s` : "Send a new code"}
            </T>
          </Pressable>
          <Back
            onPress={() => {
              setResetSent(false);
              setNotice(null);
              go("email");
            }}
          />
        </Animated.View>
      )}

      {step === "forgot" && !resetSent && (
        <Animated.View key="forgot" entering={enter} exiting={FadeOutUp.duration(160)} style={{ gap: 14 }}>
          <T weight="chalk" size={36}>
            Reset password
          </T>
          <T color={C.ink2}>We’ll email you a 6-digit code.</T>
          <Field
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            autoComplete="email"
            returnKeyType="send"
            onSubmitEditing={() => void sendReset()}
          />
          <ErrorText>{error}</ErrorText>
          <Button title={busy ? "Sending…" : "Send reset code"} busy={busy} onPress={() => void sendReset()} />
          <Back onPress={() => go("email")} />
        </Animated.View>
      )}

      {step === "reset" && (
        <Animated.View key="reset" entering={enter} style={{ gap: 14 }}>
          <T weight="chalk" size={36}>
            New password
          </T>
          <Field
            placeholder="New password (8+ characters)"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="new-password"
            textContentType="newPassword"
            autoFocus
          />
          <Field
            placeholder="Confirm new password"
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="go"
            onSubmitEditing={() => void saveNew()}
          />
          <ErrorText>{error}</ErrorText>
          <Button title={busy ? "Saving…" : "Save new password"} busy={busy} onPress={() => void saveNew()} />
        </Animated.View>
      )}

      <View style={{ flex: 1 }} />
      <T size={12} center color="rgba(245,241,250,0.6)">
        Everyone else is noise.
      </T>
    </FormPage>
  );
}

function Back({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={10} style={{ alignSelf: "center", padding: 6 }}>
      <T size={14} weight="semibold" color={C.ink2}>
        ← Back
      </T>
    </Pressable>
  );
}
