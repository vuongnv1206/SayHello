"use client";

import { useEffect, useRef, useState } from "react";
import { chooseMusic, draftMusic } from "./draft-music";
import { bindPlayback, musicOptions, uploadId } from "@sayhello/engine/music";
import { RangeSlider, Select, Toggle } from "@/components/ui/form-controls";
import type { MusicOptions } from "./types";

type Props = {
  slug?: string | null;
  tracks: [string, string][];
  music: string;
  defaultMusic: string;
  start: number;
  options?: MusicOptions;
  select: (track: string) => void;
  setStart: (seconds: number) => void;
  update: (value: MusicOptions) => void;
};

const favoriteKey = "sayhello:nhac-yeu-thich";
function readFavorites(): string[] {
  try {
    const ids = JSON.parse(localStorage.getItem(favoriteKey) || "[]");
    return Array.isArray(ids) ? ids.filter(id => typeof id === "string") : [];
  } catch { return []; }
}

const defaults = musicOptions(undefined);
const time = (seconds: number) => Math.floor(seconds/60) + ":" + String(seconds%60).padStart(2,"0");

export function MusicControls(props: Props) {
  const { tracks, defaultMusic, select } = props;
  const music = props.music || defaultMusic;
  const id = uploadId(music);
  const [error, report] = useState("");
  const [busy, loading] = useState(false);
  const [source, setSource] = useState({ id:"", url:"" });
  useEffect(() => {
    if (!id) return;
    let stopped = false;
    let url = "";
    void draftMusic(id).then(file => {
      if (stopped) return;
      if (file) url = URL.createObjectURL(file);
      setSource({id,url:url || (props.slug ? "/api/thiep/"+encodeURIComponent(props.slug)+"/nhac/"+id+"/" : "")});
    });
    return () => { stopped = true; if (url) URL.revokeObjectURL(url); };
  },[id,props.slug]);
  const inherited = tracks.find(([id]) => id === defaultMusic)?.[1];
  const [favorites, setFavorites] = useState(readFavorites);
  const [browse, setBrowse] = useState(false);
  const [savedOnly, filter] = useState(false);
  const [volatile, warn] = useState(false);
  const chosen = tracks.some(([id]) => id === music);
  const saved = favorites.includes(music);
  const available = tracks.filter(([id]) => favorites.includes(id));
  function toggleFavorite(track: string) {
    const remove = favorites.includes(track);
    const next = remove ? favorites.filter(id => id !== track) : [...favorites, track];
    if (remove && available.length <= 1) filter(false);
    setFavorites(next);
    try {
      localStorage.setItem(favoriteKey, JSON.stringify(next));
      warn(false);
    } catch { warn(true); }
  }
  return (
    <div className="space-y-2">
      {available.length > 0 && <button type="button" aria-pressed={savedOnly}
        className="min-h-10 text-[13px] underline underline-offset-4" onClick={() => filter(!savedOnly)}>
        {savedOnly ? "Hiện tất cả bản nhạc" : "Chỉ xem yêu thích (" + available.length + ")"}
      </button>}
      {volatile && <p role="status" className="text-[13px]">Chưa lưu được yêu thích trên thiết bị này.</p>}
      {browse ? <Audition tracks={savedOnly ? available : tracks} favorites={favorites}
        toggle={toggleFavorite} current={music} volume={props.options?.volume}
        close={() => setBrowse(false)} apply={track => { select(track); setBrowse(false); }} /> : <>
      <div className="flex items-center gap-2">
      <div className="min-w-0 flex-1">
      <Select ariaLabel="Nhạc nền" size="sm" value={props.music} onChange={select}>
        {savedOnly && props.music && chosen && !saved && <option value={music} disabled>{tracks.find(([id]) => id === music)?.[1]}</option>}
        <option value="">{inherited ? "Theo mẫu · " + inherited : "Theo mẫu · Không nhạc"}</option>
        {(savedOnly ? available : tracks).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        {id && <option value={music}>Nhạc của tôi</option>}
        <option value="off">Không dùng nhạc</option>
      </Select>
      </div>
      {chosen && <button type="button" aria-pressed={saved} aria-label="Yêu thích bản nhạc" onClick={() => toggleFavorite(music)}
        className="size-11 shrink-0 rounded-full text-2xl hover:bg-[var(--studio-hover)]">{saved ? "♥" : "♡"}</button>}
      </div>
      {tracks.length > 0 && <button type="button" disabled={busy} onClick={() => setBrowse(true)}
        className="min-h-11 text-[13px] underline underline-offset-4">Nghe thử thư viện</button>}
      <label className="block cursor-pointer py-2 text-[13px] underline underline-offset-4 focus-within:outline">
        {busy ? "Đang lưu…" : id ? "Đổi tệp MP3" : "Tải nhạc lên"} · tối đa 4 MB
        <input type="file" className="sr-only" accept="audio/mpeg,.mp3" disabled={busy}
          onChange={async event => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            loading(true);
            report("");
            try { select(await chooseMusic(file)); }
            catch (e) { report(e instanceof Error ? e.message : "Chưa lưu được nhạc."); }
            finally { loading(false); }
          }} />
      </label>
      <p className="text-[13px]">Chỉ chọn nhạc bạn có quyền chia sẻ.</p>
      {error && <p role="alert">{error}</p>}
      {id && source.id === id && !source.url && <p role="alert">Hãy chọn lại tệp nhạc trên thiết bị này.</p>}
      {(chosen || (id && source.id === id && source.url)) && <Track src={id ? source.url : "/assets/music/"+music+".mp3"} key={music} {...props} music={music} inherited={!props.music} />}
      </>}
    </div>
  );
}

function Audition({ tracks, favorites, toggle, current, volume, apply, close }: {
  tracks: Props["tracks"];
  favorites: string[];
  toggle: (track: string) => void;
  current: string;
  volume?: number;
  apply: Props["select"];
  close: () => void;
}) {
  const ref = useRef<HTMLAudioElement>(null);
  const [selected, pick] = useState("");
  const [playing, play] = useState(false);
  const [error, report] = useState(false);
  const name = tracks.find(([id]) => id === selected)?.[1];
  useEffect(() => {
    const audio = ref.current;
    return () => audio?.pause();
  }, []);

  useEffect(() => {
    if (!name) ref.current?.pause();
  }, [name]);

  function listen(track: string) {
    const audio = ref.current;
    if (!audio) return;
    if (track === selected && !audio.paused) { audio.pause(); return; }
    report(false);
    if (track !== selected || audio.error) {
      pick(track);
      audio.src = "/assets/music/" + track + ".mp3";
    }
    audio.volume = musicOptions({ volume }).volume / 100;
    audio.play().catch(e => { if (e.name !== "AbortError") report(true); });
  }

  return <div className="space-y-2">
    <audio ref={ref} onPlaying={() => play(true)} onPause={() => play(false)} onEnded={() => play(false)} />
    <div className="max-h-[36dvh] overflow-y-auto">
      {tracks.map(([id, title]) => {
        const active = selected === id && playing;
        const saved = favorites.includes(id);
        return <div key={id} className="flex items-center gap-1">
          <button type="button" aria-label={(active ? "Dừng " : "Nghe ") + title}
            onClick={() => listen(id)} className="flex min-h-11 flex-1 items-center gap-2 text-left">
            <span aria-hidden="true" className="w-5 text-[13px]">{active ? "Ⅱ" : "▶"}</span>
            {title}{current === id && <span className="text-[13px]">Đang dùng</span>}
          </button>
          <button type="button" aria-label={"Yêu thích " + title} aria-pressed={saved}
            className="size-11 shrink-0 text-2xl" onClick={() => toggle(id)}>{saved ? "♥" : "♡"}</button>
        </div>;
      })}
    </div>
    {error && <p role="alert">Chưa nghe được bài này. Hãy thử lại.</p>}
    {name && current !== selected && <button type="button" onClick={() => apply(selected)}
      className="min-h-11 rounded-xl bg-[var(--studio-hover)] px-3 font-semibold">Dùng bài {name}</button>}
    <button type="button" onClick={close} className="min-h-11 px-3 underline">Quay lại</button>
  </div>;
}

function Track({ src, start, options = defaults, setStart, update, inherited }: Props & { src: string; inherited: boolean }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [advanced, show] = useState(false);
  const [duration, setDuration] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    const audio = ref.current;
    if (!audio) return;
    return () => audio.pause();
  }, []);
  useEffect(() => {
    const audio = ref.current;
    if (audio && !audio.paused && audio.readyState >= 1) audio.currentTime = start;
  }, [start]);
  useEffect(() => {
    const audio = ref.current;
    if (audio) return bindPlayback(audio, start, options);
  }, [start, options]);

  function listen() {
    const audio = ref.current;
    if (!audio) return;
    if (!audio.paused) { audio.pause(); return; }
    setError(false);
    audio.play().catch(e => { if (e.name !== "AbortError") setError(true); });
  }

  const end = options.end && options.end < duration ? options.end : duration;
  return (
    <>
      <audio ref={ref} src={src} preload={advanced ? "metadata" : "none"}
        onLoadedMetadata={e => setDuration(Math.min(300,Math.floor(e.currentTarget.duration)))}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onError={() => setError(true)} />
      <div className="flex justify-between text-sm">
        <button type="button" onClick={listen} className="min-h-11 rounded-xl bg-[var(--studio-hover)] px-4">{playing ? "Dừng" : "Nghe thử"}</button>
        <button type="button" aria-expanded={advanced} className="min-h-11 px-2" onClick={() => show(!advanced)}>{advanced ? "Thu gọn" : "Nâng cao"}</button>
      </div>
      {error && <p role="alert" className="text-sm text-danger">Chưa nghe được bản nhạc này. Hãy thử lại.</p>}
      {advanced && <div className="space-y-3 rounded-xl bg-[var(--studio-hover)] p-3 text-sm">
        {inherited && <p className="text-[13px]">Chỉnh nhạc sẽ giữ bài này khi bạn đổi mẫu.</p>}
        {duration > 1 && <>
          <div>Bắt đầu · {time(Math.min(start,duration-1))}
            <RangeSlider ariaLabel="Bắt đầu" min={0} max={duration-1} value={Math.min(start,duration-1)} onChange={setStart} />
          </div>
          {start+1 < duration && <div>Kết thúc · {time(end)}
            <RangeSlider ariaLabel="Kết thúc" min={start+1} max={duration} value={end}
              onChange={value => update({ ...options, end: value === duration ? 0 : value })} />
          </div>}
        </>}
        <div>Âm lượng · {options.volume}%
          <RangeSlider ariaLabel="Âm lượng" min={0} max={100} value={options.volume}
            onChange={volume => update({ ...options, volume })} />
        </div>
        <Toggle title="Phát lặp" note="Lặp lại đoạn nhạc đã chọn." checked={options.loop} onChange={loop => update({ ...options, loop })} />
        <Toggle title="Vào nhạc nhẹ" note="Tăng dần âm lượng khi bắt đầu." checked={options.fade} onChange={fade => update({ ...options, fade })} />
      </div>}
    </>
  );
}
