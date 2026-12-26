// Nhạc nền đi kèm ứng dụng web (apps/web/public/assets/music/<id>.mp3)
/** @type {[string, string][]} */
export const MUSIC_TRACKS = [['binh-minh', 'Bình minh'], ['dao-buoc', 'Dạo bước'], ['hop-nhac', 'Hộp nhạc']];

/** Resolve trusted theme metadata only. An empty override means a silent case.
 * @param {unknown} fallback
 * @param {unknown} [track]
 */
export function themeMusic(fallback, track) {
  if (track === '' || track === 'off') return '';
  if (MUSIC_TRACKS.some(([id]) => id === track)) return '/assets/music/' + track + '.mp3';
  return typeof fallback === 'string' ? fallback : '';
}

/** @param {unknown} fallback @param {unknown} [track] */
export function libraryTrack(fallback, track) {
  const src = themeMusic(fallback, track);
  return MUSIC_TRACKS.find(([id]) => src === '/assets/music/' + id + '.mp3')?.[0] || '';
}

/** @param {{end?:number,volume?:number,loop?:boolean,fade?:boolean}|undefined} value */
export function musicOptions(value, start = 0) {
  const end = value?.end;
  const volume = value?.volume;
  return {
    end: typeof end === 'number' && Number.isInteger(end) && end > start && end <= 300 ? end : 0,
    volume: typeof volume === 'number' && Number.isFinite(volume) ? Math.round(Math.max(0,Math.min(100,volume))) : 60,
    loop: value?.loop !== false,
    fade: value?.fade !== false,
  };
}

/** @param {HTMLAudioElement} audio
 * @param {number} start
 * @param {ReturnType<typeof musicOptions>} options */
export function bindPlayback(audio, start, options) {
  const target = options.volume / 100;
  let frame = 0, timer = 0;
  const from = () => Number.isFinite(audio.duration) ? Math.min(start, Math.max(0,audio.duration-1)) : start;
  const stopTimer = () => clearTimeout(timer);
  const reset = () => { audio.currentTime = from(); };
  function check() {
    stopTimer();
    if (audio.paused || !options.end || options.end >= audio.duration) return;
    const remaining = options.end - audio.currentTime;
    if (remaining <= 0) {
      if (!options.loop) audio.pause();
      reset();
    }
    if (!audio.paused) timer = window.setTimeout(check, Math.max(20,(options.end - audio.currentTime)*1000));
  }
  function ended() {
    if (options.loop) {
      reset();
      audio.play().catch(() => {});
    }
  }
  function play() {
    if (audio.currentTime < from() || audio.ended || (options.end && audio.currentTime >= options.end)) reset();
    cancelAnimationFrame(frame);
    audio.volume = options.fade ? 0 : target;
    if (options.fade) {
      const begin = performance.now();
      const step = now => {
        if (audio.paused) return;
        const p = Math.max(0,Math.min(1,(now-begin)/1200));
        audio.volume = target*p;
        if (p < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }
    check();
  }
  const pause = () => { stopTimer(); cancelAnimationFrame(frame); };
  audio.loop = options.loop && !start && !options.end;
  audio.volume = options.fade ? 0 : target;
  audio.addEventListener('loadedmetadata',reset);
  audio.addEventListener('play',play);
  audio.addEventListener('pause',pause);
  audio.addEventListener('timeupdate',check);
  audio.addEventListener('ended',ended);
  if (audio.paused) {
    if (audio.readyState >= 1) reset();
  } else {
    // Editing a playing preview should not restart it or reapply the fade.
    audio.volume = target;
    if (audio.currentTime < from() || (options.end && audio.currentTime >= options.end)) reset();
    check();
  }
  return () => {
    pause();
    audio.removeEventListener('loadedmetadata',reset);
    audio.removeEventListener('play',play);
    audio.removeEventListener('pause',pause);
    audio.removeEventListener('timeupdate',check);
    audio.removeEventListener('ended',ended);
  };
}

/** @param {unknown} value */
export function uploadId(value) {
  return typeof value === 'string' && /^upload-[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(value) ? value.slice(7) : '';
}

export const maxAudioBytes = 4194304;

// Require two consecutive MPEG Layer III frames after optional ID3v2 metadata.
/** @param {Uint8Array} bytes */
export function validMp3(bytes) {
  let pos = 0;
  if (bytes[0] === 73 && bytes[1] === 68 && bytes[2] === 51) {
    pos = 10 + bytes[6]*2097152 + bytes[7]*16384 + bytes[8]*128 + bytes[9];
  }
  for (let i=0; i<2; i++) {
    const version = (bytes[pos+1]>>3)&3;
    if (bytes[pos] !== 255 || (bytes[pos+1]&230) !== 226 || version === 1) return false;
    const rate = [44100,48000,32000][(bytes[pos+2]>>2)&3] / [4,0,2,1][version];
    const rates = version === 3 ? [0,32,40,48,56,64,80,96,112,128,160,192,224,256,320]
      : [0,8,16,24,32,40,48,56,64,80,96,112,128,144,160];
    const kb = rates[bytes[pos+2]>>4];
    if (!rate || !kb) return false;
    pos += Math.floor((version === 3 ? 144000 : 72000)*kb/rate) + ((bytes[pos+2]>>1)&1);
  }
  return pos <= bytes.length;
}
