"use client";

import { card, field, label, subCard } from "@/components/ui/couple-styles";
import { SectionHeader, Select } from "@/components/ui/form-controls";
import { FAMILY_FIELDS, SIDES, type Family } from "../types";

export function CoupleInfoSection({
  groom, bride, groomFull, brideFull, order, families, hasFamilies,
  onGroom, onBride, onGroomFull, onBrideFull, onOrder, onPatchFamily,
}: {
  groom: string; bride: string; groomFull: string; brideFull: string; order: string;
  families: Family[]; hasFamilies: boolean;
  onGroom: (v: string) => void; onBride: (v: string) => void;
  onGroomFull: (v: string) => void; onBrideFull: (v: string) => void;
  onOrder: (v: string) => void;
  onPatchFamily: (i: number, patch: Partial<Family>) => void;
}) {
  return (
    <section className={card} aria-labelledby="h-doi">
      <SectionHeader step="02" id="h-doi" title="Cô dâu và chú rể" note="Tên ngắn gọn sẽ hiện nổi bật trên bìa thiệp." />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="groom" className={label}>Tên chú rể</label>
          <input id="groom" required maxLength={30} value={groom} onChange={(e) => onGroom(e.target.value)} placeholder="Nhật Minh" autoComplete="off" className={field} />
        </div>
        <div>
          <label htmlFor="bride" className={label}>Tên cô dâu</label>
          <input id="bride" required maxLength={30} value={bride} onChange={(e) => onBride(e.target.value)} placeholder="Thanh Trúc" autoComplete="off" className={field} />
        </div>
        <div>
          <label htmlFor="groom-full" className={label}>Họ tên đầy đủ chú rể (không bắt buộc)</label>
          <input id="groom-full" maxLength={60} value={groomFull} onChange={(e) => onGroomFull(e.target.value)} placeholder="Đoàn Nhật Minh" autoComplete="off" className={field} />
        </div>
        <div>
          <label htmlFor="bride-full" className={label}>Họ tên đầy đủ cô dâu (không bắt buộc)</label>
          <input id="bride-full" maxLength={60} value={brideFull} onChange={(e) => onBrideFull(e.target.value)} placeholder="Huỳnh Thanh Trúc" autoComplete="off" className={field} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="order" className={label}>Thứ tự trên thiệp</label>
          <Select id="order" value={order} onChange={onOrder}>
            <option value="groom-first">Chú rể đứng trước (thiệp nhà trai)</option>
            <option value="bride-first">Cô dâu đứng trước (thiệp nhà gái, lễ vu quy)</option>
          </Select>
        </div>
      </div>

      <details open={hasFamilies || undefined} className={`${subCard} mt-5`}>
        <summary className="cursor-pointer text-[15px] font-medium text-ink">Hai gia đình (không bắt buộc)</summary>
        <p className="mt-2 text-[13px] text-ink-muted">Chỉ ghi tên, thiệp tự thêm “Ông”, “Bà”. Ô nào bỏ trống thì thiệp không hiện.</p>
        <div className="mt-4 flex flex-col gap-5">
          {SIDES.map((side, i) => (
            <fieldset key={side} className="grid gap-4 sm:grid-cols-2">
              <legend className="mb-3 text-[13px] font-semibold uppercase tracking-[0.16em] text-accent">{side}</legend>
              {FAMILY_FIELDS.map(([key, text, max, hint]) => (
                <div key={key} className={key === "address" ? "sm:col-span-2" : ""}>
                  <label htmlFor={`f${i}-${key}`} className={label}>{text} ({side.toLowerCase()})</label>
                  <input id={`f${i}-${key}`} maxLength={max} value={families[i][key]} onChange={(e) => onPatchFamily(i, { [key]: e.target.value })} placeholder={i === 0 ? hint : ""} autoComplete="off" className={field} />
                </div>
              ))}
            </fieldset>
          ))}
        </div>
      </details>
    </section>
  );
}
