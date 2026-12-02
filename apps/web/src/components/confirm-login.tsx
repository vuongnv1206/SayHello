"use client";
import { useEffect, useState } from "react";
import { card, ghost } from "@/components/couple-styles";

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
        if (response.ok) return window.location.replace("/quan-ly/");
        setError((await response.json().catch(() => ({}))).error || "Chưa xác nhận được, bạn thử lại");
      })
      .catch(() => setError("Chưa xác nhận được, bạn kiểm tra mạng rồi thử lại"));
  }, []);

  if (!error) {
    return (
      <div className={card} role="status">
        <p className="text-[17px] text-[#C9BCA6]">Đang đưa bạn vào trang quản lý...</p>
      </div>
    );
  }
  return (
    <div className={card} role="alert">
      <p className="text-[17px] leading-relaxed text-[#F0A08A]">{error}</p>
      <a href="/dang-nhap/" className={`${ghost} mt-5`}>Xin liên kết mới</a>
    </div>
  );
}
