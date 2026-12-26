"use client";

import { useRef, useState } from "react";
import { card, field, ghost, label } from "@/components/ui/couple-styles";
import { RangeSlider, SectionHeader, Select } from "@/components/ui/form-controls";
import { LETTER_PRESETS, RSVP_PRESETS, THANKS_PRESETS, type TonePreset } from "../types";

function TonePresetRow({
  presets,
  value,
  onChange,
}: {
  presets: readonly TonePreset[];
  value: string;
  onChange: (v: string) => void;
}) {
  const [prev, setPrev] = useState<string | null>(null);
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      {presets.map((preset) => {
        const active = value === preset.text;
        return (
          <button
            key={preset.tone}
            type="button"
            title={preset.text}
            onClick={() => {
              if (value.trim() && value !== preset.text) setPrev(value);
              onChange(preset.text);
            }}
            className={`cursor-pointer rounded-[6px] border px-3 py-1 text-[13px] transition-colors ${
              active
                ? "border-accent/60 bg-accent-soft font-medium text-accent"
                : "border-line bg-elevated/60 text-ink-muted hover:border-accent/50 hover:text-ink"
            }`}
          >
            {preset.tone}
          </button>
        );
      })}
      {prev !== null && (
        <button
          type="button"
          onClick={() => {
            onChange(prev);
            setPrev(null);
          }}
          className="cursor-pointer px-2 py-1 text-[13px] font-medium text-accent underline underline-offset-4 hover:opacity-80"
        >
          Hoàn tác
        </button>
      )}
    </div>
  );
}

export function TextsMusicSection({
  theme, news, voice, music, musicStart, letter, rsvpLead, thanks, tracks, hasCustomCopyOrAudio,
  onVoice, onMusic, onMusicStart, onLetter, onRsvpLead, onThanks,
}: {
  theme: string; news: boolean; voice: string; music: string; musicStart: number;
  letter: string; rsvpLead: string; thanks: string; tracks: [string, string][]; hasCustomCopyOrAudio: boolean;
  onVoice: (v: string) => void; onMusic: (v: string) => void; onMusicStart: (v: number) => void;
  onLetter: (v: string) => void; onRsvpLead: (v: string) => void; onThanks: (v: string) => void;
}) {
  const [playingTrack, setPlayingTrack] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  function toggleMusicPreview() {
    const audio = audioRef.current;
    if (!audio || !music || music === "off") return;
    if (playingTrack) {
      audio.pause();
      setPlayingTrack(false);
      return;
    }
    audio.currentTime = musicStart > 0 ? musicStart : 0;
    audio.play().then(() => setPlayingTrack(true)).catch(() => setPlayingTrack(false));
  }

  return (
    <section className={card} aria-labelledby="h-loi">
      <details className="group">
        <summary className="flex cursor-pointer list-none items-start justify-between gap-3 [&::-webkit-details-marker]:hidden">
          <SectionHeader step="05" id="h-loi" title="Lời văn và âm nhạc" note="Không bắt buộc. Bỏ trống thì thiệp dùng lời và nhạc của mẫu." />
          <span className="mt-1 inline-flex shrink-0 items-center gap-1.5 rounded-[6px] border border-line bg-subtle px-2.5 py-1 text-[13px] font-medium text-ink-muted">
            {hasCustomCopyOrAudio ? "Đã tuỳ chỉnh" : "Mặc định"}
            <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5 shrink-0 text-accent transition-transform duration-150 group-open:rotate-180">
              <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </summary>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="voice" className={label}>Cách xưng hô</label>
            <Select id="voice" value={voice} onChange={onVoice}>
              <option value="">Theo mẫu</option>
              <option value="trang-trong">Trang trọng (quý khách, chúng tôi)</option>
              <option value="than-mat">Thân mật (bạn, chúng mình)</option>
            </Select>
            <p className="mt-2 text-[13px] text-ink-muted">Đổi lời ở biểu mẫu hồi âm, lời chúc và Thông tin nhanh; lời in sẵn của mẫu giữ nguyên.</p>
          </div>
          <div>
            <label htmlFor="music" className={label}>Nhạc nền</label>
            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1">
                <Select id="music" value={music} onChange={(next) => { audioRef.current?.pause(); setPlayingTrack(false); onMusic(next); }}>
                  <option value="">Theo mẫu</option>
                  {tracks.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                  <option value="off">Không dùng nhạc</option>
                </Select>
              </div>
              {music && music !== "off" && (
                <>
                  <audio ref={audioRef} src={`/assets/music/${encodeURIComponent(music)}.mp3`} preload="none" onEnded={() => setPlayingTrack(false)} />
                  <button type="button" onClick={toggleMusicPreview} className={`${ghost} !min-h-[48px] shrink-0 !px-4 text-[13px]`}>
                    {playingTrack ? "❚❚ Dừng" : "▶ Nghe thử"}
                  </button>
                </>
              )}
            </div>
            {music && music !== "off" && (
              <div className="mt-2.5 flex items-center gap-3 text-[13px] text-ink-muted">
                <label htmlFor="music-start" className="shrink-0">Bắt đầu điệp khúc (giây):</label>
                <RangeSlider id="music-start" min={0} max={120} step={5} value={musicStart} onChange={onMusicStart} />
                <span className="w-10 text-right font-mono text-accent tabular-nums">{musicStart}s</span>
              </div>
            )}
          </div>
          <div className="sm:col-span-2">
            {(theme === "thu-tay" || news) && (
              <div className="mb-5">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label htmlFor="letter" className={`${label} !mb-0`}>{news ? "Lời báo tin trước tên hai bạn" : "Nội dung Thư Tay"}</label>
                  <span className="text-[12.5px] text-ink-soft tabular-nums">{letter.length}/800</span>
                </div>
                <textarea id="letter" rows={4} maxLength={800} value={letter} onChange={(e) => onLetter(e.target.value)} placeholder="Chọn giọng gợi ý bên dưới hoặc viết điều hai bạn muốn nhắn gửi…" className={`${field} py-3`} />
                <TonePresetRow presets={LETTER_PRESETS} value={letter} onChange={onLetter} />
                <p className="mt-1.5 text-[13px] text-ink-muted">Lời chào và chữ ký sẽ tự điền. Mọi khách nhận thiệp đều đọc được nội dung này.</p>
              </div>
            )}
            {!news && (
              <>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label htmlFor="rsvp-lead" className={`${label} !mb-0`}>Lời mời xác nhận tham dự</label>
                  <span className="text-[12.5px] text-ink-soft tabular-nums">{rsvpLead.length}/200</span>
                </div>
                <textarea id="rsvp-lead" rows={2} maxLength={200} value={rsvpLead} onChange={(e) => onRsvpLead(e.target.value)} placeholder="Chọn giọng gợi ý bên dưới hoặc tự viết..." className={`${field} py-3`} />
                <TonePresetRow presets={RSVP_PRESETS} value={rsvpLead} onChange={onRsvpLead} />
              </>
            )}
          </div>
          <div className="sm:col-span-2">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label htmlFor="thanks" className={`${label} !mb-0`}>Lời cảm ơn cuối thiệp (viết trọn câu)</label>
              <span className="text-[12.5px] text-ink-soft tabular-nums">{thanks.length}/200</span>
            </div>
            <textarea id="thanks" rows={2} maxLength={200} value={thanks} onChange={(e) => onThanks(e.target.value)} placeholder="Chọn giọng gợi ý bên dưới hoặc tự viết..." className={`${field} py-3`} />
            <TonePresetRow presets={THANKS_PRESETS} value={thanks} onChange={onThanks} />
          </div>
        </div>
      </details>
    </section>
  );
}
