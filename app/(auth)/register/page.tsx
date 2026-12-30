"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/sign-up/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    if (res.ok) {
      router.push("/dashboard");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data?.message || "ثبت‌نام ناموفق");
    }
    setLoading(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4 rounded-xl border p-6">
        <h1 className="text-2xl font-bold text-primary">ثبت‌نام</h1>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <input type="text" placeholder="نام" value={name} onChange={(e) => setName(e.target.value)} required className="w-full rounded-lg border px-3 py-2" />
        <input type="email" placeholder="ایمیل" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full rounded-lg border px-3 py-2" dir="ltr" />
        <input type="password" placeholder="رمز عبور (حداقل 8 کاراکتر)" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} className="w-full rounded-lg border px-3 py-2" dir="ltr" />
        <button type="submit" disabled={loading} className="w-full rounded-lg bg-primary py-2 text-white disabled:opacity-50">
          {loading ? "در حال ثبت‌نام..." : "ثبت‌نام"}
        </button>
        <p className="text-center text-sm">
          حساب دارید؟ <a href="/login" className="text-primary">ورود</a>
        </p>
      </form>
    </main>
  );
}