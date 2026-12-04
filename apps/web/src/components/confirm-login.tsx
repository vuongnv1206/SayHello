"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { card, ghost, primary } from "@/components/couple-styles";

// Liên kết trong email dẫn về đây kèm token ở phần # (không bao giờ tới máy chủ). Trang này chuyển token cho
// máy chủ đặt cookie httpOnly, rồi xoá token khỏi thanh địa chỉ.
export function ConfirmLogin() {
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    history.replaceState(null, "", window.location.pathname);
    const access = params.get("access_token");
    const refresh = params.get("refresh_token");
    if (!access || !refresh) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- phụ thuộc vào đường dẫn, chỉ đọc được ở trình duyệt
      setError(params.get("error_description") ? "Liên kết đã hết hạn hoặc đã dùng rồi." : "Đường dẫn này không có thông tin đăng nhập.");
      return;
    }
    fetch("/api/dang-nhap/phien/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ access_token: access, refresh_token: refresh, expires_in: Number(params.get("expires_in")) || 3600 }),
    })
      .then(async (response) => {
        if (response.ok) {
          let next = "/quan-ly/";
          try {
            if (window.sessionStorage.getItem("sayhello:chon-mau")) next = "/tao-thiep/";
          } catch { /* bỏ qua nếu trình duyệt chặn storage */ }
          return window.location.replace(next);
        }
        setError((await response.json().catch(() => ({}))).error || "Chưa xác nhận được, bạn thử lại");
      })
      .catch(() => setError("Chưa xác nhận được, bạn kiểm tra mạng rồi thử lại"));
  }, []);

  if (!error) {
    return (
      <div className={`${card} flex flex-col items-center py-10 text-center`} role="status">
        <div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl border border-[#D9A86C]/30 bg-[#D9A86C]/10 text-[#D9A86C]">
          <span aria-hidden="true" className="h-6 w-6 animate-spin rounded-full border-2 border-[#D9A86C]/30 border-t-[#D9A86C]" />
        </div>
        <p className="font-[family-name:var(--font-serif)] text-[26px] leading-tight text-[#F4EDE1]">Đang xác thực tài khoản</p>
        <p className="mt-2 text-[15px] text-[#C9BCA6]">Đang đưa bạn vào trang quản lý...</p>
      </div>
    );
  }

  return (
    <div className={card} role="alert">
      <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#F0A08A]/30 bg-[#F0A08A]/10 text-[#F0A08A]">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
          <path d="M12 8V12.5M12 16H12.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>
      <h2 className="font-[family-name:var(--font-serif)] text-[28px] leading-tight text-[#F4EDE1]">
        Không thể xác nhận liên kết
      </h2>
      <p className="mt-2.5 rounded-xl border border-[#F0A08A]/25 bg-[#F0A08A]/8 px-4 py-3 text-[15px] leading-relaxed text-[#F0A08A]">
        {error}
      </p>
      <p className="mt-3 text-[14px] leading-relaxed text-[#A89B86]">
        Mỗi liên kết đăng nhập chỉ dùng được một lần và có thời hạn ngắn. Bạn có thể yêu cầu gửi lại liên kết mới qua email.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <a href="/dang-nhap/" className={primary}>Xin liên kết mới</a>
        <Link href="/" className={ghost}>Về trang chủ</Link>
      </div>
    </div>
  );
}
