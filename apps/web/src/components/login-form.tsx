"use client";
import { useState } from "react";
import { card, field, label, primary } from "@/components/couple-styles";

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
        <p className="font-[family-name:var(--font-serif)] text-[30px] leading-tight text-[#D9A86C]">Đã gửi liên kết đăng nhập</p>
        <p className="mt-3 text-[17px] leading-relaxed text-[#C9BCA6]">
          Bạn mở email <b className="font-medium text-[#F4EDE1] [overflow-wrap:anywhere]">{email}</b> và bấm vào liên kết trong thư để vào trang quản lý. Chưa thấy thư thì xem thêm trong mục thư rác.
        </p>
        <button type="button" onClick={() => setState("idle")} className="mt-5 min-h-[44px] text-[15px] text-[#A89B86] underline underline-offset-4 hover:text-[#F4EDE1]">
          Gửi tới email khác
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className={card}>
      <label htmlFor="email" className={label}>Email của bạn</label>
      <input
        id="email" name="email" type="email" inputMode="email" autoComplete="email" required maxLength={254}
        value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ten@email.com" className={field}
      />
      <p className="mt-3 text-[14px] leading-relaxed text-[#A89B86]">Không cần mật khẩu. Chúng tôi gửi một liên kết, bạn bấm vào là vào được.</p>
      {error && <p role="alert" className="mt-4 text-[15px] text-[#F0A08A]">{error}</p>}
      <button type="submit" disabled={state === "sending"} className={`${primary} mt-6 w-full`}>
        {state === "sending" ? "Đang gửi..." : "Gửi liên kết đăng nhập"}
      </button>
    </form>
  );
}
