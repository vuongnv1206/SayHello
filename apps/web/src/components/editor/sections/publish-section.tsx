"use client";

import { card, fieldGroup, label } from "@/components/ui/couple-styles";
import { SectionHeader, Toggle } from "@/components/ui/form-controls";

export function PublishSection({
  address, editing, published, effects, fxPreset, revealStyle, accepting, news,
  fxPresets, revealStyles, onSlug, onPublished, onEffects, onFxPreset, onRevealStyle, onAccepting,
}: {
  address: string; editing: string | null; published: boolean; effects: boolean;
  fxPreset: string; revealStyle: string; accepting: boolean; news: boolean;
  fxPresets: [string, string][]; revealStyles: [string, string][];
  onSlug: (next: string) => void; onPublished: (v: boolean) => void; onEffects: (v: boolean) => void;
  onFxPreset: (v: string) => void; onRevealStyle: (v: string) => void; onAccepting: (v: boolean) => void;
}) {
  return (
    <section className={card} aria-labelledby="h-dc">
      <SectionHeader step="06" id="h-dc" title="Địa chỉ thiệp và hiển thị" />
      <label htmlFor="slug" className={label}>Khách mở thiệp bằng đường dẫn này</label>
      <div className={`${fieldGroup} overflow-hidden`}>
        <span className="flex min-h-[48px] items-center border-r border-line bg-subtle/60 px-3.5 font-mono text-[14px] text-ink-muted">/t/</span>
        <input
          id="slug"
          required
          minLength={3}
          maxLength={64}
          pattern="[a-z0-9]([a-z0-9\-]*[a-z0-9])?"
          value={address}
          readOnly={!!editing}
          onChange={(e) => onSlug(e.target.value.toLowerCase())}
          placeholder="nhat-minh-thanh-truc"
          className={`min-h-[46px] min-w-0 flex-1 bg-transparent px-3 font-mono text-[15px] text-ink placeholder:text-ink-soft focus:outline-none ${editing ? "opacity-65" : ""}`}
        />
        <span className="flex min-h-[48px] items-center border-l border-line bg-subtle/60 px-3.5 font-mono text-[14px] text-ink-muted">/</span>
      </div>
      <p className="mt-2 text-[13px] text-ink-muted">
        {editing ? "Địa chỉ không đổi được sau khi tạo, vì khách đã nhận liên kết." : "Chữ không dấu, số và dấu gạch ngang, từ 3 ký tự."}
      </p>

      <Toggle className="mt-6" title="Công khai thiệp để khách mở được" note="Bỏ chọn thì chỉ bạn xem được và thiệp chưa nhận hồi âm." checked={published} onChange={onPublished} />
      <Toggle className="mt-3" title="Hoa rơi và hiệu ứng chạm" note="Cánh hoa, tia sáng rơi và bay theo tay khách. Khi bật, khách vẫn tự tắt được bằng nút ✦ trên thiệp." checked={effects} onChange={onEffects} />

      {effects && fxPresets.length > 0 && (
        <div className="mt-3 rounded-[6px] border border-line bg-elevated/60 p-3.5">
          <p className="text-[14px] font-medium text-ink">Kiểu hiệu ứng Animation</p>
          <p className="mt-0.5 text-[13px] text-ink-muted">Chọn không khí rơi, hiệu ứng chạm và nhịp xuất hiện khi khách lướt thiệp.</p>
          <div className="mt-2.5 flex flex-wrap gap-2" role="radiogroup" aria-label="Kiểu hiệu ứng Animation">
            {fxPresets.map(([fid, flabel]) => (
              <button key={fid} type="button" aria-pressed={fxPreset === fid} onClick={() => onFxPreset(fid)} className={`inline-flex min-h-[36px] cursor-pointer items-center rounded-[6px] border px-3.5 text-[13px] font-medium transition-colors ${fxPreset === fid ? "border-accent bg-accent text-accent-ink" : "border-line-strong bg-elevated/60 text-ink-muted hover:border-accent/50 hover:text-ink"}`}>
                {flabel}
              </button>
            ))}
          </div>
        </div>
      )}

      {effects && revealStyles.length > 0 && (
        <div className="mt-3 rounded-[6px] border border-line bg-elevated/60 p-3.5">
          <p className="text-[14px] font-medium text-ink">Kiểu xuất hiện của từng khối</p>
          <p className="mt-0.5 text-[13px] text-ink-muted">Cách lời mời, ảnh và biểu mẫu hiện ra khi khách lướt tới. Bản đứng yên vẫn hiện ngay.</p>
          <div className="mt-2.5 flex flex-wrap gap-2" role="radiogroup" aria-label="Kiểu xuất hiện">
            {revealStyles.map(([rid, rlabel]) => (
              <button key={rid} type="button" aria-pressed={revealStyle === rid} onClick={() => onRevealStyle(rid)} className={`inline-flex min-h-[36px] cursor-pointer items-center rounded-[6px] border px-3.5 text-[13px] font-medium transition-colors ${revealStyle === rid ? "border-accent bg-accent text-accent-ink" : "border-line-strong bg-elevated/60 text-ink-muted hover:border-accent/50 hover:text-ink"}`}>
                {rlabel}
              </button>
            ))}
          </div>
        </div>
      )}

      <Toggle className="mt-3" title={news ? "Nhận lời chúc từ khách" : "Nhận hồi âm và lời chúc từ khách"} note={news ? "Tắt khi muốn đóng sổ lời chúc." : "Tắt khi đã chốt số bàn tiệc: khách vẫn xem được thiệp, đường đi và mã mừng cưới."} checked={accepting} onChange={onAccepting} />
    </section>
  );
}
