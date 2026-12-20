"use client";

import { useState, useEffect, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { ref, get, child } from "firebase/database";
import { auth, db } from "@/lib/firebase";

export default function LoginPage() {
  const router = useRouter();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [identifierError, setIdentifierError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const resetForm = () => {
    setIdentifier("");
    setPassword("");
    setIdentifierError("");
    setPasswordError("");
    setError("");
    setShowPassword(false);
  };

  useEffect(() => {
    resetForm();
    window.addEventListener("pageshow", resetForm);
    return () => window.removeEventListener("pageshow", resetForm);
  }, []);

  const resolveEmail = async (input: string): Promise<string | null> => {
    const trimmed = input.trim();
    if (!trimmed) return null;

    if (trimmed.includes("@")) {
      return trimmed.toLowerCase();
    }

    const normalizedUsername = trimmed.toLowerCase();
    const dbRef = ref(db);
    const uidSnap = await get(child(dbRef, `usernames/${normalizedUsername}`));
    if (!uidSnap.exists()) return null;

    const uid = uidSnap.val() as string;
    const emailSnap = await get(child(dbRef, `users/${uid}/email`));
    if (!emailSnap.exists()) return null;

    return String(emailSnap.val()).toLowerCase();
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setIdentifierError("");
    setPasswordError("");

    let hasFieldError = false;
    if (!identifier.trim()) {
      setIdentifierError("Please enter your email or username.");
      hasFieldError = true;
    }
    if (!password) {
      setPasswordError("Please enter your password.");
      hasFieldError = true;
    }
    if (hasFieldError) return;

    setLoading(true);
    try {
      const email = await resolveEmail(identifier);
      if (!email) {
        setError("Invalid email/username or password.");
        return;
      }

      await signInWithEmailAndPassword(auth, email, password);
      resetForm();
      router.replace("/welcome");
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (
        code === "auth/invalid-credential" ||
        code === "auth/user-not-found" ||
        code === "auth/wrong-password"
      ) {
        setError("Invalid email/username or password.");
      } else if (code === "auth/too-many-requests") {
        setError("Too many attempts. Please try again later.");
      } else {
        setError("Could not sign in. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen w-full flex bg-white text-black">
      <form
        onSubmit={handleSubmit}
        noValidate
        autoComplete="off"
        className="w-full min-h-screen flex flex-col justify-center gap-5 bg-white px-6 py-10 sm:px-10 lg:px-16"
      >
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight">Log In</h1>
          <p className="text-sm text-neutral-600">
            Sign in using your email or username and password.
          </p>
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 border border-red-600 px-4 py-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-sm mb-1.5 font-medium">
              Email or Username
            </label>
            <input
              type="text"
              autoComplete="off"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                setIdentifierError("");
                setError("");
              }}
              placeholder="name@example.com or username"
              className={`w-full rounded-lg bg-white border px-3.5 py-2.5 text-sm text-black placeholder:text-neutral-400 focus:outline-none ${
                identifierError || error
                  ? "border-red-600 focus:border-red-600"
                  : "border-neutral-300 focus:border-black"
              }`}
            />
            {identifierError && (
              <p className="text-xs text-red-600 font-medium mt-1">
                {identifierError}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm mb-1.5 font-medium">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setPasswordError("");
                  setError("");
                }}
                className={`w-full rounded-lg bg-white border pr-16 pl-3.5 py-2.5 text-sm text-black focus:outline-none ${
                  passwordError || error
                    ? "border-red-600 focus:border-red-600"
                    : "border-neutral-300 focus:border-black"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-3 text-xs font-medium text-neutral-600 hover:text-black"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            {passwordError && (
              <p className="text-xs text-red-600 font-medium mt-1">
                {passwordError}
              </p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-black hover:bg-neutral-800 disabled:opacity-50 py-3 text-sm font-medium text-white transition-colors"
        >
          {loading ? "Signing in..." : "Log In"}
        </button>

        <p className="text-sm text-neutral-600 text-center">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="text-black font-medium underline">
            Sign up
          </Link>
        </p>
      </form>
    </main>
  );
}
