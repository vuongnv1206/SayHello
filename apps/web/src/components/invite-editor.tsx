"use client";
import { useEffect, useMemo, useState } from "react";
import { card, field, fieldGroup, ghost, label, primary, subCard } from "@/components/couple-styles";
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

function SectionHeader({ step, id, title, note }: { step: string; id: string; title: string; note?: string }) {
  return (
    <div className="mb-5">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-7 items-center rounded-full border border-[#D9A86C]/35 bg-[#D9A86C]/10 px-2.5 font-mono text-[12px] font-medium text-[#D9A86C]">
          {step}
        </span>
        <h2 id={id} className="font-[family-name:var(--font-serif)] text-[28px] font-medium leading-tight text-[#F4EDE1] sm:text-[32px]">
          {title}
        </h2>
      </div>
      {note && <p className="mt-2 text-[14px] leading-relaxed text-[#A89B86]">{note}</p>}
    </div>
  );
}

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

  if (!ready) {
    return (
      <div role="status" className={`${card} flex items-center gap-3 text-[16px] text-[#C9BCA6]`}>
        <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-[#D9A86C]/30 border-t-[#D9A86C]" />
        Đang tải trình chỉnh sửa...
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-10">
      <section aria-labelledby="h-mau">
        <SectionHeader step="01" id="h-mau" title="Chọn mẫu thiệp" note="Mỗi mẫu có hiệu ứng mở thiệp và bố cục riêng." />
        <div role="radiogroup" aria-labelledby="h-mau" className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
          {themes.map((t) => {
            const active = t.id === theme;
            return (
              <label
                key={t.id}
                className={`group relative cursor-pointer overflow-hidden rounded-2xl border p-2 transition-all duration-200 ${
                  active
                    ? "border-[#D9A86C] bg-[#D9A86C]/12 shadow-[0_12px_30px_rgba(217,168,108,0.18)]"
                    : "border-[#F4EDE1]/12 bg-white/[0.02] hover:-translate-y-0.5 hover:border-[#F4EDE1]/35"
                }`}
              >
                <input
                  type="radio"
                  name="theme"
                  value={t.id}
                  checked={active}
                  onChange={() => { setTheme(t.id); setPalette(""); }}
                  className="peer sr-only"
                />
                <div className="overflow-hidden rounded-xl bg-[#0D0B09]">
                  {/* eslint-disable-next-line @next/next/no-img-element -- ảnh chụp sẵn của mẫu */}
                  <img
                    src={t.poster}
                    alt=""
                    width={600}
                    height={1233}
                    loading="lazy"
                    className="aspect-[600/1233] w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <span className={`mt-2.5 block px-1 pb-1 text-[14px] font-medium leading-tight ${active ? "text-[#D9A86C]" : "text-[#F4EDE1]"}`}>
                  {t.name}
                </span>
                <span
                  aria-hidden="true"
                  className={`absolute right-3.5 top-3.5 grid h-6 w-6 place-items-center rounded-full bg-[#D9A86C] text-[13px] font-bold text-[#1A140F] shadow-md ${active ? "" : "hidden"}`}
                >
                  ✓
                </span>
                <span className="pointer-events-none absolute inset-0 hidden rounded-2xl ring-2 ring-[#D9A86C] ring-offset-2 ring-offset-[#14110F] peer-focus-visible:block" />
              </label>
            );
          })}
        </div>

        {current && current.topics.length > 1 && (
          <fieldset className={`${subCard} mt-5`}>
            <legend className="px-1 text-[13px] font-medium tracking-wide text-[#D8CCB6]">Chủ đề của mẫu {current.name}</legend>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {[{ id: "", name: "Mặc định", swatch: [] as string[] }, ...current.topics].map((p) => {
                const active = p.id === palette;
                return (
                  <label
                    key={p.id}
                    className={`inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-[14px] transition-all has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#D9A86C] ${
                      active
                        ? "border-[#D9A86C] bg-[#D9A86C]/14 font-medium text-[#F4EDE1]"
                        : "border-[#F4EDE1]/12 bg-white/[0.02] text-[#C9BCA6] hover:border-[#F4EDE1]/35 hover:text-[#F4EDE1]"
                    }`}
                  >
                    <input type="radio" name="palette" value={p.id} checked={active} onChange={() => setPalette(p.id)} className="sr-only" />
                    {p.swatch.length > 0 && (
                      <span
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/25"
                        style={{ background: `linear-gradient(135deg, ${p.swatch[0]} 50%, ${p.swatch[1] || p.swatch[0]} 50%)` }}
                      />
                    )}
                    {p.name}
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}
      </section>

      <section className={card} aria-labelledby="h-doi">
        <SectionHeader step="02" id="h-doi" title="Cô dâu và chú rể" note="Tên ngắn gọn sẽ hiện nổi bật trên bìa thiệp." />
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="groom" className={label}>Tên chú rể</label>
            <input
              id="groom"
              required
              maxLength={30}
              value={groom}
              onChange={(e) => setGroom(e.target.value)}
              placeholder="Nhật Minh"
              autoComplete="off"
              className={field}
            />
          </div>
          <div>
            <label htmlFor="bride" className={label}>Tên cô dâu</label>
            <input
              id="bride"
              required
              maxLength={30}
              value={bride}
              onChange={(e) => setBride(e.target.value)}
              placeholder="Thanh Trúc"
              autoComplete="off"
              className={field}
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="h-le" className="flex flex-col gap-4">
        <SectionHeader step="03" id="h-le" title="Ngày giờ và địa điểm" note="Có thể thêm tối đa 4 buổi lễ (vu quy, thành hôn, tiệc cưới...)." />
        {events.map((e, i) => (
          <fieldset key={i} className={card}>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#F4EDE1]/10 pb-3.5">
              <legend className="text-[14px] font-semibold uppercase tracking-[0.18em] text-[#D9A86C]">Buổi {i + 1}</legend>
              <div className="flex flex-wrap items-center gap-3">
                {events.length > 1 && (
                  <label className={`inline-flex min-h-[36px] cursor-pointer items-center gap-2 rounded-full border px-3.5 text-[13px] transition-colors ${
                    main === i
                      ? "border-[#D9A86C]/60 bg-[#D9A86C]/15 font-medium text-[#D9A86C]"
                      : "border-[#F4EDE1]/15 bg-white/[0.02] text-[#C9BCA6] hover:border-[#F4EDE1]/35"
                  }`}>
                    <input type="radio" name="main" checked={main === i} onChange={() => setMain(i)} className="sr-only" />
                    <span aria-hidden="true" className={`h-2 w-2 rounded-full ${main === i ? "bg-[#D9A86C]" : "bg-[#8F8372]/50"}`} />
                    Buổi chính của thiệp
                  </label>
                )}
                {events.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      setEvents((l) => l.filter((_, j) => j !== i));
                      setMain((m) => (m === i ? 0 : m > i ? m - 1 : m));
                    }}
                    className="inline-flex min-h-[36px] cursor-pointer items-center rounded-full border border-[#F0A08A]/25 px-3.5 text-[13px] text-[#F0A08A] transition-colors hover:bg-[#F0A08A]/10"
                  >
                    Bỏ buổi này
                  </button>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor={`t${i}`} className={label}>Tên buổi lễ</label>
                <input
                  id={`t${i}`}
                  list="ten-le"
                  required
                  maxLength={40}
                  value={e.title}
                  onChange={(ev) => patchEvent(i, { title: ev.target.value })}
                  placeholder="Lễ thành hôn"
                  className={field}
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {TITLES.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => patchEvent(i, { title: preset })}
                      className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[12px] transition-colors ${
                        e.title === preset
                          ? "border-[#D9A86C]/60 bg-[#D9A86C]/15 text-[#D9A86C]"
                          : "border-[#F4EDE1]/10 bg-white/[0.02] text-[#A89B86] hover:border-[#F4EDE1]/25 hover:text-[#E9DFCD]"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor={`d${i}`} className={label}>Ngày và giờ</label>
                <input
                  id={`d${i}`}
                  type="datetime-local"
                  required
                  value={e.date}
                  onChange={(ev) => patchEvent(i, { date: ev.target.value })}
                  className={`${field} [color-scheme:dark]`}
                />
              </div>

              <div>
                <label htmlFor={`v${i}`} className={label}>Địa điểm</label>
                <input
                  id={`v${i}`}
                  required
                  maxLength={80}
                  value={e.venue}
                  onChange={(ev) => patchEvent(i, { venue: ev.target.value })}
                  placeholder="Nhà hàng Bên Sông"
                  className={field}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor={`a${i}`} className={label}>Địa chỉ chi tiết (không bắt buộc)</label>
                <input
                  id={`a${i}`}
                  maxLength={120}
                  value={e.address}
                  onChange={(ev) => patchEvent(i, { address: ev.target.value })}
                  placeholder="12 Lê Lợi, Thành phố Huế"
                  className={field}
                />
              </div>
            </div>
          </fieldset>
        ))}

        <datalist id="ten-le">{TITLES.map((t) => <option key={t} value={t} />)}</datalist>

        <div className="flex flex-wrap items-end justify-between gap-4">
          {events.length < 4 ? (
            <button type="button" onClick={() => setEvents((l) => [...l, blankEvent()])} className={ghost}>
              + Thêm buổi lễ
            </button>
          ) : (
            <span />
          )}
          <div className="w-full sm:max-w-xs">
            <label htmlFor="city" className={label}>Tỉnh hoặc thành phố (không bắt buộc)</label>
            <input id="city" maxLength={40} value={city} onChange={(e) => setCity(e.target.value)} placeholder="Huế" className={field} />
          </div>
        </div>
      </section>

      <section className={card} aria-labelledby="h-mung">
        <SectionHeader
          step="04"
          id="h-mung"
          title="Mừng cưới"
          note="Không bắt buộc. Điền tài khoản nào thì thiệp hiện mã QR chuyển khoản của tài khoản đó."
        />
        <div className="flex flex-col gap-4">
          {WHO.map((who, i) => (
            <div key={who} className={subCard}>
              <p className="mb-3.5 text-[13px] font-semibold uppercase tracking-[0.16em] text-[#D9A86C]">
                Tài khoản {who.toLowerCase()}
              </p>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor={`b${i}`} className={label}>Ngân hàng của {who.toLowerCase()}</label>
                  <div className="relative">
                    <select
                      id={`b${i}`}
                      value={accounts[i].bankCode}
                      onChange={(e) => patchAccount(i, { bankCode: e.target.value })}
                      className={`${field} appearance-none pr-10 [color-scheme:dark]`}
                    >
                      <option value="">Không dùng</option>
                      {banks.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
                    </select>
                    <span aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#A89B86]">
                      <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4">
                        <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </div>
                </div>
                <div>
                  <label htmlFor={`n${i}`} className={label}>Số tài khoản</label>
                  <input
                    id={`n${i}`}
                    inputMode="numeric"
                    pattern="[0-9]{6,20}"
                    maxLength={20}
                    value={accounts[i].number}
                    onChange={(e) => patchAccount(i, { number: e.target.value.replace(/\D/g, "") })}
                    required={!!accounts[i].bankCode}
                    placeholder="0123456789"
                    className={field}
                  />
                </div>
                <div>
                  <label htmlFor={`o${i}`} className={label}>Tên chủ tài khoản</label>
                  <input
                    id={`o${i}`}
                    maxLength={40}
                    value={accounts[i].name}
                    onChange={(e) => patchAccount(i, { name: e.target.value })}
                    required={!!accounts[i].bankCode}
                    placeholder="DOAN NHAT MINH"
                    className={field}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={card} aria-labelledby="h-dc">
        <SectionHeader step="05" id="h-dc" title="Địa chỉ thiệp và hiển thị" />
        <label htmlFor="slug" className={label}>Khách mở thiệp bằng đường dẫn này</label>
        <div className={`${fieldGroup} overflow-hidden`}>
          <span className="flex min-h-[48px] items-center border-r border-[#F4EDE1]/10 bg-white/[0.03] px-3.5 font-mono text-[14px] text-[#A89B86]">
            /t/
          </span>
          <input
            id="slug"
            required
            minLength={3}
            maxLength={64}
            pattern="[a-z0-9]([a-z0-9\-]*[a-z0-9])?"
            value={address}
            readOnly={!!editing}
            onChange={(e) => { setSlugTouched(true); setSlug(e.target.value.toLowerCase()); }}
            placeholder="nhat-minh-thanh-truc"
            className={`min-h-[46px] min-w-0 flex-1 bg-transparent px-3 font-mono text-[15px] text-[#F4EDE1] placeholder:text-[#8A7D6B] focus:outline-none ${editing ? "opacity-65" : ""}`}
          />
          <span className="flex min-h-[48px] items-center border-l border-[#F4EDE1]/10 bg-white/[0.03] px-3.5 font-mono text-[14px] text-[#A89B86]">
            /
          </span>
        </div>
        <p className="mt-2 text-[13px] text-[#A89B86]">
          {editing ? "Địa chỉ không đổi được sau khi tạo, vì khách đã nhận liên kết." : "Chữ không dấu, số và dấu gạch ngang, từ 3 ký tự."}
        </p>

        <label className={`${subCard} mt-6 flex cursor-pointer items-center justify-between gap-4 transition-colors hover:border-[#F4EDE1]/20`}>
          <div>
            <span className="block text-[15px] font-medium text-[#F4EDE1]">Công khai thiệp để khách mở được</span>
            <span className="mt-0.5 block text-[13px] text-[#A89B86]">Bỏ chọn thì chỉ bạn xem được và thiệp chưa nhận hồi âm.</span>
          </div>
          <span className="relative inline-flex shrink-0 items-center">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} className="peer sr-only" />
            <span className="h-7 w-12 rounded-full border border-[#F4EDE1]/20 bg-white/[0.08] transition-colors peer-checked:border-[#D9A86C] peer-checked:bg-[#D9A86C] peer-focus-visible:ring-2 peer-focus-visible:ring-[#D9A86C]/50" />
            <span className="pointer-events-none absolute left-1 h-5 w-5 rounded-full bg-[#F4EDE1] shadow transition-transform peer-checked:translate-x-5 peer-checked:bg-[#1A140F]" />
          </span>
        </label>
      </section>

      {error && (
        <p role="alert" className="rounded-xl border border-[#F0A08A]/30 bg-[#F0A08A]/10 px-4 py-3 text-[15px] text-[#F0A08A]">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button type="submit" disabled={saving} className={primary}>
          {saving ? "Đang lưu..." : editing ? "Lưu thay đổi" : "Tạo thiệp"}
        </button>
        <Link href="/quan-ly/" className={ghost}>Quay lại</Link>
      </div>
    </form>
  );
}
