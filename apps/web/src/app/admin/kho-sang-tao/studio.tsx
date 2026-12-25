"use client";

import { useEffect, useRef, useState } from "react";
import { bindScratch } from "@sayhello/engine";
import type { Catalog, Entry } from "./catalog";

type Props = {
  item: Entry;
  data: Catalog;
  select: (item: Entry) => void;
  close: () => void;
};

export function Studio(props: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    return () => modal.close();
  }, []);
  return <dialog aria-label="Phòng thử" ref={dialog} onCancel={props.close}>
    <Trial key={props.item.theme + props.item.title} {...props} />
  </dialog>;
}

function Trial({ item, data, select, close }: Props) {
  const [alone, isolate] = useState(Boolean(item.threshold));
  const [wide, setWide] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [threshold, setThreshold] = useState(item.threshold);
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState("");
  const [revision, replay] = useState(0);
  const [error, setError] = useState("");
  const frame = useRef<HTMLIFrameElement>(null);
  const source = data.sources[item.theme];
  const variants = data.entries.filter(candidate => candidate.technique === item.technique);
  const independent = item.section !== "bia";
  const album = item.section === "album";

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo); }, [photo]);

  function prepare() {
    const doc = frame.current?.contentDocument;
    const scene = doc?.getElementById(item.section);
    if (!doc || !scene) {
      setError("Demo chưa có cảnh này. Hãy kiểm tra lại dữ liệu mẫu.");
      return;
    }
    setError("");
    // Demo only. Keep form interactions local and prevent browser navigation.
    doc.addEventListener("submit", event => {
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);
    doc.addEventListener("click", event => {
      if ((event.target as Element)?.closest?.("a")) event.preventDefault();
    }, true);
    function setPlaybackRate(event: Event) {
      (event.target as HTMLElement).getAnimations().forEach(animation => animation.playbackRate = speed);
    }
    doc.getAnimations().forEach(animation => animation.playbackRate = speed);
    doc.addEventListener("animationstart", setPlaybackRate, true);
    doc.addEventListener("transitionrun", setPlaybackRate, true);
    if (alone) {
      doc.querySelectorAll<HTMLElement>("[data-scene],body > [data-sh]").forEach(node => {
        if (node !== scene) node.style.setProperty("display", "none", "important");
      });
      if (item.threshold && item.theme === "vows") {
        for (const child of scene.children) {
          if (!child.matches(item.target)) (child as HTMLElement).style.display = "none";
        }
      }
    }
    const target = (item.target && scene.querySelector<HTMLElement>(item.target)) || scene;
    if (item.threshold) {
      const canvas = target.querySelector("canvas");
      const context = canvas?.getContext("2d");
      const open = scene.querySelector<HTMLButtonElement>(".unseal, .ex-unseal");
      if (text) target.querySelector("p")!.textContent = text;
      if (canvas && context && open && !canvas.hidden) {
        bindScratch(canvas, context, () => open.click(), { threshold });
      } else {
        setError("Lớp cào đang tắt. Kiểm tra chế độ giảm chuyển động và công tắc ✦.");
      }
    } else if (text) {
      const heading = scene.querySelector("h1") ?? scene.querySelector("h2,h3");
      if (heading) heading.textContent = text;
    }
    if (photo) {
      const image = scene.querySelector("img");
      if (image) {
        image.removeAttribute("srcset");
        image.src = photo;
      }
    }
    if (item.section !== "bia") {
      target.scrollIntoView({behavior: "instant", block: item.target ? "center" : "start"});
    }
  }

  return <div className="workbench">
    <aside>
      <button className="close-trial" onClick={close} aria-label="Đóng phòng thử">×</button>
      <small>{source.name} · {item.group}</small>
      <h2>{item.title}</h2>
      <p>{item.lesson}</p>
      {variants.length > 1 && <label>Biến thể
        <select value={variants.indexOf(item)} onChange={e => select(variants[Number(e.target.value)])}>
          {variants.map((v, i) => <option key={v.theme + v.title} value={i}>{data.sources[v.theme].name} · {v.title}</option>)}
        </select>
      </label>}
      <div className="switches">
        {independent && <button aria-pressed={alone} onClick={() => isolate(true)}>Thử riêng</button>}
        <button aria-pressed={!alone} onClick={() => isolate(false)}>Trong thiệp</button>
      </div>
      <div className="switches">
        <button aria-pressed={!wide} onClick={() => setWide(false)}>Điện thoại</button>
        <button aria-pressed={wide} onClick={() => setWide(true)}>Khung rộng</button>
      </div>
      {item.threshold > 0 && <label>Ngưỡng mở · {threshold} ô
        <input type="range" min="1" max="48" value={threshold} onChange={e => setThreshold(Number(e.target.value))}/>
      </label>}
      <label>Tốc độ chuyển động CSS
        <select value={speed} onChange={e => setSpeed(Number(e.target.value))}>
          <option value="1">Bình thường</option><option value="0.5">Chậm 0,5×</option><option value="0.25">Chậm 0,25×</option>
        </select>
      </label>
      {album && <label>Thử ảnh đầu album
        <input key={photo} type="file" accept="image/jpeg,image/png,image/webp" onChange={event => {
          const file = event.target.files?.[0];
          if (file) setPhoto(URL.createObjectURL(file));
        }}/>
      </label>}
      {(item.threshold > 0 || item.group === "Kiểu chữ") &&
        <label>{item.threshold ? "Lời nhắn thử" : "Tiêu đề thử"}
          <input value={text} maxLength={140} onChange={e => setText(e.target.value)} placeholder="Dùng nội dung mẫu"/>
        </label>}
      <div className="switches">
        <button className="replay" onClick={() => replay(revision + 1)}>↻ Phát lại</button>
        <button onClick={() => {
          setThreshold(item.threshold);
          setSpeed(1);
          setText("");
          setPhoto("");
          replay(revision + 1);
        }}>Đặt lại</button>
      </div>
      {error && <p role="alert">{error}</p>}
      <details open><summary>Cách làm và gợi ý phối</summary>
        <p>{data.applications[item.technique]}</p>
        <p>{source.style}</p>
        <p>{source.direction}</p>
        <code>packages/themes/{item.theme}/basic/{item.file}</code>
        {item.threshold > 0 && <code>packages/engine/src/touch.js · bindScratch</code>}
        <a href={source.url} target="_blank" rel="noreferrer">Xem mẫu gốc ↗</a>
      </details>
    </aside>
    <div className="stage">
      <iframe ref={frame} title={item.title} key={[revision, alone, wide, threshold, speed, text, photo].join("-")}
        style={{width: wide ? "100%" : "min(390px,100%)"}} onLoad={prepare}
        src={"/demo/" + item.theme + "/" + (item.section === "bia" ? "" : "?open=1")} />
    </div>
  </div>;
}
