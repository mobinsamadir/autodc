"use client";
import { useEffect, useState } from "react";

export default function CookieBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!localStorage.getItem("cookie-consent")) setShow(true);
  }, []);
  if (!show) return null;
  return (
    <div className="fixed bottom-16 left-0 right-0 z-50 mx-auto max-w-2xl rounded-xl border bg-white p-4 shadow-lg md:bottom-4">
      <p className="text-sm text-foreground/80">
        این سایت از کوکی برای بهبود تجربه کاربری استفاده می‌کند.
      </p>
      <div className="mt-3 flex gap-2">
        <button
          onClick={() => { localStorage.setItem("cookie-consent", "1"); setShow(false); }}
          className="rounded-lg bg-primary px-4 py-2 text-sm text-white"
        >
          قبول
        </button>
        <button
          onClick={() => setShow(false)}
          className="rounded-lg border px-4 py-2 text-sm"
        >
          رد
        </button>
      </div>
    </div>
  );
}