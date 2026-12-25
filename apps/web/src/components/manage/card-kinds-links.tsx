"use client";
// Tuỳ chọn thêm của cùng một tấm thiệp (gập sẵn): bản mời ăn hỏi và bản cảm ơn. Khách vẫn chỉ cần link thiệp mời.
import { useParams } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { card, ghost, subCard } from "@/components/ui/couple-styles";

const never = () => () => {};

const ITEMS = [
  {
    kind: "an-hoi",
    title: "Thiệp mời ăn hỏi",
    note: "Mời dự lễ ăn hỏi, chưa có phiếu hồi âm và mừng cưới.",
    missing: "Hãy thêm buổi “Lễ ăn hỏi” khi sửa thiệp.",
    message: (link: string) => `Trân trọng kính mời tới dự lễ ăn hỏi của chúng tôi. Thiệp mời: ${link}`,
  },
  {
    kind: "cam-on",
    title: "Thiệp cảm ơn",
    note: "Gửi sau ngày cưới: lời cảm ơn, ảnh cưới và sổ lời chúc.",
    missing: "Thiệp cảm ơn chưa mở được, bạn tải lại trang sau ít phút.",
    message: (link: string) => `Chúng tôi trân trọng cảm ơn bạn đã chung vui trong ngày cưới. Thiệp cảm ơn: ${link}`,
  },
] as const;

export function CardKindsLinks() {
  const { slug } = useParams<{ slug: string }>();
  const origin = useSyncExternalStore(never, () => window.location.origin, () => "");
  const [ready, setReady] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState("");

  // trang thiệp trả 404 khi mẫu chưa có loại thiệp này hoặc thiệp chưa đủ thông tin
  useEffect(() => {
    let alive = true;
    for (const { kind } of ITEMS) {
      fetch(`/t/${slug}/${kind}/`)
        .then((r) => alive && setReady((now) => ({ ...now, [kind]: r.ok })))
        .catch(() => {});
    }
    return () => { alive = false; };
  }, [slug]);

  function copy(id: string, text: string) {
    navigator.clipboard.writeText(text).then(() => setCopied(id), () => setCopied(`loi:${id}`));
  }
  const said = (id: string, idle: string) => (copied === id ? "Đã chép" : copied === `loi:${id}` ? "Chưa chép được" : idle);

  return (
    <details className={`group ${card} mt-8`}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[17px] font-medium text-ink [&::-webkit-details-marker]:hidden">
        <span>Tuỳ chọn thêm: lời mời ăn hỏi, lời cảm ơn sau cưới</span>
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-4 w-4 shrink-0 text-accent transition-transform duration-150 group-open:rotate-180">
          <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <p className="mt-2 text-[16px] text-ink-muted">Không bắt buộc. Khách mời chỉ cần một link thiệp cưới của bạn.</p>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {ITEMS.map((item) => {
          const link = `${origin}/t/${slug}/${item.kind}/`;
          return (
            <div key={item.kind} className={subCard}>
              <h3 className="text-[17px] font-medium text-ink">{item.title}</h3>
              <p className="mt-1 text-[14px] text-ink-muted">{item.note}</p>
              {ready[item.kind] === false && <p className="mt-2 text-[14px] text-accent">{item.missing}</p>}
              {ready[item.kind] && (
                <>
                  <p className="mt-2 font-mono text-[13px] text-ink-muted [overflow-wrap:anywhere]">{link}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" className={ghost} onClick={() => copy(item.kind, link)}>{said(item.kind, "Chép link")}</button>
                    <button type="button" className={ghost} onClick={() => copy(`loi:moi:${item.kind}`, item.message(link))}>{said(`loi:moi:${item.kind}`, "Chép lời nhắn")}</button>
                    <a className={ghost} href={link} target="_blank" rel="noopener">Xem thiệp</a>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </details>
  );
}
