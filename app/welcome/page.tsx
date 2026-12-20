"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { ref, get, child } from "firebase/database";
import { auth, db } from "@/lib/firebase";

function getFirstName(fullName?: string | null, email?: string | null): string {
  const cleaned = fullName?.trim();
  if (cleaned) {
    return cleaned.split(/\s+/)[0];
  }
  if (email) {
    return email.split("@")[0];
  }
  return "User";
}

export default function WelcomePage() {
  const router = useRouter();
  const [firstName, setFirstName] = useState<string>("");
  const [checking, setChecking] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.replace("/login");
        return;
      }

      let resolvedName = user.displayName;

      if (!resolvedName) {
        try {
          const snap = await get(child(ref(db), `users/${user.uid}/name`));
          if (snap.exists()) {
            resolvedName = String(snap.val());
          }
        } catch {
          // نكتفي بالرجوع إلى الإيميل أو القيمة الافتراضية
        }
      }

      setFirstName(getFirstName(resolvedName, user.email));
      setChecking(false);
    });

    return () => unsubscribe();
  }, [router]);

  const handleLogout = async () => {
    await signOut(auth);
    router.replace("/login");
  };

  if (checking) {
    return (
      <main className="min-h-screen w-full flex items-center justify-center bg-white text-black px-6">
        <p className="text-sm text-neutral-600">Loading...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center bg-white text-black px-6 gap-6">
      <h1 className="text-5xl sm:text-6xl font-bold tracking-tight text-center">
        Welcome, {firstName}
      </h1>

      <button
        type="button"
        onClick={handleLogout}
        className="rounded-lg border border-black bg-white hover:bg-neutral-100 px-6 py-2.5 text-sm font-medium text-black transition-colors"
      >
        Log Out
      </button>
    </main>
  );
}
