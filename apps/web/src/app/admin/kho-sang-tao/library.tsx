"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Catalog, Entry } from "./catalog";
import { Studio } from "./studio";

const modes = ["Khám phá", "Theo kỹ thuật", "Theo mẫu gốc"];
const sections: Record<string, string> = {
  bia: "Bìa", "loi-moi": "Lời mời", chuyen: "Câu chuyện", album: "Album",
  lich: "Lịch lễ", "su-kien": "Lịch lễ", "dia-diem": "Phụ lục",
  "loi-nhan": "Lời nhắn", rsvp: "Hồi âm", "cam-on": "Kết thiệp",
  "luu-tru": "Lưu trú",
};

function normalize(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d");
}

export function Library() {
  const [data, setData] = useState<Catalog>();
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/quan-tri/kho-sang-tao/").then(async response => {
      if (response.status === 401) return window.location.replace("/dang-nhap/");
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Không thể mở kho");
      setData(result);
    }).catch(reason => setError(reason.message));
  }, []);
  if (!data) return <p role="status" className="p-8">{error || "Đang mở kho…"}</p>;
  return <Browser data={data} />;
}

function Browser({ data }: { data: Catalog }) {
  const [mode, setMode] = useState(0);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(["", "", ""]);
  const [selected, select] = useState<Entry>();
  const { entries, sources } = data;
  const facets = (item: Entry) => [item.group, sections[item.section], item.action];
  const groups = new Map<string, Entry[]>();
  for (const item of entries) {
    const source = sources[item.theme];
    const labels = facets(item);
    if (filters.some((filter, i) => filter && labels[i] !== filter)) continue;
    const haystack = normalize([source.name, source.style, item.title, item.technique, item.lesson, data.applications[item.technique], ...labels].join(" "));
    if (!normalize(search).trim().split(/\s+/).every(word => haystack.includes(word))) continue;
    const key = ["", item.technique, item.theme][mode];
    const group = groups.get(key) ?? [];
    group.push(item);
    groups.set(key, group);
  }
  return <main className="atelier">
    <Link href="/admin/">← Quản trị</Link>
    <header>
      <h1>Kho sáng tạo</h1>
      <input type="search" aria-label="Tìm trong kho" placeholder="Tìm phong cách, kỹ thuật, mẫu…" value={search} onChange={e => setSearch(e.target.value)} />
    </header>
    <nav>{modes.map((label, index) => <button key={label} aria-pressed={mode === index} onClick={() => setMode(index)}>{label}</button>)}</nav>
    <div className="facets">
      {["Nhóm sáng tạo", "Phần thiệp", "Thao tác"].map((name, i) =>
        <select aria-label={name} key={name} value={filters[i]} onChange={e => setFilters(filters.map((v, j) => i === j ? e.target.value : v))}>
          <option value="">{name}</option>
          {[...new Set(entries.map(item => facets(item)[i]))].map(label => <option key={label}>{label}</option>)}
        </select>)}
      {(search || filters.some(Boolean)) && <button onClick={() => {setFilters(["","",""]); setSearch("");}}>Xóa lọc</button>}
    </div>
    {!groups.size && <p>Chưa có mục phù hợp. Thử bỏ bớt bộ lọc.</p>}
    {[...groups].map(([key, cards]) => {
      const source = sources[cards[0].theme];
      return <section key={key}>
        {mode === 1 && <div className="research"><h2>{key}</h2><p>{data.applications[cards[0].technique]}</p></div>}
        {mode === 2 && <div className="research">
          <h2>{source.name}</h2><p>{source.style}</p><p>{source.direction}</p>
          <a href={source.url} target="_blank" rel="noreferrer">Xem nguồn tham khảo ↗</a>{" · "}
          <a href={"/demo/" + cards[0].theme + "/"} target="_blank" rel="noreferrer">Xem toàn bộ thiệp ↗</a>
        </div>}
        <div className="samples">{cards.map(item =>
          <button key={item.theme + item.title} onClick={() => select(item)}>
            <span className="sample-image" style={{backgroundImage: "url(/creative/" + item.theme + "-" + (item.target === ".choices" ? "seal" : item.section) + ".webp)"}}>
              <span aria-hidden="true">▶</span>
            </span>
            <small>{sources[item.theme].name} · {sections[item.section]} · {item.action}</small>
            <strong>{item.title}</strong>
          </button>)}</div>
      </section>;
    })}
    {selected && <Studio data={data} item={selected} select={select} close={() => select(undefined)} />}
  </main>;
}
