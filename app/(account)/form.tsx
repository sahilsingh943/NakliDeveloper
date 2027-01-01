"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { accountsReady, explain, logIn, logInWithGoogle, sendReset, setPassword, signUp, useAccount } from "../lib/account.ts";

const words = {
  login: {
    title: "Welcome back",
    text: "Your list, your notes and your place in every video are waiting.",
    button: "Log in",
  },
  signup: {
    title: "Create your account",
    text: "It is free. My List, your notes and your place in every video follow you to any device.",
    button: "Create account",
  },
  reset: {
    title: "Forgot your password?",
    text: "Enter your email and we will send you a link to set a new one.",
    button: "Email me the link",
  },
  renew: {
    title: "Set a new password",
    text: "Use it the next time you log in.",
    button: "Save password",
  },
};

export function AccountForm({ page }: { page: "login" | "signup" | "reset" }) {
  const router = useRouter();
  const user = useAccount();
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [sentTo, setSentTo] = useState("");

  // The link in the reset email signs the person in, so here they only choose the new password.
  const mode = page === "reset" && user ? "renew" : page;
  const { title, text, button } = words[mode];

  useEffect(() => {
    if (user && page !== "reset") router.replace("/browse");
  }, [user, page, router]);

  // An email link that no longer works, and a Google login that was cancelled, come back with the reason in the address.
  useEffect(() => {
    const reason = new URLSearchParams(location.hash.slice(1) || location.search);
    if (!reason.has("error")) return;
    setProblem(
      reason.get("error_code") === "otp_expired"
        ? "That link has expired or was already used. Log in, or ask for a new one."
        : "Google login did not finish. Try again, or use your email.",
    );
  }, []);

  useEffect(() => {
    if (!accountsReady) setProblem("Accounts are not switched on yet. Everything you save stays in this browser.");
  }, []);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const [name, email, password] = ["name", "email", "password"].map((k) => String(form.get(k) ?? ""));
    setBusy(true);
    setProblem("");
    const { error, data } =
      mode === "login"
        ? await logIn(email.trim(), password)
        : mode === "signup"
          ? await signUp(name.trim(), email.trim(), password)
          : mode === "reset"
            ? await sendReset(email.trim())
            : await setPassword(password);
    setBusy(false);
    if (error) setProblem(explain(error));
    else if (mode === "renew") router.replace("/browse");
    else if (mode === "reset" || (data && "session" in data && !data.session)) setSentTo(email.trim());
  };

  const google = async () => {
    setBusy(true);
    setProblem((await logInWithGoogle()) ?? "");
    setBusy(false);
  };

  if (sentTo) {
    return (
      <div role="status">
        <h1>Check your email</h1>
        <p>
          We sent a link to <b>{sentTo}</b>.{" "}
          {page === "signup" ? "Open it to finish your account." : "Open it to set a new password."}
        </p>
        <p>
          Nothing there after a few minutes? Look in spam
          {page === "signup" ? (
            <>
              , or <Link href="/login">log in</Link> if you already have an account.
            </>
          ) : (
            " and check that you typed the right address."
          )}
        </p>
      </div>
    );
  }

  return (
    <>
      <h1>{title}</h1>
      <p>{text}</p>
      {(mode === "login" || mode === "signup") && (
        <div className="google">
          <button className="button plain" onClick={google} disabled={busy || !accountsReady}>
            <GoogleLogo />
            Continue with Google
          </button>
          <p>We look at the channels you follow and the videos you liked on YouTube, to show you their tech videos. We cannot change anything there.</p>
          <span>or</span>
        </div>
      )}
      <form onSubmit={submit}>
        {mode === "signup" && (
          <label>
            Name
            <input name="name" autoComplete="name" required maxLength={80} />
          </label>
        )}
        {mode !== "renew" && (
          <label>
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>
        )}
        {mode !== "reset" && (
          <div className="password">
            <label htmlFor="password">{mode === "renew" ? "New password" : "Password"}</label>
            <input
              id="password"
              name="password"
              type={visible ? "text" : "password"}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              minLength={mode === "login" ? undefined : 8}
              aria-describedby={mode === "login" ? undefined : "password-rule"}
              required
            />
            <button type="button" aria-controls="password" aria-pressed={visible} onClick={() => setVisible(!visible)}>
              {visible ? "Hide" : "Show"}
            </button>
            {mode !== "login" && <span id="password-rule">At least 8 characters.</span>}
          </div>
        )}
        <p className="problem" role="alert">
          {problem}
        </p>
        <button className="button primary" disabled={busy || !accountsReady}>
          {busy ? "One moment…" : button}
        </button>
      </form>
      {mode === "login" && (
        <p>
          <Link href="/reset">Forgot your password?</Link>
          <br />
          New here? <Link href="/signup">Create an account</Link>
        </p>
      )}
      {mode === "signup" && (
        <p>
          Already have an account? <Link href="/login">Log in</Link>
        </p>
      )}
      {mode === "reset" && (
        <p>
          Remembered it? <Link href="/login">Log in</Link>
        </p>
      )}
    </>
  );
}

/** Google's own logo, in the colours its rules ask for. */
const GoogleLogo = () => (
  <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);
