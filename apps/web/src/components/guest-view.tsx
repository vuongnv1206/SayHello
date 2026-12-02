"use client";
import { useEffect, useMemo, useState } from "react";
import { card, field, ghost } from "@/components/couple-styles";
import { formatTime, summarize, type GuestData, type Rsvp } from "@/lib/guests";
import Link from "next/link";
import { useParams } from "next/navigation";

type Filter = "all" | "yes" | "no";
const FILTERS: [Filter, string][] = [["all", "Tất cả"], ["yes", "Đến"], ["no", "Không đến"]];

const fold = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").toLowerCase();

function Status({ yes }: { yes: boolean }) {
  return (
    <span className={`inline-block rounded-full px-3 py-0.5 text-[13px] ${yes ? "bg-[#D9A86C]/15 text-[#D9A86C]" : "bg-white/10 text-[#C9BCA6]"}`}>
      {yes ? "Đến" : "Không đến"}
    </span>
  );
}

export function GuestView() {
  const slug = String(useParams<{ slug: string }>().slug || "");
  const api = `/api/cua-toi/thiep/${encodeURIComponent(slug)}`;
  const [data, setData] = useState<GuestData | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    fetch(`${api}/khach/`)
      .then(async (response) => {
        if (response.status === 401) return window.location.replace("/dang-nhap/");
        const body = await response.json();
        if (!response.ok) throw new Error(body.error);
        setData(body);
      })
      .catch((e) => setError(e instanceof Error && e.message ? e.message : "Chưa đọc được danh sách khách"));
  }, [api]);

  const stats = useMemo(() => (data ? summarize(data) : null), [data]);
  const shown = useMemo<Rsvp[]>(() => {
    if (!data) return [];
    const needle = fold(query.trim());
    return data.rsvps.filter((r) => (filter === "all" || r.attending === (filter === "yes")) && (!needle || fold(r.name).includes(needle)));
  }, [data, query, filter]);

  async function toggle(id: number, hidden: boolean) {
    setBusy(id);
    setNotice("");
    try {
      const response = await fetch(`${api}/loi-chuc/`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, hidden }) });
      if (!response.ok) throw new Error((await response.json().catch(() => ({}))).error);
      setData((current) => current && { ...current, wishes: current.wishes.map((w) => (w.id === id ? { ...w, hidden } : w)) });
    } catch (e) {
      setNotice(e instanceof Error && e.message ? e.message : "Chưa lưu được, bạn thử lại");
    } finally {
      setBusy(null);
    }
  }

  const back = (
    <Link href="/quan-ly/" className="mb-6 inline-flex min-h-[44px] items-center text-[15px] text-[#C9BCA6] underline underline-offset-4 hover:text-[#F4EDE1]">← Thiệp của tôi</Link>
  );

  if (error) return <>{back}<p role="alert" className="text-[17px] text-[#F0A08A]">{error}</p></>;
  if (!data || !stats) return <p role="status" className="text-[17px] text-[#C9BCA6]">Đang tải...</p>;

  const numbers: [string, number][] = [["Người xác nhận đến", stats.coming], ["Người từ chối", stats.declined], ["Tổng khách dự kiến", stats.people], ["Lời chúc", stats.wishes]];

  return (
    <>
      {back}
      <p className="-mt-3 mb-8 text-[15px] text-[#A89B86] [overflow-wrap:anywhere]">Thiệp /t/{slug}/</p>

      <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" aria-label="Tóm tắt">
        {numbers.map(([name, value]) => (
          <div key={name} className={`${card} !p-4 sm:!p-5`}>
            <dd className="font-[family-name:var(--font-serif)] text-[40px] font-medium leading-none text-[#D9A86C] [font-variant-numeric:lining-nums]">{value}</dd>
            <dt className="mt-2 text-[14px] text-[#C9BCA6]">{name}</dt>
          </div>
        ))}
      </dl>

      <section className="mt-12" aria-labelledby="h-rsvp">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="h-rsvp" className="font-[family-name:var(--font-serif)] text-[32px] font-medium leading-tight">Hồi âm của khách</h2>
          {data.rsvps.length > 0 && <a href={`${api}/hoi-am/`} download className={ghost}>Tải về bảng hồi âm (CSV)</a>}
        </div>

        {data.rsvps.length === 0 ? (
          <p className={`${card} mt-5 text-[17px] text-[#C9BCA6]`}>Chưa có khách nào xác nhận. Gửi đường dẫn thiệp cho khách, hồi âm sẽ hiện ở đây.</p>
        ) : (
          <>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm theo tên khách" aria-label="Tìm theo tên khách" className={`${field} sm:max-w-xs`} />
              <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc theo tham dự">
                {FILTERS.map(([id, text]) => (
                  <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}
                    className={`inline-flex min-h-[44px] items-center rounded-full border px-5 text-[15px] transition-colors ${filter === id ? "border-[#D9A86C] bg-[#D9A86C]/15 text-[#D9A86C]" : "border-[#F4EDE1]/20 text-[#F4EDE1] hover:border-[#D9A86C]"}`}>
                    {text}
                  </button>
                ))}
              </div>
            </div>

            {shown.length === 0 ? (
              <p role="status" className="mt-5 text-[17px] text-[#C9BCA6]">Không có khách nào khớp.</p>
            ) : (
              <>
                <ul className="mt-5 flex flex-col gap-3 md:hidden" data-view="cards">
                  {shown.map((r) => (
                    <li key={r.id} className={card}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <b className="text-[18px] font-medium [overflow-wrap:anywhere]">{r.name}</b>
                        <Status yes={r.attending} />
                      </div>
                      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[16px]">
                        {r.attending && <><dt className="text-[14px] text-[#A89B86]">Số người</dt><dd>{r.guests}</dd></>}
                        {r.events && <><dt className="text-[14px] text-[#A89B86]">Buổi dự</dt><dd className="[overflow-wrap:anywhere]">{r.events}</dd></>}
                        {r.side && <><dt className="text-[14px] text-[#A89B86]">Nhóm khách</dt><dd className="[overflow-wrap:anywhere]">{r.side}</dd></>}
                        {r.note && <><dt className="text-[14px] text-[#A89B86]">Ghi chú</dt><dd className="[overflow-wrap:anywhere]">{r.note}</dd></>}
                        <dt className="text-[14px] text-[#A89B86]">Gửi lúc</dt><dd className="text-[#C9BCA6]">{formatTime(r.created_at)}</dd>
                      </dl>
                    </li>
                  ))}
                </ul>
                <div className={`${card} mt-5 hidden overflow-x-auto !p-2 md:block`} data-view="table">
                  <table className="w-full border-collapse text-left text-[16px]">
                    <thead>
                      <tr className="text-[14px] text-[#A89B86]">
                        {["Tên", "Tham dự", "Số người", "Buổi dự", "Nhóm khách", "Ghi chú", "Gửi lúc"].map((h) => <th key={h} scope="col" className="px-3 py-3 font-normal">{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {shown.map((r) => (
                        <tr key={r.id} className="border-t border-[#F4EDE1]/10 align-top">
                          <th scope="row" className="px-3 py-3 font-medium [overflow-wrap:anywhere]">{r.name}</th>
                          <td className="px-3 py-3"><Status yes={r.attending} /></td>
                          <td className="px-3 py-3">{r.attending ? r.guests : "–"}</td>
                          <td className="px-3 py-3 [overflow-wrap:anywhere]">{r.events}</td>
                          <td className="px-3 py-3 [overflow-wrap:anywhere]">{r.side}</td>
                          <td className="px-3 py-3 [overflow-wrap:anywhere]">{r.note}</td>
                          <td className="whitespace-nowrap px-3 py-3 text-[15px] text-[#C9BCA6]">{formatTime(r.created_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </>
        )}
      </section>

      <section className="mt-14" aria-labelledby="h-wish">
        <h2 id="h-wish" className="font-[family-name:var(--font-serif)] text-[32px] font-medium leading-tight">Sổ lời chúc</h2>
        <p className="mt-2 max-w-xl text-[16px] text-[#C9BCA6]">Lời chúc bị ẩn sẽ không hiện trên thiệp của bạn, và bạn có thể hiện lại bất cứ lúc nào.</p>
        {notice && <p role="alert" className="mt-3 text-[16px] text-[#F0A08A]">{notice}</p>}
        {data.wishes.length === 0 ? (
          <p className={`${card} mt-5 text-[17px] text-[#C9BCA6]`}>Chưa có lời chúc nào.</p>
        ) : (
          <ul className="mt-5 flex flex-col gap-3">
            {data.wishes.map((w) => (
              <li key={w.id} className={`${card} flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between ${w.hidden ? "opacity-70" : ""}`}>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <b className="text-[17px] font-medium [overflow-wrap:anywhere]">{w.name}</b>
                    {w.hidden && <span className="rounded-full bg-white/10 px-3 py-0.5 text-[13px] text-[#C9BCA6]">Đang ẩn</span>}
                    <span className="text-[14px] text-[#A89B86]">{formatTime(w.created_at)}</span>
                  </div>
                  <p className="mt-1.5 whitespace-pre-line text-[16px] leading-relaxed text-[#E9DFCD] [overflow-wrap:anywhere]">{w.message}</p>
                </div>
                <button type="button" disabled={busy === w.id} onClick={() => toggle(w.id, !w.hidden)} className={`${ghost} shrink-0 disabled:opacity-60`} aria-label={`${w.hidden ? "Hiện" : "Ẩn"} lời chúc của ${w.name}`}>
                  {w.hidden ? "Hiện" : "Ẩn"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
