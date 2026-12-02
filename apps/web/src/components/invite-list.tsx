"use client";
import { useEffect, useState } from "react";
import { card, ghost, primary } from "@/components/couple-styles";

type Item = {
  slug: string; theme: string; palette: string; published: boolean; rsvp_count: number; wish_count: number;
  content: { groom?: { short?: string }; bride?: { short?: string }; date?: string; events?: { title: string; date: string; venue: string }[] };
};
export type ThemeLabel = { id: string; name: string; poster: string };

const LIMIT = 5;
const when = (iso?: string) =>
  iso ? new Date(iso).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", weekday: "long", day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";

export function InviteList({ themes }: { themes: ThemeLabel[] }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  useEffect(() => {
    fetch("/api/cua-toi/thiep/")
      .then(async (response) => {
        if (response.status === 401) return window.location.replace("/dang-nhap/");
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        setItems(data.items);
        setEmail(data.email);
      })
      .catch((e) => setError(e instanceof Error && e.message ? e.message : "Chưa đọc được danh sách thiệp"));
  }, []);

  async function logout() {
    await fetch("/api/dang-xuat/", { method: "POST" }).catch(() => {});
    window.location.replace("/");
  }

  async function copy(slug: string) {
    const url = `${window.location.origin}/t/${slug}/`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(slug);
      setTimeout(() => setCopied(""), 2500);
    } catch {
      window.prompt("Sao chép đường dẫn thiệp", url);
    }
  }

  if (error) return <p role="alert" className="text-[17px] text-[#F0A08A]">{error}</p>;
  if (!items) return <p role="status" className="text-[17px] text-[#C9BCA6]">Đang tải...</p>;

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 text-[15px] text-[#A89B86]">
        <span>Đang đăng nhập: <b className="font-medium text-[#E9DFCD] [overflow-wrap:anywhere]">{email}</b></span>
        <button type="button" onClick={logout} className="min-h-[44px] px-1 underline underline-offset-4 hover:text-[#F4EDE1]">Đăng xuất</button>
      </div>

      {items.length === 0 ? (
        <div className={`${card} text-center`}>
          <p className="font-[family-name:var(--font-serif)] text-[30px] leading-tight">Bạn chưa có thiệp nào</p>
          <p className="mx-auto mt-3 max-w-md text-[17px] text-[#C9BCA6]">Chọn mẫu, điền tên và ngày cưới là có ngay đường dẫn để gửi khách.</p>
          <a href="/tao-thiep/" className={`${primary} mt-6`}>Tạo thiệp đầu tiên</a>
        </div>
      ) : (
        <>
          <ul className="flex flex-col gap-5">
            {items.map((item) => {
              const theme = themes.find((t) => t.id === item.theme);
              const pair = `${item.content.groom?.short || ""} & ${item.content.bride?.short || ""}`;
              return (
                <li key={item.slug} className={`${card} flex gap-4 sm:gap-6`}>
                  {theme && (
                    // eslint-disable-next-line @next/next/no-img-element -- ảnh chụp sẵn của mẫu
                    <img src={theme.poster} alt="" width={600} height={1233} loading="lazy" className="aspect-[600/1233] w-[84px] shrink-0 self-start rounded-xl object-cover object-top sm:w-[112px]" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h2 className="font-[family-name:var(--font-serif)] text-[28px] font-medium leading-tight [overflow-wrap:anywhere]">{pair}</h2>
                      <span className={`rounded-full px-3 py-0.5 text-[13px] ${item.published ? "bg-[#D9A86C]/15 text-[#D9A86C]" : "bg-white/10 text-[#C9BCA6]"}`}>
                        {item.published ? "Đã công khai" : "Chưa công khai"}
                      </span>
                    </div>
                    <p className="mt-1 text-[15px] text-[#A89B86]">Mẫu {theme?.name || item.theme} · {when(item.content.date)}</p>
                    <p className="mt-1 text-[15px] text-[#C9BCA6]">{item.rsvp_count} xác nhận · {item.wish_count} lời chúc</p>
                    <p className="mt-1 text-[14px] text-[#A89B86] [overflow-wrap:anywhere]">/t/{item.slug}/</p>
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <a href={`/t/${item.slug}/`} className={primary.replace("min-h-[52px]", "min-h-[44px]").replace("px-8", "px-6")}>{item.published ? "Mở thiệp" : "Xem thử"}</a>
                      <a href={`/quan-ly/${encodeURIComponent(item.slug)}/`} className={ghost}>Xem khách ({item.rsvp_count} hồi âm, {item.wish_count} lời chúc)</a>
                      <a href={`/tao-thiep/?sua=${encodeURIComponent(item.slug)}`} className={ghost}>Sửa nội dung</a>
                      <button type="button" onClick={() => copy(item.slug)} className={ghost}>{copied === item.slug ? "Đã chép" : "Chép đường dẫn"}</button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          {items.length < LIMIT ? (
            <a href="/tao-thiep/" className={`${ghost} mt-8`}>+ Tạo thêm thiệp</a>
          ) : (
            <p className="mt-8 text-[15px] text-[#A89B86]">Bạn đã tạo đủ {LIMIT} thiệp, mức tối đa của mỗi tài khoản.</p>
          )}
        </>
      )}
    </>
  );
}
