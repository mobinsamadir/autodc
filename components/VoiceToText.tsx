"use client";
import { useState, useCallback } from "react";

// Persian voice-to-text. Uses Web Speech API as baseline.
// tinyasr WASM can be lazy-loaded here for offline/privacy mode.
export default function VoiceToText({ onResult }: { onResult: (text: string) => void }) {
  const [listening, setListening] = useState(false);
  const [supported] = useState(() => typeof window !== "undefined" && ("webkitSpeechRecognition" in window || "SpeechRecognition" in window));

  const start = useCallback(() => {
    if (!supported) return;
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec = new SR();
    rec.lang = "fa-IR";
    rec.interimResults = false;
    rec.onresult = (e: any) => {
      const text = e.results[0][0].transcript;
      onResult(text);
    };
    rec.onend = () => setListening(false);
    rec.start();
    setListening(true);
  }, [supported, onResult]);

  if (!supported) return <p className="text-xs text-foreground/50">مرورگر شما از تشخیص گفتار پشتیبانی نمی‌کند.</p>;

  return (
    <button
      type="button"
      onClick={start}
      disabled={listening}
      className="rounded-lg border px-3 py-2 text-sm hover:bg-primary/10 disabled:opacity-50"
    >
      {listening ? "در حال شنیدن..." : "🎤 گفتار به متن"}
    </button>
  );
}