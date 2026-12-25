"use client";

import { card, field, ghost, label } from "@/components/ui/couple-styles";
import { WeddingDatePicker, WeddingDateTimePicker } from "@/components/ui/date-picker";
import { SectionHeader, Select } from "@/components/ui/form-controls";
import { blankEvent, TITLES, type EventForm } from "../types";

export function EventsSection({
  theme, news, events, main, city,
  onSetEvents, onSetMain, onPatchEvent, onPatchDate, onCity,
}: {
  theme: string; news: boolean; events: EventForm[]; main: number; city: string;
  onSetEvents: (updater: (list: EventForm[]) => EventForm[]) => void;
  onSetMain: (updater: (m: number) => number) => void;
  onPatchEvent: (i: number, patch: Partial<EventForm>) => void;
  onPatchDate: (i: number, date: string) => void;
  onCity: (v: string) => void;
}) {
  return (
    <section aria-labelledby="h-le" className="flex flex-col gap-4">
      {news ? (
        <div className={card}>
          <SectionHeader step="03" id="h-le" title="Ngày thành hôn" note="Tin Hỷ chỉ báo tin vui và nhận lời chúc. Có thể bỏ trống ngày. Thiệp không hiện giờ, địa chỉ, xác nhận dự tiệc hay mừng cưới." />
          <WeddingDatePicker
            label="Ngày thành hôn (tuỳ chọn)"
            value={events[main]?.date.slice(0, 10) || ""}
            onChange={(iso) => onPatchDate(main, iso ? `${iso}T12:00` : "")}
          />
        </div>
      ) : (
        <>
          <SectionHeader step="03" id="h-le" title="Ngày giờ và địa điểm" note="Có thể thêm tối đa 4 buổi lễ (vu quy, thành hôn, tiệc cưới...)." />
          {events.map((e, i) => (
            <fieldset key={i} className={card}>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3.5">
                <legend className="text-[14px] font-semibold uppercase tracking-[0.18em] text-accent">Buổi {i + 1}</legend>
                <div className="flex flex-wrap items-center gap-3">
                  {events.length > 1 && (
                    <label className={`inline-flex min-h-[36px] cursor-pointer items-center gap-2 rounded-[6px] border px-3.5 text-[13px] transition-colors ${main === i ? "border-accent/60 bg-accent-soft font-medium text-accent" : "border-line-strong bg-elevated/60 text-ink-muted hover:border-accent"}`}>
                      <input type="radio" name="main" checked={main === i} onChange={() => onSetMain(() => i)} className="sr-only" />
                      <span aria-hidden="true" className={`h-2 w-2 rounded-[6px] ${main === i ? "bg-accent" : "bg-line-strong"}`} />
                      Buổi chính của thiệp
                    </label>
                  )}
                  {events.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        onSetEvents((l) => l.filter((_, j) => j !== i));
                        onSetMain((m) => (m === i ? 0 : m > i ? m - 1 : m));
                      }}
                      className="inline-flex min-h-[36px] cursor-pointer items-center rounded-[6px] border border-danger-border px-3.5 text-[13px] text-danger transition-colors hover:bg-danger-soft"
                    >
                      Bỏ buổi này
                    </button>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor={`t${i}`} className={label}>Tên buổi lễ</label>
                  <input id={`t${i}`} list="ten-le" required maxLength={40} value={e.title} onChange={(ev) => onPatchEvent(i, { title: ev.target.value })} placeholder="Lễ thành hôn" className={field} />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {TITLES.map((preset) => (
                      <button key={preset} type="button" onClick={() => onPatchEvent(i, { title: preset })} className={`cursor-pointer rounded-[6px] border px-2.5 py-1 text-[13px] transition-colors ${e.title === preset ? "border-accent/60 bg-accent-soft text-accent" : "border-line bg-elevated/60 text-ink-muted hover:border-line-strong hover:text-ink"}`}>
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor={`d${i}`} className={label}>Ngày và giờ</label>
                  <WeddingDateTimePicker id={`d${i}`} required value={e.date} onChange={(next) => onPatchDate(i, next)} />
                </div>

                <div>
                  {theme === "hai-mien" && (
                    <div className="mb-4 grid gap-3">
                      <label className={label}>Địa phương trên bìa
                        <input id={`region${i}`} maxLength={36} className={field} value={e.region || ""} placeholder="Ví dụ, Huế" onChange={(ev) => onPatchEvent(i, { region: ev.target.value })} />
                      </label>
                      <div>
                        <label htmlFor={`family${i}`} className={label}>Chân dung trong lịch</label>
                        <Select id={`family${i}`} value={e.familyRole || ""} onChange={(next) => onPatchEvent(i, { familyRole: next })}>
                          <option value="">Không gắn chân dung</option>
                          <option value="bride">Cô dâu</option>
                          <option value="groom">Chú rể</option>
                        </Select>
                      </div>
                    </div>
                  )}
                  <label htmlFor={`v${i}`} className={label}>Địa điểm</label>
                  <input id={`v${i}`} required maxLength={80} value={e.venue} onChange={(ev) => onPatchEvent(i, { venue: ev.target.value })} placeholder="Nhà hàng Bên Sông" className={field} />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor={`l${i}`} className={label}>Ngày âm lịch (không bắt buộc)</label>
                  <input id={`l${i}`} maxLength={40} value={e.lunar} onChange={(ev) => onPatchEvent(i, { lunar: ev.target.value })} placeholder="Nhằm ngày 25 tháng 9 năm Đinh Mùi" className={field} />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor={`a${i}`} className={label}>Địa chỉ chi tiết (không bắt buộc)</label>
                  <input id={`a${i}`} maxLength={120} value={e.address} onChange={(ev) => onPatchEvent(i, { address: ev.target.value })} placeholder="12 Lê Lợi, Thành phố Huế" className={field} />
                </div>

                {theme === "bien-som" && (
                  <div className="sm:col-span-2">
                    <label htmlFor={`arrival-${i}`} className={label}>Hướng dẫn đến nơi (không bắt buộc)</label>
                    <textarea id={`arrival-${i}`} rows={2} maxLength={240} value={e.arrival || ""} onChange={(ev) => onPatchEvent(i, { arrival: ev.target.value })} placeholder="Ví dụ, xe đón tại sảnh chính lúc 15:15. Lối xuống biển ở bên phải." className={`${field} py-3`} />
                  </div>
                )}
              </div>
            </fieldset>
          ))}

          <datalist id="ten-le">{TITLES.map((t) => <option key={t} value={t} />)}</datalist>

          <div className="flex flex-wrap items-end justify-between gap-4">
            {events.length < 4 ? (
              <button type="button" onClick={() => onSetEvents((l) => [...l, blankEvent()])} className={ghost}>+ Thêm buổi lễ</button>
            ) : (
              <span />
            )}
            <div className="w-full sm:max-w-xs">
              <label htmlFor="city" className={label}>Tỉnh hoặc thành phố (không bắt buộc)</label>
              <input id="city" maxLength={40} value={city} onChange={(e) => onCity(e.target.value)} placeholder="Huế" className={field} />
            </div>
          </div>
        </>
      )}
    </section>
  );
}
