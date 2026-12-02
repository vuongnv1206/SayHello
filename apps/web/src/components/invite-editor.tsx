"use client";
import { useEffect, useMemo, useState } from "react";
import { card, field, ghost, label, primary } from "@/components/couple-styles";
import Link from "next/link";

export type ThemeChoice = { id: string; name: string; poster: string; topics: { id: string; name: string; swatch: string[] }[] };
type EventForm = { title: string; date: string; venue: string; address: string };
type Stored = {
  slug: string; theme: string; palette: string; published: boolean;
  content: {
    groom?: { short?: string }; bride?: { short?: string }; city?: string; events?: (EventForm & { main?: boolean })[];
    accounts?: { who: string; bankCode: string; number: string; name: string }[];
  };
};

const TITLES = ["Lễ thành hôn", "Lễ vu quy", "Lễ đính hôn", "Tiệc cưới", "Tiệc mừng nhà trai", "Tiệc mừng nhà gái"];
const blankEvent = (): EventForm => ({ title: "", date: "", venue: "", address: "" });
const WHO = ["Chú rể", "Cô dâu"] as const;

// "Nhật Minh" + "Thanh Trúc" -> "nhat-minh-thanh-truc"
const slugOf = (a: string, b: string) =>
  `${a} ${b}`.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/, "");

export function InviteEditor({ themes, banks }: { themes: ThemeChoice[]; banks: [string, string][] }) {
  const [editing, setEditing] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [theme, setTheme] = useState(themes[0]?.id || "");
  const [palette, setPalette] = useState("");
  const [groom, setGroom] = useState("");
  const [bride, setBride] = useState("");
  const [city, setCity] = useState("");
  const [events, setEvents] = useState<EventForm[]>([blankEvent()]);
  const [main, setMain] = useState(0);
  const [accounts, setAccounts] = useState(WHO.map(() => ({ bankCode: "", number: "", name: "" })));
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [published, setPublished] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const current = themes.find((t) => t.id === theme);

  // ?sua=<địa chỉ> là sửa thiệp có sẵn; không có là tạo mới
  useEffect(() => {
    const target = new URLSearchParams(window.location.search).get("sua");
    if (!target) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- chỉ đọc được đường dẫn ở trình duyệt
      setReady(true);
      return;
    }
    fetch(`/api/cua-toi/thiep/${encodeURIComponent(target)}/`)
      .then(async (response) => {
        if (response.status === 401) return window.location.replace("/dang-nhap/");
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        const item = data.item as Stored;
        setEditing(item.slug);
        setSlug(item.slug);
        setSlugTouched(true);
        setTheme(item.theme);
        setPalette(item.palette);
        setPublished(item.published);
        setGroom(item.content.groom?.short || "");
        setBride(item.content.bride?.short || "");
        setCity(item.content.city || "");
        const list = item.content.events || [];
        setEvents(list.length ? list.map((e) => ({ title: e.title, date: e.date.slice(0, 16), venue: e.venue, address: e.address || "" })) : [blankEvent()]);
        setMain(Math.max(0, list.findIndex((e) => e.main)));
        setAccounts(WHO.map((who) => {
          const a = item.content.accounts?.find((x) => x.who === who);
          return { bankCode: a?.bankCode || "", number: a?.number || "", name: a?.name || "" };
        }));
        setReady(true);
      })
      .catch((e) => {
        setError(e instanceof Error && e.message ? e.message : "Chưa đọc được thiệp");
        setReady(true);
      });
  }, []);

  const suggested = useMemo(() => slugOf(groom, bride), [groom, bride]);
  const address = slugTouched ? slug : suggested;

  const patchEvent = (i: number, patch: Partial<EventForm>) => setEvents((list) => list.map((e, j) => (j === i ? { ...e, ...patch } : e)));
  const patchAccount = (i: number, patch: Partial<(typeof accounts)[number]>) => setAccounts((list) => list.map((a, j) => (j === i ? { ...a, ...patch } : a)));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await fetch(editing ? `/api/cua-toi/thiep/${encodeURIComponent(editing)}/` : "/api/cua-toi/thiep/", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: address, theme, palette, published, groom, bride, city, events, main,
          accounts: accounts.map((a, i) => ({ ...a, who: WHO[i] })),
        }),
      });
      if (response.status === 401) return window.location.replace("/dang-nhap/");
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Chưa lưu được, bạn thử lại");
      window.location.replace("/quan-ly/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chưa lưu được, bạn thử lại");
      setSaving(false);
    }
  }

  if (!ready) return <p className="text-[17px] text-[#C9BCA6]" role="status">Đang tải...</p>;

  return (
    <form onSubmit={submit} className="flex flex-col gap-10">
      <section aria-labelledby="h-mau">
        <h2 id="h-mau" className="font-[family-name:var(--font-serif)] text-[30px] leading-tight">Chọn mẫu thiệp</h2>
        <div role="radiogroup" aria-labelledby="h-mau" className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {themes.map((t) => (
            <label key={t.id} className={`group relative cursor-pointer rounded-2xl border p-2 transition-colors ${t.id === theme ? "border-[#D9A86C] bg-[#D9A86C]/10" : "border-[#F4EDE1]/12 hover:border-[#F4EDE1]/35"}`}>
              <input type="radio" name="theme" value={t.id} checked={t.id === theme} onChange={() => { setTheme(t.id); setPalette(""); }} className="peer sr-only" />
              {/* eslint-disable-next-line @next/next/no-img-element -- ảnh chụp sẵn của mẫu */}
              <img src={t.poster} alt="" width={600} height={1233} loading="lazy" className="aspect-[600/1233] w-full rounded-xl object-cover object-top" />
              <span className="mt-2 block px-1 pb-1 text-[15px] font-medium leading-tight">{t.name}</span>
              <span aria-hidden="true" className={`absolute right-3.5 top-3.5 grid h-6 w-6 place-items-center rounded-full bg-[#D9A86C] text-[14px] font-bold text-[#1A140F] ${t.id === theme ? "" : "hidden"}`}>✓</span>
              <span className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-[#D9A86C] ring-offset-2 ring-offset-[#14110F] peer-focus-visible:block hidden" />
            </label>
          ))}
        </div>
        {current && current.topics.length > 1 && (
          <fieldset className="mt-5">
            <legend className={label}>Chủ đề của mẫu {current.name}</legend>
            <div className="flex flex-wrap gap-2">
              {[{ id: "", name: "Mặc định", swatch: [] as string[] }, ...current.topics].map((p) => (
                <label key={p.id} className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-[14px] transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#D9A86C] ${p.id === palette ? "border-[#D9A86C] bg-[#D9A86C]/10 text-[#F4EDE1]" : "border-[#F4EDE1]/14 text-[#D8CCB6] hover:border-[#F4EDE1]/35"}`}>
                  <input type="radio" name="palette" value={p.id} checked={p.id === palette} onChange={() => setPalette(p.id)} className="sr-only" />
                  {p.swatch.length > 0 && <span aria-hidden="true" className="h-3.5 w-3.5 rounded-full border border-white/25" style={{ background: `linear-gradient(135deg, ${p.swatch[0]} 50%, ${p.swatch[1] || p.swatch[0]} 50%)` }} />}
                  {p.name}
                </label>
              ))}
            </div>
          </fieldset>
        )}
      </section>

      <section className={card} aria-labelledby="h-doi">
        <h2 id="h-doi" className="font-[family-name:var(--font-serif)] text-[30px] leading-tight">Cô dâu và chú rể</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="groom" className={label}>Tên chú rể</label>
            <input id="groom" required maxLength={30} value={groom} onChange={(e) => setGroom(e.target.value)} placeholder="Nhật Minh" autoComplete="off" className={field} />
          </div>
          <div>
            <label htmlFor="bride" className={label}>Tên cô dâu</label>
            <input id="bride" required maxLength={30} value={bride} onChange={(e) => setBride(e.target.value)} placeholder="Thanh Trúc" autoComplete="off" className={field} />
          </div>
        </div>
      </section>

      <section aria-labelledby="h-le" className="flex flex-col gap-4">
        <h2 id="h-le" className="font-[family-name:var(--font-serif)] text-[30px] leading-tight">Ngày giờ và địa điểm</h2>
        {events.map((e, i) => (
          <fieldset key={i} className={card}>
            <legend className="px-2 text-[15px] text-[#D9A86C]">Buổi {i + 1}</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor={`t${i}`} className={label}>Tên buổi lễ</label>
                <input id={`t${i}`} list="ten-le" required maxLength={40} value={e.title} onChange={(ev) => patchEvent(i, { title: ev.target.value })} placeholder="Lễ thành hôn" className={field} />
              </div>
              <div>
                <label htmlFor={`d${i}`} className={label}>Ngày và giờ</label>
                <input id={`d${i}`} type="datetime-local" required value={e.date} onChange={(ev) => patchEvent(i, { date: ev.target.value })} className={`${field} [color-scheme:dark]`} />
              </div>
              <div>
                <label htmlFor={`v${i}`} className={label}>Địa điểm</label>
                <input id={`v${i}`} required maxLength={80} value={e.venue} onChange={(ev) => patchEvent(i, { venue: ev.target.value })} placeholder="Nhà hàng Bên Sông" className={field} />
              </div>
              <div>
                <label htmlFor={`a${i}`} className={label}>Địa chỉ (không bắt buộc)</label>
                <input id={`a${i}`} maxLength={120} value={e.address} onChange={(ev) => patchEvent(i, { address: ev.target.value })} placeholder="12 Lê Lợi, Thành phố Huế" className={field} />
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              {events.length > 1 ? (
                <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-[15px] text-[#E9DFCD]">
                  <input type="radio" name="main" checked={main === i} onChange={() => setMain(i)} className="h-5 w-5 accent-[#D9A86C]" />
                  Buổi chính của thiệp
                </label>
              ) : <span />}
              {events.length > 1 && (
                <button type="button" onClick={() => { setEvents((l) => l.filter((_, j) => j !== i)); setMain((m) => (m === i ? 0 : m > i ? m - 1 : m)); }} className="min-h-[44px] px-2 text-[15px] text-[#A89B86] underline underline-offset-4 hover:text-[#F0A08A]">
                  Bỏ buổi này
                </button>
              )}
            </div>
          </fieldset>
        ))}
        <datalist id="ten-le">{TITLES.map((t) => <option key={t} value={t} />)}</datalist>
        {events.length < 4 && (
          <button type="button" onClick={() => setEvents((l) => [...l, blankEvent()])} className={`${ghost} self-start`}>+ Thêm buổi lễ</button>
        )}
        <div className="max-w-sm">
          <label htmlFor="city" className={label}>Tỉnh hoặc thành phố (không bắt buộc)</label>
          <input id="city" maxLength={40} value={city} onChange={(e) => setCity(e.target.value)} placeholder="Huế" className={field} />
        </div>
      </section>

      <section className={card} aria-labelledby="h-mung">
        <h2 id="h-mung" className="font-[family-name:var(--font-serif)] text-[30px] leading-tight">Mừng cưới</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-[#A89B86]">Không bắt buộc. Điền tài khoản nào thì thiệp hiện mã QR chuyển khoản của tài khoản đó.</p>
        <div className="mt-5 flex flex-col gap-6">
          {WHO.map((who, i) => (
            <div key={who} className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor={`b${i}`} className={label}>Ngân hàng của {who.toLowerCase()}</label>
                <select id={`b${i}`} value={accounts[i].bankCode} onChange={(e) => patchAccount(i, { bankCode: e.target.value })} className={`${field} [color-scheme:dark]`}>
                  <option value="">Không dùng</option>
                  {banks.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor={`n${i}`} className={label}>Số tài khoản</label>
                <input id={`n${i}`} inputMode="numeric" pattern="[0-9]{6,20}" maxLength={20} value={accounts[i].number} onChange={(e) => patchAccount(i, { number: e.target.value.replace(/\D/g, "") })} required={!!accounts[i].bankCode} className={field} />
              </div>
              <div>
                <label htmlFor={`o${i}`} className={label}>Tên chủ tài khoản</label>
                <input id={`o${i}`} maxLength={40} value={accounts[i].name} onChange={(e) => patchAccount(i, { name: e.target.value })} required={!!accounts[i].bankCode} className={field} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={card} aria-labelledby="h-dc">
        <h2 id="h-dc" className="font-[family-name:var(--font-serif)] text-[30px] leading-tight">Địa chỉ thiệp</h2>
        <label htmlFor="slug" className={`${label} mt-5`}>Khách mở thiệp bằng đường dẫn này</label>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-2 sm:flex-nowrap">
          <span className="text-[15px] text-[#A89B86]">/t/</span>
          <input
            id="slug" required minLength={3} maxLength={64} pattern="[a-z0-9]([a-z0-9\-]*[a-z0-9])?" value={address} readOnly={!!editing}
            onChange={(e) => { setSlugTouched(true); setSlug(e.target.value.toLowerCase()); }} placeholder="nhat-minh-thanh-truc" className={`${field} min-w-0 flex-1 ${editing ? "opacity-70" : ""}`}
          />
          <span className="text-[15px] text-[#A89B86]">/</span>
        </div>
        <p className="mt-2 text-[14px] text-[#A89B86]">{editing ? "Địa chỉ không đổi được sau khi tạo, vì khách đã nhận liên kết." : "Chữ không dấu, số và dấu gạch ngang, từ 3 ký tự."}</p>
        <label className="mt-6 flex min-h-[44px] cursor-pointer items-start gap-3 text-[16px]">
          <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[#D9A86C]" />
          <span>Công khai thiệp để khách mở được
            <span className="mt-0.5 block text-[14px] text-[#A89B86]">Bỏ chọn thì chỉ bạn xem được và thiệp chưa nhận hồi âm.</span>
          </span>
        </label>
      </section>

      {error && <p role="alert" className="text-[16px] text-[#F0A08A]">{error}</p>}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={saving} className={primary}>{saving ? "Đang lưu..." : editing ? "Lưu thay đổi" : "Tạo thiệp"}</button>
        <Link href="/quan-ly/" className={ghost}>Quay lại</Link>
      </div>
    </form>
  );
}
