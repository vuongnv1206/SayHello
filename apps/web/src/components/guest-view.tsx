"use client";
import { useEffect, useMemo, useState } from "react";
import { card, danger, fieldGroup, ghost, subCard } from "@/components/couple-styles";
import { ShareLinks } from "@/components/share-links";
import { breakdown, formatTime, summarize, type GuestData, type Rsvp } from "@/lib/guests";
import { guestbookSheet } from "@/lib/share";
import Link from "next/link";
import { useParams } from "next/navigation";

type Filter = "all" | "yes" | "no";
const FILTERS: [Filter, string][] = [["all", "Tất cả"], ["yes", "Đến"], ["no", "Không đến"]];

const fold = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").toLowerCase();

function Status({ yes }: { yes: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[13px] font-medium ${
        yes
          ? "border-[#D9A86C]/35 bg-[#D9A86C]/12 text-[#D9A86C]"
          : "border-[#F4EDE1]/15 bg-white/[0.05] text-[#C9BCA6]"
      }`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${yes ? "bg-[#D9A86C]" : "bg-[#8F8372]"}`} />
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
  const [doomed, setDoomed] = useState<number | null>(null); // lời chúc đang chờ xác nhận xoá
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [tableSize, setTableSize] = useState<6 | 10>(10);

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
    win.document.write(
      guestbookSheet(
        slug,
        visibleWishes.map((w) => ({ name: w.name, message: w.message, time: formatTime(w.created_at), keepsake: w.keepsake }))
      )
    );
    win.document.close();
    win.print();
  }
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

  async function remove(id: number) {
    setBusy(id);
    setNotice("");
    try {
      const response = await fetch(`${api}/loi-chuc/`, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
      if (!response.ok) throw new Error((await response.json().catch(() => ({}))).error);
      setData((current) => current && { ...current, wishes: current.wishes.filter((w) => w.id !== id) });
      setDoomed(null);
    } catch (e) {
      setNotice(e instanceof Error && e.message ? e.message : "Chưa xoá được, bạn thử lại");
    } finally {
      setBusy(null);
    }
  }

  const back = (
    <Link href="/quan-ly/" className="mb-5 inline-flex min-h-[40px] items-center gap-1.5 text-[14px] text-[#C9BCA6] transition-colors hover:text-[#D9A86C]">
      <span aria-hidden="true">←</span>
      Thiệp của tôi
    </Link>
  );

  if (error) {
    return (
      <>
        {back}
        <p role="alert" className="rounded-xl border border-[#F0A08A]/30 bg-[#F0A08A]/10 px-4 py-3 text-[15px] text-[#F0A08A]">
          {error}
        </p>
      </>
    );
  }
  if (!data || !stats) {
    return (
      <div role="status" className={`${card} flex items-center gap-3 text-[16px] text-[#C9BCA6]`}>
        <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-[#D9A86C]/30 border-t-[#D9A86C]" />
        Đang tải danh sách khách...
      </div>
    );
  }

  const numbers: [string, number][] = [
    ["Người xác nhận đến", stats.coming],
    ["Người từ chối", stats.declined],
    ["Tổng khách dự kiến", stats.people],
    ["Lời chúc", stats.wishes],
  ];

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        {back}
        <span className="mb-5 inline-flex items-center rounded-lg border border-[#F4EDE1]/10 bg-white/[0.03] px-3 py-1 font-mono text-[13px] text-[#A89B86] [overflow-wrap:anywhere]">
          /t/{slug}/
        </span>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" aria-label="Tóm tắt">
        {numbers.map(([name, value]) => (
          <div key={name} className={`${card} relative overflow-hidden !p-4 sm:!p-5`}>
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#D9A86C]/50 via-[#D9A86C]/15 to-transparent" />
            <dd className="font-[family-name:var(--font-serif)] text-[42px] font-medium leading-none text-[#D9A86C] [font-variant-numeric:lining-nums]">
              {value}
            </dd>
            <dt className="mt-2.5 text-[13px] font-medium text-[#C9BCA6]">{name}</dt>
          </div>
        ))}
      </dl>

      {tables && stats.people > 0 && (
        <section className={`${card} mt-6`} aria-labelledby="h-mam">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="h-mam" className="font-[family-name:var(--font-serif)] text-[26px] font-medium leading-tight text-[#F4EDE1]">
                Ước tính đặt mâm cỗ
              </h2>
              <p className="mt-1 text-[14px] text-[#A89B86]">Tính từ các khách đã xác nhận tham dự.</p>
            </div>
            <div className="inline-flex rounded-full border border-[#F4EDE1]/12 bg-[#120F0D]/80 p-1 text-[13px]" role="group" aria-label="Số người mỗi mâm">
              {([6, 10] as const).map((size) => (
                <button
                  key={size}
                  type="button"
                  aria-pressed={tableSize === size}
                  onClick={() => setTableSize(size)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 font-medium transition-colors ${
                    tableSize === size ? "bg-[#D9A86C] text-[#1A140F]" : "text-[#C9BCA6] hover:text-[#F4EDE1]"
                  }`}
                >
                  {size} người / mâm
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className={subCard}>
              <p className="mb-3 text-[13px] font-semibold uppercase tracking-[0.14em] text-[#D9A86C]">Theo buổi lễ</p>
              <ul className="flex flex-col gap-2 text-[14px]">
                {tables.byEvent.map(([label, count]) => (
                  <li key={label} className="flex items-center justify-between gap-3 border-b border-[#F4EDE1]/8 pb-2 last:border-b-0 last:pb-0">
                    <span className="text-[#E9DFCD] [overflow-wrap:anywhere]">{label}</span>
                    <span className="shrink-0 tabular-nums text-[#C9BCA6]">
                      <strong className="font-semibold text-[#F4EDE1]">{count}</strong> khách ·{" "}
                      <strong className="font-semibold text-[#D9A86C]">{Math.ceil(count / tableSize)}</strong> mâm
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className={subCard}>
              <p className="mb-3 text-[13px] font-semibold uppercase tracking-[0.14em] text-[#D9A86C]">Theo nhóm khách</p>
              <ul className="flex flex-col gap-2 text-[14px]">
                {tables.bySide.map(([label, count]) => (
                  <li key={label} className="flex items-center justify-between gap-3 border-b border-[#F4EDE1]/8 pb-2 last:border-b-0 last:pb-0">
                    <span className="text-[#E9DFCD] [overflow-wrap:anywhere]">{label}</span>
                    <span className="shrink-0 tabular-nums text-[#C9BCA6]">
                      <strong className="font-semibold text-[#F4EDE1]">{count}</strong> khách ·{" "}
                      <strong className="font-semibold text-[#D9A86C]">{Math.ceil(count / tableSize)}</strong> mâm
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      <ShareLinks slug={slug} replied={data.rsvps.map((r) => r.name)} />

      <section className="mt-12" aria-labelledby="h-rsvp">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="h-rsvp" className="font-[family-name:var(--font-serif)] text-[30px] font-medium leading-tight sm:text-[34px]">
            Hồi âm của khách
          </h2>
          {data.rsvps.length > 0 && (
            <a href={`${api}/hoi-am/`} download className={ghost}>
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-4 w-4 text-[#D9A86C]">
                <path d="M8 2.5V10.5M8 10.5L5 7.5M8 10.5L11 7.5M3 13H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Tải về bảng hồi âm (CSV)
            </a>
          )}
        </div>

        {data.rsvps.length === 0 ? (
          <p className={`${card} mt-5 text-[16px] text-[#C9BCA6]`}>
            Chưa có khách nào xác nhận. Gửi đường dẫn thiệp cho khách, hồi âm sẽ hiện ở đây.
          </p>
        ) : (
          <>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className={`${fieldGroup} sm:max-w-xs`}>
                <span aria-hidden="true" className="pl-3.5 text-[#8F8372]">
                  <svg viewBox="0 0 18 18" fill="none" className="h-4 w-4">
                    <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M12.2 12.2L15.5 15.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </span>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm theo tên khách"
                  aria-label="Tìm theo tên khách"
                  className="min-h-[46px] w-full bg-transparent px-3 pr-3 text-[15px] text-[#F4EDE1] placeholder:text-[#8A7D6B] focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Xoá tìm kiếm"
                    onClick={() => setQuery("")}
                    className="mr-1.5 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#A89B86] hover:bg-white/10 hover:text-[#F4EDE1]"
                  >
                    ×
                  </button>
                )}
              </div>

              <div className="inline-flex flex-wrap gap-1.5 rounded-full border border-[#F4EDE1]/12 bg-[#120F0D]/80 p-1" role="group" aria-label="Lọc theo tham dự">
                {FILTERS.map(([id, text]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={filter === id}
                    onClick={() => setFilter(id)}
                    className={`inline-flex min-h-[38px] cursor-pointer items-center rounded-full px-4 text-[13px] font-medium transition-all ${
                      filter === id
                        ? "bg-[#D9A86C] text-[#1A140F] shadow-sm"
                        : "text-[#C9BCA6] hover:text-[#F4EDE1]"
                    }`}
                  >
                    {text}
                  </button>
                ))}
              </div>
            </div>

            {shown.length === 0 ? (
              <p role="status" className={`${card} mt-5 text-[16px] text-[#C9BCA6]`}>
                Không có khách nào khớp.
              </p>
            ) : (
              <>
                <ul className="mt-5 flex flex-col gap-3 md:hidden" data-view="cards">
                  {shown.map((r) => (
                    <li key={r.id} className={card}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <b className="text-[17px] font-medium text-[#F4EDE1] [overflow-wrap:anywhere]">{r.name}</b>
                        <Status yes={r.attending} />
                      </div>
                      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 border-t border-[#F4EDE1]/8 pt-3 text-[15px]">
                        {r.attending && <><dt className="text-[13px] text-[#A89B86]">Số người</dt><dd>{r.guests}</dd></>}
                        {r.events && <><dt className="text-[13px] text-[#A89B86]">Buổi dự</dt><dd className="[overflow-wrap:anywhere]">{r.events}</dd></>}
                        {r.side && <><dt className="text-[13px] text-[#A89B86]">Nhóm khách</dt><dd className="[overflow-wrap:anywhere]">{r.side}</dd></>}
                        {r.note && <><dt className="text-[13px] text-[#A89B86]">Ghi chú</dt><dd className="[overflow-wrap:anywhere]">{r.note}</dd></>}
                        <dt className="text-[13px] text-[#A89B86]">Gửi lúc</dt><dd className="text-[#C9BCA6]">{formatTime(r.created_at)}</dd>
                      </dl>
                    </li>
                  ))}
                </ul>

                <div className={`${card} mt-5 hidden overflow-x-auto !p-0 md:block`} data-view="table">
                  <table className="w-full border-collapse text-left text-[15px]">
                    <thead>
                      <tr className="border-b border-[#F4EDE1]/10 bg-white/[0.02] text-[13px] uppercase tracking-[0.12em] text-[#A89B86]">
                        {["Tên", "Tham dự", "Số người", "Buổi dự", "Nhóm khách", "Ghi chú", "Gửi lúc"].map((h) => (
                          <th key={h} scope="col" className="px-4 py-3.5 font-medium">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {shown.map((r) => (
                        <tr key={r.id} className="border-t border-[#F4EDE1]/8 align-top transition-colors hover:bg-white/[0.02]">
                          <th scope="row" className="px-4 py-3.5 font-medium text-[#F4EDE1] [overflow-wrap:anywhere]">{r.name}</th>
                          <td className="px-4 py-3.5"><Status yes={r.attending} /></td>
                          <td className="px-4 py-3.5 tabular-nums">{r.attending ? r.guests : "–"}</td>
                          <td className="px-4 py-3.5 text-[#D8CCB6] [overflow-wrap:anywhere]">{r.events}</td>
                          <td className="px-4 py-3.5 text-[#D8CCB6] [overflow-wrap:anywhere]">{r.side}</td>
                          <td className="px-4 py-3.5 text-[#C9BCA6] [overflow-wrap:anywhere]">{r.note}</td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-[14px] text-[#A89B86]">{formatTime(r.created_at)}</td>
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
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="h-wish" className="font-[family-name:var(--font-serif)] text-[30px] font-medium leading-tight sm:text-[34px]">
              Sổ lời chúc
            </h2>
            <p className="mt-2 max-w-xl text-[15px] text-[#C9BCA6]">
              Lời chúc bị ẩn sẽ không hiện trên thiệp của bạn, và bạn có thể hiện lại bất cứ lúc nào. Xoá vĩnh viễn thì không khôi phục được.
            </p>
          </div>
          {visibleWishes.length > 0 && (
            <button type="button" onClick={printGuestbook} className={ghost}>
              In sổ lưu bút ({visibleWishes.length})
            </button>
          )}
        </div>
        {notice && (
          <p role="alert" className="mt-3 rounded-xl border border-[#F0A08A]/30 bg-[#F0A08A]/10 px-4 py-2.5 text-[14px] text-[#F0A08A]">
            {notice}
          </p>
        )}
        {data.wishes.length === 0 ? (
          <p className={`${card} mt-5 text-[16px] text-[#C9BCA6]`}>Chưa có lời chúc nào.</p>
        ) : (
          <ul className="mt-5 flex flex-col gap-3">
            {data.wishes.map((w) => (
              <li key={w.id} className={`${card} flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between ${w.hidden ? "opacity-65" : ""}`}>
                <div className="min-w-0 border-l-2 border-[#D9A86C]/35 pl-4">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <b className="text-[16px] font-medium text-[#F4EDE1] [overflow-wrap:anywhere]">{w.name}</b>
                    {w.hidden && (
                      <span className="rounded-full border border-[#F4EDE1]/15 bg-white/[0.06] px-2.5 py-0.5 text-[13px] text-[#C9BCA6]">
                        Đang ẩn
                      </span>
                    )}
                    <span className="text-[13px] text-[#A89B86]">{formatTime(w.created_at)}</span>
                  </div>
                  <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-[#E9DFCD] [overflow-wrap:anywhere]">{w.message}</p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  {doomed === w.id ? (
                    <>
                      <button type="button" disabled={busy === w.id} onClick={() => remove(w.id)} className={danger} aria-label={`Xác nhận xoá lời chúc của ${w.name}`}>
                        Xác nhận xoá
                      </button>
                      <button type="button" autoFocus onClick={() => setDoomed(null)} className={`${ghost} !min-h-[38px] !px-4 text-[13px]`}>
                        Giữ lại
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={busy === w.id}
                        onClick={() => toggle(w.id, !w.hidden)}
                        className={`${ghost} !min-h-[38px] !px-4 text-[13px] disabled:opacity-60`}
                        aria-label={`${w.hidden ? "Hiện" : "Ẩn"} lời chúc của ${w.name}`}
                      >
                        {w.hidden ? "Hiện" : "Ẩn"}
                      </button>
                      <button type="button" onClick={() => setDoomed(w.id)} className={danger} aria-label={`Xoá vĩnh viễn lời chúc của ${w.name}`}>
                        Xoá vĩnh viễn
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
