"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { ref, get, set, child } from "firebase/database";
import { auth, db } from "@/lib/firebase";
import { validateSignUp, SignUpErrors, SignUpInput } from "@/lib/validation";

const emptyForm: SignUpInput = {
  name: "",
  username: "",
  email: "",
  phone: "",
  birthday: "",
  password: "",
  matchPassword: "",
};

export default function SignUpPage() {
  const router = useRouter();

  const [form, setForm] = useState<SignUpInput>(emptyForm);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<SignUpErrors>({});
  const [serverError, setServerError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const resetForm = () => {
    setForm(emptyForm);
    setErrors({});
    setServerError("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  useEffect(() => {
    resetForm();
    window.addEventListener("pageshow", resetForm);
    return () => window.removeEventListener("pageshow", resetForm);
  }, []);

  const handleChange = (field: keyof SignUpInput, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setServerError("");
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError("");

    const { isValid, errors: validationErrors } = validateSignUp(form);
    if (!isValid) {
      setErrors(validationErrors);
      return;
    }

    const normalizedUsername = form.username.trim().toLowerCase();
    const normalizedEmail = form.email.trim().toLowerCase();

    setLoading(true);
    try {
      const usernameSnap = await get(
        child(ref(db), `usernames/${normalizedUsername}`)
      );
      if (usernameSnap.exists()) {
        setErrors({ username: "This username is already taken." });
        setLoading(false);
        return;
      }

      const cred = await createUserWithEmailAndPassword(
        auth,
        normalizedEmail,
        form.password
      );
      const uid = cred.user.uid;

      await set(ref(db, `users/${uid}`), {
        uid,
        name: form.name.trim(),
        username: normalizedUsername,
        email: normalizedEmail,
        phone: form.phone.trim(),
        birthday: form.birthday.trim(),
        createdAt: new Date().toISOString(),
      });

      await set(ref(db, `usernames/${normalizedUsername}`), uid);

      resetForm();
      router.replace("/login");
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === "auth/email-already-in-use") {
        setErrors({ email: "This email is already registered." });
      } else if (code === "auth/weak-password") {
        setErrors({ password: "Password is too weak." });
      } else {
        setServerError(
          "Something went wrong while creating the account. Please try again."
        );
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
          <h1 className="text-3xl font-semibold tracking-tight">
            Create Account
          </h1>
          <p className="text-sm text-neutral-600">
            Fill in your details to set up your account.
          </p>
        </div>

        {serverError && (
          <p className="rounded-lg bg-red-50 border border-red-600 px-4 py-3 text-sm text-red-600">
            {serverError}
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm mb-1.5 font-medium">
              Full Name
            </label>
            <input
              type="text"
              autoComplete="off"
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              className={`w-full rounded-lg bg-white border px-3.5 py-2.5 text-sm text-black focus:outline-none ${
                errors.name
                  ? "border-red-600 focus:border-red-600"
                  : "border-neutral-300 focus:border-black"
              }`}
            />
            {errors.name && (
              <p className="text-xs text-red-600 font-medium mt-1">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm mb-1.5 font-medium">Username</label>
            <input
              type="text"
              autoComplete="off"
              value={form.username}
              onChange={(e) => handleChange("username", e.target.value)}
              className={`w-full rounded-lg bg-white border px-3.5 py-2.5 text-sm text-black focus:outline-none ${
                errors.username
                  ? "border-red-600 focus:border-red-600"
                  : "border-neutral-300 focus:border-black"
              }`}
            />
            {errors.username && (
              <p className="text-xs text-red-600 font-medium mt-1">
                {errors.username}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm mb-1.5 font-medium">Email</label>
            <input
              type="email"
              autoComplete="off"
              value={form.email}
              onChange={(e) => handleChange("email", e.target.value)}
              className={`w-full rounded-lg bg-white border px-3.5 py-2.5 text-sm text-black focus:outline-none ${
                errors.email
                  ? "border-red-600 focus:border-red-600"
                  : "border-neutral-300 focus:border-black"
              }`}
            />
            {errors.email && (
              <p className="text-xs text-red-600 font-medium mt-1">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm mb-1.5 font-medium">Phone</label>
            <input
              type="tel"
              autoComplete="off"
              value={form.phone}
              onChange={(e) => handleChange("phone", e.target.value)}
              className={`w-full rounded-lg bg-white border px-3.5 py-2.5 text-sm text-black focus:outline-none ${
                errors.phone
                  ? "border-red-600 focus:border-red-600"
                  : "border-neutral-300 focus:border-black"
              }`}
            />
            {errors.phone && (
              <p className="text-xs text-red-600 font-medium mt-1">
                {errors.phone}
              </p>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm mb-1.5 font-medium">Birthday</label>
            <input
              type="date"
              autoComplete="off"
              value={form.birthday}
              onChange={(e) => handleChange("birthday", e.target.value)}
              className={`w-full rounded-lg bg-white border px-3.5 py-2.5 text-sm text-black focus:outline-none ${
                errors.birthday
                  ? "border-red-600 focus:border-red-600"
                  : "border-neutral-300 focus:border-black"
              }`}
            />
            {errors.birthday && (
              <p className="text-xs text-red-600 font-medium mt-1">
                {errors.birthday}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm mb-1.5 font-medium">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => handleChange("password", e.target.value)}
                className={`w-full rounded-lg bg-white border pr-16 pl-3.5 py-2.5 text-sm text-black focus:outline-none ${
                  errors.password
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
            {errors.password && (
              <p className="text-xs text-red-600 font-medium mt-1">
                {errors.password}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm mb-1.5 font-medium">
              Confirm Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                value={form.matchPassword}
                onChange={(e) => handleChange("matchPassword", e.target.value)}
                className={`w-full rounded-lg bg-white border pr-16 pl-3.5 py-2.5 text-sm text-black focus:outline-none ${
                  errors.matchPassword
                    ? "border-red-600 focus:border-red-600"
                    : "border-neutral-300 focus:border-black"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="absolute inset-y-0 right-3 text-xs font-medium text-neutral-600 hover:text-black"
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>
            {errors.matchPassword && (
              <p className="text-xs text-red-600 font-medium mt-1">
                {errors.matchPassword}
              </p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-black hover:bg-neutral-800 disabled:opacity-50 py-3 text-sm font-medium text-white transition-colors"
        >
          {loading ? "Creating account..." : "Sign Up"}
        </button>

        <p className="text-sm text-neutral-600 text-center">
          Already have an account?{" "}
          <Link href="/login" className="text-black font-medium underline">
            Log in
          </Link>
        </p>
      </form>
    </main>
  );
}
