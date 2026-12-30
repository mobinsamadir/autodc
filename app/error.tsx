"use client";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
      <h2 className="text-2xl font-bold text-primary">خطایی رخ داد</h2>
      <p className="text-foreground/60">{error.message}</p>
      <button onClick={reset} className="rounded-lg bg-primary px-6 py-3 text-white">
        تلاش مجدد
      </button>
    </div>
  );
}