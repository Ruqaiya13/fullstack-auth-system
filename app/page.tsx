import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center bg-white text-black px-6">
      <div className="flex flex-col items-center text-center gap-8">
        <h1 className="text-5xl sm:text-6xl font-bold tracking-tight">
          Welcome
        </h1>

        <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
          <Link
            href="/login"
            className="w-full sm:w-auto inline-flex items-center justify-center rounded-lg bg-black hover:bg-neutral-800 px-8 py-3 text-sm font-medium text-white transition-colors"
          >
            Log In
          </Link>

          <Link
            href="/signup"
            className="w-full sm:w-auto inline-flex items-center justify-center rounded-lg border border-black bg-white hover:bg-neutral-100 px-8 py-3 text-sm font-medium text-black transition-colors"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </main>
  );
}
