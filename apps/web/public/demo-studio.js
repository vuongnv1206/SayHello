(() => {
  if (window.top !== window.self) return;
  const [, route, theme, variant] = location.pathname.split("/");
  if (!theme || !["demo", "thu"].includes(route)) return;
  const source = new URLSearchParams(location.search);
  const query = new URLSearchParams({ mau: decodeURIComponent(document.currentScript?.dataset.studioTheme || theme) });
  const palette = variant ? decodeURIComponent(variant) : source.get("topic");
  if (palette) query.set("mau-sac", palette);
  for (const key of ["chu", "dau", "ngay", "k"]) {
    if (source.get(key)) query.set(key, source.get(key));
  }
  const link = document.createElement("a");
  link.textContent = "Dùng mẫu này";
  link.style.cssText = "position:fixed;z-index:1000;top:calc(10px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);white-space:nowrap;background:#24231f;color:white;border:1px solid #fff8;border-radius:32px;padding:0 18px;font:500 14px/44px system-ui,sans-serif;letter-spacing:normal;text-transform:none;text-decoration:none;box-shadow:0 2px 14px #0002";
  function update() {
    if (document.documentElement.classList.contains("sh-open")) query.set("mo", String(Math.max(0, Math.round(scrollY))));
    else query.delete("mo");
    link.href = "/tao-thiep/?" + query;
  }
  update();
  link.addEventListener("pointerdown", update);
  link.addEventListener("click", update);
  document.body.append(link);
})();
