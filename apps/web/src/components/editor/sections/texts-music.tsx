"use client";

import { useRef, useState } from "react";
import { card, field, ghost, label } from "@/components/ui/couple-styles";
import { SectionHeader, Select } from "@/components/ui/form-controls";
import { RSVP_PRESETS, THANKS_PRESETS } from "../types";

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
      <details open className="group">
        <summary className="flex cursor-pointer list-none items-start justify-between gap-3 [&::-webkit-details-marker]:hidden">
          <SectionHeader step="05" id="h-loi" title="Lời văn và âm nhạc" note="Không bắt buộc. Bỏ trống thì thiệp dùng lời và nhạc của mẫu." />
          <span className="mt-1 inline-flex shrink-0 items-center gap-1.5 rounded-[6px] border border-line bg-subtle px-2.5 py-1 text-[13px] font-medium text-ink-muted">
            {hasCustomCopyOrAudio ? "Đã tuỳ chỉnh" : "Mặc định"}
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
                <input id="music-start" type="range" min={0} max={120} step={5} value={musicStart} onChange={(e) => onMusicStart(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" />
                <span className="w-10 text-right font-mono text-accent">{musicStart}s</span>
              </div>
            )}
          </div>
          <div className="sm:col-span-2">
            {(theme === "thu-tay" || news) && (
              <div className="mb-5">
                <label htmlFor="letter" className={label}>{news ? "Lời báo tin trước tên hai bạn" : "Nội dung Thư Tay"}</label>
                <textarea id="letter" rows={5} maxLength={800} value={letter} onChange={(e) => onLetter(e.target.value)} placeholder="Viết điều hai bạn muốn nhắn gửi…" className={`${field} py-3`} />
                <p className="text-sm">Lời chào và chữ ký sẽ tự điền. Mọi khách nhận thiệp đều đọc được nội dung này.</p>
              </div>
            )}
            {!news && (
              <>
                <label htmlFor="rsvp-lead" className={label}>Lời mời xác nhận tham dự</label>
                <textarea id="rsvp-lead" rows={2} maxLength={200} value={rsvpLead} onChange={(e) => onRsvpLead(e.target.value)} placeholder="Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi." className={`${field} py-3`} />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {RSVP_PRESETS.map((preset, idx) => (
                    <button key={idx} type="button" onClick={() => onRsvpLead(preset)} className="cursor-pointer rounded-[6px] border border-line bg-elevated/60 px-2.5 py-1 text-left text-[13px] text-ink-muted transition-colors hover:border-accent/50 hover:text-ink">
                      Gợi ý {idx + 1}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="thanks" className={label}>Lời cảm ơn cuối thiệp (viết trọn câu)</label>
            <textarea id="thanks" rows={2} maxLength={200} value={thanks} onChange={(e) => onThanks(e.target.value)} placeholder="Cảm ơn quý khách đã dành thời gian chung vui cùng gia đình chúng tôi." className={`${field} py-3`} />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {THANKS_PRESETS.map((preset, idx) => (
                <button key={idx} type="button" onClick={() => onThanks(preset)} className="cursor-pointer rounded-[6px] border border-line bg-elevated/60 px-2.5 py-1 text-left text-[13px] text-ink-muted transition-colors hover:border-accent/50 hover:text-ink">
                  Gợi ý {idx + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
      </details>
    </section>
  );
}
