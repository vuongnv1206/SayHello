"use client";
import { useMemo, useState, useSyncExternalStore } from "react";
import qrcode from "qrcode-generator";
import { card, field, ghost, label, primary, subCard } from "@/components/couple-styles";
import { announceLink, announceMessage, guestLink, inviteMessage, parseNames } from "@/lib/share";

const never = () => () => {};

function qrImage(link: string) {
  const qr = qrcode(0, "M");
  qr.addData(link);
  qr.make();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qr.createSvgTag({ cellSize: 8, margin: 32, scalable: true }))}`;
}

const read = (key: string) => {
  try { return window.localStorage.getItem(key) || ""; } catch { return ""; }
};

export function ShareLinks({ slug }: { slug: string }) {
  const key = `sayhello:khach-moi:${slug}`;
  const origin = useSyncExternalStore(never, () => window.location.origin, () => "");
  const saved = useSyncExternalStore(never, () => read(key), () => "");
  const [typed, setTyped] = useState<string | null>(null);
  const [copied, setCopied] = useState("");
  const [shown, setShown] = useState<string | null>(null); // khách đang xem mã QR; "" là link chung
  const text = typed ?? saved;
  const names = useMemo(() => parseNames(text), [text]);

  function change(value: string) {
    setTyped(value);
    try { window.localStorage.setItem(key, value); } catch { /* trình duyệt chặn lưu thì vẫn dùng được trong phiên */ }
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

  const qr = (name: string) => {
    const link = guestLink(origin, slug, name);
    return (
      <div className="mt-3 flex flex-col items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- ảnh QR dựng tại chỗ dạng data URL */}
        <img src={qrImage(link)} alt={`Mã QR thiệp ${name ? `gửi ${name}` : "chung"}`} width={220} height={220} className="rounded-xl bg-white" />
        <a className={ghost} href={qrImage(link)} download={`qr-${slug}${name ? `-${names.indexOf(name) + 1}` : ""}.svg`}>Tải mã QR</a>
      </div>
    );
  };

  const general = guestLink(origin, slug, "");
  const announce = announceLink(origin, slug, "");
  return (
    <section className={`${card} mt-12`} aria-labelledby="h-share">
      <h2 id="h-share" className="font-[family-name:var(--font-serif)] text-[28px] font-medium text-[#F4EDE1]">Gửi thiệp cho khách</h2>
      <p className="mt-1 text-[15px] text-[#C9BCA6]">Khách chỉ mở được khi thiệp đã công khai. Danh sách tên dưới đây chỉ lưu trên máy này.</p>

      <div className={`${subCard} mt-5`}>
        <p className="text-[13px] font-medium text-[#D8CCB6]">Link chung</p>
        <p className="mt-1 font-mono text-[13px] text-[#A89B86] [overflow-wrap:anywhere]">{general}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={ghost} onClick={() => copy("chung", general)}>{said("chung", "Chép link")}</button>
          <button type="button" className={ghost} aria-expanded={shown === ""} onClick={() => setShown(shown === "" ? null : "")}>Mã QR</button>
        </div>
        {shown === "" && origin && qr("")}
      </div>

      <div className={`${subCard} mt-3`}>
        <p className="text-[13px] font-medium text-[#D8CCB6]">Thiệp báo hỷ</p>
        <p className="mt-1 text-[14px] text-[#C9BCA6]">Gửi người bạn báo tin nhưng không mời tiệc: cùng mẫu, chỉ ghi lễ thành hôn hoặc vu quy, không có phiếu hồi âm và mừng cưới.</p>
        <p className="mt-1 font-mono text-[13px] text-[#A89B86] [overflow-wrap:anywhere]">{announce}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={ghost} onClick={() => copy("bao-hy", announce)}>{said("bao-hy", "Chép link báo hỷ")}</button>
          <a className={ghost} href={announce} target="_blank" rel="noopener">Xem thiệp báo hỷ</a>
        </div>
      </div>

      <label htmlFor="share-names" className={`${label} mt-6`}>Tên khách, mỗi dòng một người hoặc một gia đình</label>
      <textarea id="share-names" className={`${field} py-3`} rows={5} value={text} onChange={(e) => change(e.target.value)} placeholder={"Cô Hoa\nGia đình anh Nam\nBạn Linh"} />

      {names.length > 0 && (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[14px] text-[#C9BCA6]">{names.length} khách</p>
            <button type="button" className={primary} onClick={() => copy("tat-ca", names.map((n) => `${n}\t${guestLink(origin, slug, n)}`).join("\n"))}>
              {said("tat-ca", "Chép cả danh sách")}
            </button>
          </div>
          <ul className="mt-4 grid gap-3" aria-label="Link riêng từng khách">
            {names.map((name) => {
              const link = guestLink(origin, slug, name);
              return (
                <li key={name} className={subCard}>
                  <p className="text-[16px] font-medium text-[#F4EDE1] [overflow-wrap:anywhere]">{name}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" className={ghost} onClick={() => copy(`loi-moi:${name}`, inviteMessage(name, link))}>{said(`loi-moi:${name}`, "Chép lời mời")}</button>
                    <button type="button" className={ghost} onClick={() => copy(`link:${name}`, link)}>{said(`link:${name}`, "Chép link")}</button>
                    <button type="button" className={ghost} onClick={() => copy(`bao-hy:${name}`, announceMessage(name, announceLink(origin, slug, name)))}>{said(`bao-hy:${name}`, "Chép lời báo hỷ")}</button>
                    <button type="button" className={ghost} aria-expanded={shown === name} onClick={() => setShown(shown === name ? null : name)}>Mã QR</button>
                    <a className={ghost} href={link} target="_blank" rel="noopener">Xem thử</a>
                  </div>
                  {shown === name && origin && qr(name)}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
