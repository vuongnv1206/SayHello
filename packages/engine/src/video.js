/** Only canonical provider IDs or a direct HTTPS media file. */
export function videoSource(input) {
  if (typeof input !== "string" || input.length > 600) return null;
  let url;
  try { url = new URL(input.trim()); } catch { return null; }
  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
  const host = url.hostname.replace(/^(www|m)\./, "");
  const parts = url.pathname.split("/").filter(Boolean);
  if (["youtube.com","youtube-nocookie.com","youtu.be"].includes(host)) {
    const id = host === "youtu.be" ? parts[0] : parts[0] === "watch" ? url.searchParams.get("v")
      : ["embed","shorts"].includes(parts[0]) ? parts[1] : "";
    if (!id || !/^[a-zA-Z0-9_-]{11}$/.test(id)) return null;
    return { kind:"embed", src:"https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&playsinline=1" };
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = parts[0] === "video" ? parts[1] : parts[0];
    if (!id || !/^\d{1,12}$/.test(id)) return null;
    return { kind:"embed", src:"https://player.vimeo.com/video/" + id + "?autoplay=1&dnt=1" };
  }
  if (!/\.(mp4|webm)$/i.test(url.pathname)) return null;
  return { kind:"file", src:url.href };
}
