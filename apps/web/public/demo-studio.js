(() => {
  if (window.top !== window.self) return;
  const [, route, theme, variant] = location.pathname.split("/");
  if (!theme || !["demo", "thu"].includes(route)) return;
  const source = new URLSearchParams(location.search);
  const query = new URLSearchParams({ mau: decodeURIComponent(document.currentScript?.dataset.studioTheme || theme) });
  const palette = variant ? decodeURIComponent(variant) : source.get("topic");
  for (const key of ["chu", "dau", "ngay", "k"]) {
    if (source.get(key)) query.set(key, source.get(key));
  }
  const link = document.createElement("a");
  link.textContent = "Dùng mẫu này";
  link.style.cssText = "position:fixed;z-index:1000;top:calc(10px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);white-space:nowrap;background:#24231f;color:white;border:1px solid #fff8;border-radius:32px;padding:0 18px;font:500 14px/44px system-ui,sans-serif;letter-spacing:normal;text-transform:none;text-decoration:none;box-shadow:0 2px 14px #0002";
  function update() {
    query.set("mau-sac", window.__sayhello?.topic ?? palette ?? "");
    query.delete("mo");
    query.delete("moc");
    if (document.documentElement.classList.contains("sh-open")) {
      query.set("mo", String(Math.max(0, Math.round(scrollY))));
      for (const scene of document.querySelectorAll("[data-scene]")) {
        const rect = scene.getBoundingClientRect();
        if (rect.top <= 0 && rect.bottom > 0 && !scene.closest(".sh-gate") && scene.offsetHeight) {
          query.set("moc", scene.dataset.scene + ":" + Math.round(rect.top));
          break;
        }
      }
    }
    link.href = "/tao-thiep/?" + query;
  }
  update();
  link.addEventListener("pointerdown", update);
  link.addEventListener("click", event => {
    update();
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    try {
      history.replaceState({...history.state, shDemo: {opened:query.has("mo"),y:Number(query.get("mo")),anchor:query.get("moc"),topic:query.get("mau-sac")}}, "");
    } catch { /* The link still carries the reading position. */ }
  });
  window.addEventListener("pageshow", event => {
    const saved = history.state?.shDemo;
    if (!saved) return;
    const state = {...history.state};
    delete state.shDemo;
    try { history.replaceState(state, ""); } catch { /* History can be read-only. */ }
    if (event.persisted || performance.getEntriesByType("navigation")[0]?.type !== "back_forward") return;
    const ctx = window.__sayhello;
    if (saved.topic && saved.topic !== ctx?.topic) ctx?.setTopic?.(saved.topic);
    if (saved.opened) ctx?.resumeAt?.(saved.y, saved.anchor);
  });
  document.body.append(link);
})();
