"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { card, fieldGroup, ghost } from "@/components/ui/couple-styles";
import { breakdown, formatTime, summarize, type GuestData, type Rsvp } from "@/lib/guests";
import { guestbookSheet } from "@/lib/share";
import { ShareLinks } from "./share-links";
import { RsvpSummary } from "./rsvp-summary";
import { WishModeration } from "./wish-moderation";

type Filter = "all" | "yes" | "no";
const FILTERS: [Filter, string][] = [["all", "Tất cả"], ["yes", "Đến"], ["no", "Không đến"]];
const fold = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").toLowerCase();

function Status({ yes }: { yes: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[6px] border px-3 py-0.5 text-[13px] font-medium ${
        yes ? "border-accent/40 bg-accent-soft text-accent" : "border-line-strong bg-subtle text-ink-muted"
      }`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-[6px] ${yes ? "bg-accent" : "bg-ink-soft"}`} />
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
  const tables = useMemo(() => (data ? breakdown(data.rsvps) : null), [data]);
  const visibleWishes = useMemo(() => (data ? data.wishes.filter((w) => !w.hidden) : []), [data]);

  function printGuestbook() {
    if (!visibleWishes.length) return;
    const win = window.open("", "_blank");
    if (!win) return setNotice("Trình duyệt đang chặn cửa sổ in, bạn cho phép mở popup rồi thử lại.");
    win.document.write(guestbookSheet(slug, visibleWishes.map((w) => ({ name: w.name, message: w.message, time: formatTime(w.created_at) }))));
    win.document.close();
    win.print();
  }

  const shown = useMemo<Rsvp[]>(() => {
    if (!data) return [];
    const needle = fold(query.trim());
    return data.rsvps.filter((r) => (filter === "all" || r.attending === (filter === "yes")) && (!needle || fold(r.name).includes(needle)));
  }, [data, query, filter]);

  async function toggleWish(id: number, hidden: boolean) {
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

  async function removeWish(id: number) {
    setBusy(id);
    setNotice("");
    try {
      const response = await fetch(`${api}/loi-chuc/`, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
      if (!response.ok) throw new Error((await response.json().catch(() => ({}))).error);
      setData((current) => current && { ...current, wishes: current.wishes.filter((w) => w.id !== id) });
    } catch (e) {
      setNotice(e instanceof Error && e.message ? e.message : "Chưa xoá được, bạn thử lại");
    } finally {
      setBusy(null);
    }
  }

  const back = (
    <Link href="/quan-ly/" className="mb-5 inline-flex min-h-[40px] items-center gap-1.5 text-[14px] text-ink-muted transition-colors hover:text-accent">
      <span aria-hidden="true">←</span>
      Thiệp của tôi
    </Link>
  );

  if (error) return <>{back}<p role="alert" className="rounded-[6px] border border-danger-border bg-danger-soft px-4 py-3 text-[15px] text-danger">{error}</p></>;
  if (!data || !stats) {
    return (
      <div role="status" className={`${card} flex items-center gap-3 text-[16px] text-ink-muted`}>
        <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-accent/35 border-t-accent" />
        Đang tải danh sách khách...
      </div>
    );
  }

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        {back}
        <span className="mb-5 inline-flex items-center rounded-[6px] border border-line bg-subtle/60 px-3 py-1 font-mono text-[13px] text-ink-muted [overflow-wrap:anywhere]">
          /t/{slug}/
        </span>
      </div>

      <RsvpSummary stats={stats} tables={tables} />
      <ShareLinks slug={slug} replied={data.rsvps.map((r) => r.name)} />

      <section className="mt-12" aria-labelledby="h-rsvp">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="h-rsvp" className="font-[family-name:var(--font-serif)] text-[30px] font-medium leading-tight sm:text-[34px]">Hồi âm của khách</h2>
          {data.rsvps.length > 0 && (
            <a href={`${api}/hoi-am/`} download className={ghost}>
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-4 w-4 text-accent">
                <path d="M8 2.5V10.5M8 10.5L5 7.5M8 10.5L11 7.5M3 13H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Tải về bảng hồi âm (CSV)
            </a>
          )}
        </div>

        {data.rsvps.length === 0 ? (
          <p className={`${card} mt-5 text-[16px] text-ink-muted`}>Chưa có khách nào xác nhận. Gửi đường dẫn thiệp cho khách, hồi âm sẽ hiện ở đây.</p>
        ) : (
          <>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className={`${fieldGroup} sm:max-w-xs`}>
                <span aria-hidden="true" className="pl-3.5 text-ink-soft">
                  <svg viewBox="0 0 18 18" fill="none" className="h-4 w-4"><circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.5" /><path d="M12.2 12.2L15.5 15.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                </span>
                <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm theo tên khách" aria-label="Tìm theo tên khách" className="min-h-[46px] w-full bg-transparent px-3 pr-3 text-[15px] text-ink placeholder:text-ink-soft focus:outline-none" />
                {query && <button type="button" aria-label="Xoá tìm kiếm" onClick={() => setQuery("")} className="mr-1.5 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-ink-muted hover:bg-white/10 hover:text-ink">×</button>}
              </div>
              <div className="inline-flex flex-wrap gap-1.5 rounded-[6px] border border-line bg-subtle p-1" role="group" aria-label="Lọc theo tham dự">
                {FILTERS.map(([id, text]) => (
                  <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)} className={`inline-flex min-h-[38px] cursor-pointer items-center rounded-[6px] px-4 text-[13px] font-medium transition-all ${filter === id ? "bg-accent text-accent-ink shadow-sm" : "text-ink-muted hover:text-ink"}`}>
                    {text}
                  </button>
                ))}
              </div>
            </div>

            {shown.length === 0 ? (
              <p role="status" className={`${card} mt-5 text-[16px] text-ink-muted`}>Không có khách nào khớp.</p>
            ) : (
              <>
                <ul className="mt-5 flex flex-col gap-3 md:hidden" data-view="cards">
                  {shown.map((r) => (
                    <li key={r.id} className={card}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <b className="text-[17px] font-medium text-ink [overflow-wrap:anywhere]">{r.name}</b>
                        <Status yes={r.attending} />
                      </div>
                      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 border-t border-line pt-3 text-[15px]">
                        {r.attending && <><dt className="text-[13px] text-ink-muted">Số người</dt><dd>{r.guests}</dd></>}
                        {r.events && <><dt className="text-[13px] text-ink-muted">Buổi dự</dt><dd className="[overflow-wrap:anywhere]">{r.events}</dd></>}
                        {r.side && <><dt className="text-[13px] text-ink-muted">Nhóm khách</dt><dd className="[overflow-wrap:anywhere]">{r.side}</dd></>}
                        {r.note && <><dt className="text-[13px] text-ink-muted">Ghi chú</dt><dd className="[overflow-wrap:anywhere]">{r.note}</dd></>}
                        <dt className="text-[13px] text-ink-muted">Gửi lúc</dt><dd className="text-ink-muted">{formatTime(r.created_at)}</dd>
                      </dl>
                    </li>
                  ))}
                </ul>
                <div className={`${card} mt-5 hidden overflow-x-auto !p-0 md:block`} data-view="table">
                  <table className="w-full border-collapse text-left text-[15px]">
                    <thead>
                      <tr className="border-b border-line bg-elevated/60 text-[13px] uppercase tracking-[0.12em] text-ink-muted">
                        {["Tên", "Tham dự", "Số người", "Buổi dự", "Nhóm khách", "Ghi chú", "Gửi lúc"].map((h) => <th key={h} scope="col" className="px-4 py-3.5 font-medium">{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {shown.map((r) => (
                        <tr key={r.id} className="border-t border-line align-top transition-colors hover:bg-elevated/60">
                          <th scope="row" className="px-4 py-3.5 font-medium text-ink [overflow-wrap:anywhere]">{r.name}</th>
                          <td className="px-4 py-3.5"><Status yes={r.attending} /></td>
                          <td className="px-4 py-3.5 tabular-nums">{r.attending ? r.guests : "–"}</td>
                          <td className="px-4 py-3.5 text-ink [overflow-wrap:anywhere]">{r.events}</td>
                          <td className="px-4 py-3.5 text-ink [overflow-wrap:anywhere]">{r.side}</td>
                          <td className="px-4 py-3.5 text-ink-muted [overflow-wrap:anywhere]">{r.note}</td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-[14px] text-ink-muted">{formatTime(r.created_at)}</td>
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

      <WishModeration wishes={data.wishes} busy={busy} notice={notice} onPrint={printGuestbook} onToggle={toggleWish} onRemove={removeWish} />
    </>
  );
}
