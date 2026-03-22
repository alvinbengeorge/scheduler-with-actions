import { Navbar } from "@/components/Navbar";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 relative overflow-hidden">
        {/* Ambient background blur */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-500/20 dark:bg-blue-500/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-8">
          <div className="inline-flex items-center rounded-full border border-blue-200/50 bg-blue-50/50 px-3 py-1 text-sm text-blue-800 dark:border-blue-900/50 dark:bg-blue-950/50 dark:text-blue-300 backdrop-blur-sm">
            <span>✨ The smartest way to manage your time</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-neutral-950 dark:text-white">
            Never forget a <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500 dark:from-blue-400 dark:to-indigo-400">task again.</span>
          </h1>

          <p className="text-xl text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto leading-relaxed">
            A beautifully crafted reminder application that automatically syncs with your Google account. Receive email alerts and organize your schedule effortlessly.
          </p>

          <div className="pt-8">
            <Link
              href="/dashboard"
              className="inline-flex h-12 items-center justify-center rounded-full bg-blue-600 px-8 text-sm font-medium text-white shadow-lg transition-all hover:bg-blue-700 hover:scale-105 hover:shadow-blue-500/25 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              Get Started for Free
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
