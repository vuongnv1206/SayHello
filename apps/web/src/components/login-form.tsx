"use client";
import { useState } from "react";
import { card, fieldGroup, ghost, label, primary } from "@/components/couple-styles";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState("sending");
    setError("");
    try {
      const response = await fetch("/api/dang-nhap/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Chưa gửi được, bạn thử lại");
      setState("sent");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chưa gửi được, bạn thử lại");
      setState("idle");
    }
  }

  if (state === "sent") {
    return (
      <div className={card} role="status">
        <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#D9A86C]/30 bg-[#D9A86C]/12 text-[#D9A86C]">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6">
            <rect x="3" y="5" width="18" height="14" rx="3" stroke="currentColor" strokeWidth="1.6" />
            <path d="M4.5 7L12 12.5L19.5 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <p className="font-[family-name:var(--font-serif)] text-[30px] leading-tight text-[#D9A86C]">Đã gửi liên kết đăng nhập</p>
        <p className="mt-3 text-[16px] leading-relaxed text-[#C9BCA6]">
          Bạn mở email <b className="font-medium text-[#F4EDE1] [overflow-wrap:anywhere]">{email}</b> và bấm vào liên kết trong thư để vào trang quản lý. Chưa thấy thư thì xem thêm trong mục thư rác.
        </p>
        <button type="button" onClick={() => setState("idle")} className={`${ghost} mt-6`}>
          Gửi tới email khác
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className={card}>
      <label htmlFor="email" className={label}>Email của bạn</label>
      <div className={fieldGroup}>
        <span aria-hidden="true" className="pl-4 text-[#9F917C]">
          <svg viewBox="0 0 20 20" fill="none" className="h-[18px] w-[18px]">
            <rect x="2.5" y="4.5" width="15" height="11" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M3.5 6L10 10.75L16.5 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          maxLength={254}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="ten@email.com"
          className="min-h-[46px] w-full bg-transparent px-3 pr-4 text-[16px] text-[#F4EDE1] placeholder:text-[#8A7D6B] focus:outline-none"
        />
      </div>
      <div className="mt-3.5 flex items-start gap-2.5 rounded-xl border border-[#F4EDE1]/8 bg-white/[0.02] px-3.5 py-2.5 text-[13px] leading-relaxed text-[#A89B86]">
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="mt-0.5 h-4 w-4 shrink-0 text-[#D9A86C]">
          <path d="M8 1.5L13 3.5V7.5C13 10.9 10.9 13.7 8 14.5C5.1 13.7 3 10.9 3 7.5V3.5L8 1.5Z" stroke="currentColor" strokeWidth="1.4" />
          <path d="M6 8L7.4 9.4L10.3 6.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span>Không cần mật khẩu. Chúng tôi gửi một liên kết bảo mật một lần, bạn bấm vào là vào được ngay.</span>
      </div>
      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-[#F0A08A]/30 bg-[#F0A08A]/10 px-4 py-3 text-[14px] text-[#F0A08A]">
          {error}
        </p>
      )}
      <button type="submit" disabled={state === "sending"} className={`${primary} mt-6 w-full`}>
        {state === "sending" ? "Đang gửi liên kết..." : "Gửi liên kết đăng nhập"}
      </button>
    </form>
  );
}
