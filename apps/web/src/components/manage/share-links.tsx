"use client";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { ShareImages } from "../share-images";
import { Collapsible } from "radix-ui";
import { guestDisplayName } from "@sayhello/engine/guest-input";
import { Select } from "@/components/ui/form-controls";
import qrcode from "qrcode-generator";
import { card, field, ghost, label, primary, subCard } from "@/components/ui/couple-styles";
import { announceLink, announceMessage, guestLink, personalMessage, senders, inviteMessage, parseEntries, qrSheet, remindMessage, repliedNames } from "@/lib/share";

const never = () => () => {};

function makeQr(link: string) {
  const qr = qrcode(0, "M");
  qr.addData(link);
  qr.make();
  return qr;
}

function qrImage(link: string) {
  const qr = makeQr(link);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qr.createSvgTag({ cellSize: 8, margin: 32, scalable: true }))}`;
}

function downloadQr(link: string, filename: string) {
  const qr = makeQr(link);
  const count = qr.getModuleCount();
  // Keep four white modules around the code and use whole pixels for every cell.
  const cell = Math.ceil(1024 / (count + 8));
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = (count + 8) * cell;
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#000";
  for (let y = 0; y < count; y++) {
    for (let x = 0; x < count; x++) {
      if (qr.isDark(y, x)) ctx.fillRect((x + 4) * cell, (y + 4) * cell, cell, cell);
    }
  }
  const a = document.createElement("a");
  a.download = filename + ".png";
  a.href = canvas.toDataURL("image/png");
  a.click();
  return true;
}

const read = (key: string) => {
  try { return window.localStorage.getItem(key) || ""; } catch { return ""; }
};

export function ShareLinks({ slug, replied }: { slug: string; replied: string[] }) {
  const key = `sayhello:khach-moi:${slug}`;
  const origin = useSyncExternalStore(never, () => window.location.origin, () => "");
  const [text, setText] = useState("");
  const [revision, setRevision] = useState<number | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [syncMessage, setSyncMessage] = useState("Đang đọc danh sách…");
  const [copied, setCopied] = useState("");
  const [shown, setShown] = useState<string | null>(null); // khách đang xem mã QR; "" là link chung
  const entries = useMemo(() => parseEntries(text), [text]);
  const names = useMemo(() => entries.map((e) => e.name), [entries]);
  const done = useMemo(() => repliedNames(names, replied), [names, replied]);
  const [onlyWaiting, setOnlyWaiting] = useState(false);
  const listed = onlyWaiting ? entries.filter((e) => !done.has(e.name)) : entries;

  useEffect(() => {
    let active = true;
    fetch(`/api/cua-toi/thiep/${slug}/danh-sach/`).then(async (r) => {
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      if (!active) return;
      const legacy = data.revision === 0 && !data.text ? read(key) : "";
      setText(legacy || data.text); setRevision(data.revision); setDirty(!!legacy);
      setSyncMessage(legacy ? "Đã khôi phục danh sách trên máy này. Bấm Lưu danh sách để đồng bộ." : "Danh sách đã đồng bộ.");
    }).catch((e) => { if (active) setSyncMessage(e.message); });
    return () => { active = false; };
  }, [slug, key]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function saveList() {
    setSaving(true);
    try {
      const r = await fetch(`/api/cua-toi/thiep/${slug}/danh-sach/`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, revision }) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      setRevision(data.revision); setDirty(false); setSyncMessage("Danh sách đã đồng bộ.");
      try { window.localStorage.removeItem(key); } catch { /* dữ liệu đã ở DB */ }
    } catch (e) { setSyncMessage(e instanceof Error ? e.message : "Chưa lưu được danh sách"); }
    finally { setSaving(false); }
  }

  // thiệp chưa có buổi lễ thành hôn hay vu quy thì trang báo hỷ trả 404: không mời chép link
  const [news, setNews] = useState(false);
  useEffect(() => {
    const abort = new AbortController();
    fetch(`/api/cua-toi/thiep/${encodeURIComponent(slug)}/`, {signal:abort.signal})
      .then(r => r.ok ? r.json() : null)
      .then(data => setNews(data?.item?.theme === "tin-hy"))
      .catch(() => {});
    return () => abort.abort();
  }, [slug]);
  const [canAnnounce, setCanAnnounce] = useState(true);
  useEffect(() => {
    fetch(`/t/${slug}/bao-hy/`).then((r) => setCanAnnounce(r.status !== 404)).catch(() => {});
  }, [slug]);

  function printSheet() {
    const sheet = window.open("", "_blank");
    if (!sheet) return setCopied("chan:in");
    sheet.document.write(qrSheet(listed.map((e) => ({ name: e.name, image: qrImage(guestLink(origin, slug, e.name, e.group)) }))));
    sheet.document.close();
    // chờ ảnh QR dựng xong rồi mới mở hộp thoại in
    Promise.all([...sheet.document.images].map((img) => img.decode().catch(() => {}))).then(() => sheet.print());
  }

  function change(value: string) {
    setText(value); setDirty(true); setSyncMessage("Có thay đổi chưa lưu.");
  }

  async function copy(id: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(id);
    } catch {
      setCopied(`loi:${id}`);
    }
  }
  const said = (id: string, idle: string) => (copied === id ? "Đã chép" : copied === `loi:${id}` ? "Chưa chép được" : idle);

  const qr = (name: string, group = "") => {
    const link = guestLink(origin, slug, name, group);
    const image = qrImage(link);
    const suffix = name.normalize("NFC").replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
    const filename = "qr-" + slug + (name ? "-" + (suffix || "rieng") : "");
    return (
      <div className="mt-3 flex flex-col items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- ảnh QR dựng tại chỗ dạng data URL */}
        <img src={image} alt={`Mã QR thiệp ${name ? `gửi ${name}` : "chung"}`} width={220} height={220} className="rounded-[6px] bg-white" />
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button type="button" className={ghost} onClick={() => {
            if (!downloadQr(link, filename)) setCopied("qr-error:" + link);
          }}>Tải mã QR PNG</button>
          <a className="inline-flex min-h-11 items-center text-sm underline underline-offset-4" href={image} download={filename + ".svg"}>Tải SVG</a>
        </div>
        {copied === "qr-error:" + link && <p role="status">Chưa tạo được PNG. Bạn có thể tải SVG.</p>}
      </div>
    );
  };

  const [recipient, setRecipient] = useState("");
  const [sender, setSender] = useState(senders[0]);
  const person = guestDisplayName(recipient);
  const url = guestLink(origin, slug, person);
  const message = personalMessage(person, url, sender, news);
  const linkKey = "direct-link:" + url;
  const noteKey = "direct-message:" + message;
  const canShare = useSyncExternalStore(never, () => {
    try {
      return typeof navigator.share === "function" && (!navigator.canShare || navigator.canShare({text:message}));
    } catch { return false; }
  }, () => false);
  async function shareMessage() {
    setCopied("");
    try {
      // The invitation already contains the personalized link.
      await navigator.share({text:message});
    } catch (err) {
      if (!(err instanceof Error && err.name === "AbortError")) setCopied("share-error:" + message);
    }
  }
  const manual = copied === "loi:" + linkKey ? url : copied === "loi:" + noteKey ? message : "";
  const announce = announceLink(origin, slug, "");
  return (
    <section className={`${card} mt-12`} aria-labelledby="h-share">
      <h2 id="h-share" className="font-[family-name:var(--font-serif)] text-[28px] font-medium text-ink">Gửi thiệp cho khách</h2>
      <p className="mt-1 text-base text-ink-muted">Chỉ gửi khi thiệp đã công khai. Để trống tên nếu bạn muốn dùng link chung.</p>
      <div className={`${subCard} mt-5`}>
        <label className={label} htmlFor="share-recipient">Tên khách trên thiệp</label>
        <div className="flex items-center gap-2">
          <input id="share-recipient" className={`${field} min-w-0 !text-base`} value={recipient} autoComplete="off"
            placeholder="Ví dụ Cô Hoa hoặc Gia đình anh Nam" maxLength={60}
            onChange={e => { setRecipient(e.target.value); setCopied(""); setShown(null); }} />
          {recipient && <button type="button" className="min-h-11 shrink-0 text-sm underline" onClick={() => {
            setRecipient(""); setCopied(""); setShown(null);
            document.getElementById("share-recipient")?.focus();
          }}>Xóa tên</button>}
        </div>
        <div className="mt-4">
          <p className={label}>Cách xưng hô</p>
          <Select ariaLabel="Cách xưng hô" value={sender} onChange={value => {setSender(value); setCopied("");}}>
            {senders.map(item => <option key={item} value={item}>{item}</option>)}
          </Select>
        </div>
        <p className="mt-4 whitespace-pre-line text-base text-ink [overflow-wrap:anywhere]" data-share-message>{message}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {canShare && <button type="button" className={primary} disabled={!origin} onClick={shareMessage}>
            {news ? "Chia sẻ lời báo hỷ" : "Chia sẻ lời mời"}
          </button>}
          <button type="button" className={canShare ? ghost : primary} disabled={!origin} onClick={() => copy(noteKey, message)}>
            {said(noteKey, news ? "Chép lời báo hỷ" : "Chép lời mời")}
          </button>
          <button type="button" className={ghost} disabled={!origin} onClick={() => copy(linkKey, url)}>{said(linkKey, person ? "Chép link riêng" : "Chép link chung")}</button>
          <a className={ghost} href={url} target="_blank" rel="noopener">Xem thiệp</a>
          <button type="button" className={ghost} aria-expanded={shown === ""} onClick={() => setShown(shown === "" ? null : "")}>Mã QR</button>
        </div>
        {copied === "share-error:" + message && <p role="status" className="mt-2 text-sm">Chưa chia sẻ được. Bạn có thể chép tin nhắn để gửi.</p>}
        <ShareImages slug={slug}/>
        {manual && <label className="mt-3 block text-sm">Chọn và sao chép thủ công
          <textarea readOnly rows={3} value={manual} onFocus={e=>e.target.select()} className={field} />
        </label>}
        {shown === "" && origin && qr(person)}
      </div>

      {!news && <details className={`group ${subCard} mt-3`}>
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[14px] font-medium text-ink [&::-webkit-details-marker]:hidden">
          <span>Tuỳ chọn thêm: thiệp báo hỷ</span>
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-4 w-4 shrink-0 text-accent transition-transform duration-150 group-open:rotate-180">
            <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>
        <p className="mt-1 text-[14px] text-ink-muted">Gửi người bạn báo tin nhưng không mời tiệc: cùng mẫu, chỉ ghi lễ thành hôn hoặc vu quy, không có phiếu hồi âm và mừng cưới.</p>
        {canAnnounce ? <>
        <p className="mt-1 font-mono text-[13px] text-ink-muted [overflow-wrap:anywhere]">{announce}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={ghost} onClick={() => copy("bao-hy", announce)}>{said("bao-hy", "Chép link báo hỷ")}</button>
          <a className={ghost} href={announce} target="_blank" rel="noopener">Xem thiệp báo hỷ</a>
        </div>
        </> : <p className="mt-2 text-[14px] text-accent">Thiệp chưa có thiệp báo hỷ: hãy thêm buổi “Lễ thành hôn” hoặc “Lễ vu quy”.</p>}
      </details>}

      <Collapsible.Root className="mt-4">
        <Collapsible.Trigger className={ghost}>Danh sách khách mời{entries.length ? " (" + entries.length + ")" : ""}</Collapsible.Trigger>
        <Collapsible.Content>
      <label htmlFor="share-names" className={`${label} mt-6`}>Tên khách, mỗi dòng một người hoặc một gia đình (có thể kèm nhóm: <span className="font-mono text-accent">Tên, Nhà trai</span>)</label>
      <textarea id="share-names" className={`${field} py-3`} rows={5} value={text} disabled={revision === null || saving} onChange={(e) => change(e.target.value)} placeholder={"Cô Hoa, Nhà gái\nGia đình anh Nam, Nhà trai\nBạn Linh"} />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" className={primary} disabled={revision === null || !dirty || saving} onClick={saveList}>{saving ? "Đang lưu…" : "Lưu danh sách"}</button>
        <button type="button" className={ghost} onClick={() => copy("sao-luu", text)}>{said("sao-luu", "Chép bản sao danh sách")}</button>
        <button type="button" className={ghost} onClick={() => window.location.reload()}>Tải lại danh sách</button>
        <p role="status" className="text-[14px] text-ink-muted">{syncMessage}</p>
      </div>

      {entries.length > 0 && (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[14px] text-ink-muted">{entries.length} khách · {done.size} đã hồi âm</p>
            <button type="button" className={primary} onClick={() => copy("tat-ca", entries.map((e) => `${e.name}\t${guestLink(origin, slug, e.name, e.group)}`).join("\n"))}>
              {said("tat-ca", "Chép cả danh sách")}
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={ghost} aria-pressed={onlyWaiting} onClick={() => setOnlyWaiting(!onlyWaiting)}>
              {onlyWaiting ? "Xem tất cả khách" : "Chỉ khách chưa hồi âm"}
            </button>
            <button type="button" className={ghost} disabled={!listed.length} onClick={printSheet}>{copied === "chan:in" ? "Trình duyệt chặn cửa sổ in" : "In tờ mã QR"}</button>
          </div>
          <p className="mt-2 text-[13px] text-ink-muted">Hồi âm được ghép theo tên: khách sửa tên khi gửi phiếu thì vẫn nằm trong nhóm chưa hồi âm. Dán trực tiếp từ Excel/Google Sheets 2 cột (Tên &amp; Nhóm) sẽ tự gắn tham số lọc buổi.</p>
          <ul className="mt-4 grid gap-3" aria-label="Link riêng từng khách">
            {listed.map(({ name, group }) => {
              const link = guestLink(origin, slug, name, group);
              return (
                <li key={name} className={subCard}>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[16px] font-medium text-ink [overflow-wrap:anywhere]">{name}</p>
                    {group && (
                      <span className="rounded-[6px] border border-line-strong bg-subtle/70 px-2.5 py-0.5 text-[13px] text-ink-muted">
                        {group}
                      </span>
                    )}
                    {done.has(name) && <span className="text-[13px] text-accent">· Đã hồi âm</span>}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" className={ghost} onClick={() => copy(`loi-moi:${name}`, news ? announceMessage(name, link) : inviteMessage(name, link))}>{said(`loi-moi:${name}`, news ? "Chép lời báo hỷ" : "Chép lời mời")}</button>
                    {!news && !done.has(name) && <button type="button" className={ghost} onClick={() => copy(`nhac:${name}`, remindMessage(name, link))}>{said(`nhac:${name}`, "Chép lời nhắc")}</button>}
                    <button type="button" className={ghost} onClick={() => copy(`link:${name}`, link)}>{said(`link:${name}`, "Chép link")}</button>
                    {!news && canAnnounce && <button type="button" className={ghost} onClick={() => copy(`bao-hy:${name}`, announceMessage(name, announceLink(origin, slug, name)))}>{said(`bao-hy:${name}`, "Chép lời báo hỷ")}</button>}
                    <button type="button" className={ghost} aria-expanded={shown === name} onClick={() => setShown(shown === name ? null : name)}>Mã QR</button>
                    <a className={ghost} href={link} target="_blank" rel="noopener">Xem thử</a>
                  </div>
                  {shown === name && origin && qr(name, group)}
                </li>
              );
            })}
          </ul>
        </>
      )}
        </Collapsible.Content>
      </Collapsible.Root>
    </section>
  );
}
