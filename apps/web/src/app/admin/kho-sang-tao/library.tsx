"use client";

import { findIdeas } from "./ideas.mjs";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Select } from "@/components/ui/form-controls";
import type { Catalog, Entry } from "./catalog";
import { entryKey, entryThumb, SECTIONS, Studio } from "./studio";

const MODES = [
  { id: "kham-pha", label: "Khám phá" },
  { id: "ky-thuat", label: "Theo kỹ thuật" },
  { id: "mau-goc", label: "Theo mẫu gốc" },
] as const;

type ModeId = (typeof MODES)[number]["id"];

const RECIPE_STORAGE_KEY = "sayhello:creative-recipe";

function normalize(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d");
}

function recipePhase(section: string): "bia" | "than" | "ket" {
  if (section === "bia") return "bia";
  if (section === "rsvp" || section === "cam-on") return "ket";
  return "than";
}

function readInitialQuery() {
  if (typeof window === "undefined") {
    return { mode: "kham-pha" as ModeId, q: "", group: "", section: "", action: "", item: "" };
  }
  const params = new URLSearchParams(window.location.search);
  const rawMode = params.get("mode");
  const mode: ModeId =
    rawMode === "ky-thuat" || rawMode === "mau-goc" ? rawMode : "kham-pha";
  return {
    mode,
    q: params.get("q") || "",
    group: params.get("group") || "",
    section: params.get("section") || "",
    action: params.get("action") || "",
    item: params.get("item") || "",
  };
}

function readInitialRecipe(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECIPE_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

export function Library() {
  const [data, setData] = useState<Catalog>();
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/quan-tri/kho-sang-tao/")
      .then(async (response) => {
        if (response.status === 401) {
          window.location.replace("/dang-nhap/");
          return;
        }
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Không thể mở kho");
        setData(result);
      })
      .catch((reason) => setError(reason instanceof Error ? reason.message : "Không thể mở kho"));
  }, []);

  if (!data) {
    return (
      <main className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
        <p role="status" className={`text-[16px] ${error ? "text-danger" : "text-ink-muted"}`}>
          {error || "Đang mở kho sáng tạo…"}
        </p>
      </main>
    );
  }

  return <Browser data={data} />;
}

function Browser({ data }: { data: Catalog }) {
  const initial = useMemo(() => readInitialQuery(), []);
  const [mode, setMode] = useState<ModeId>(initial.mode);
  const [search, setSearch] = useState(initial.q);
  const [groupFilter, setGroupFilter] = useState(initial.group);
  const [sectionFilter, setSectionFilter] = useState(initial.section);
  const [actionFilter, setActionFilter] = useState(initial.action);
  const [selectedKey, setSelectedKey] = useState(() =>
    data.entries.some((e) => entryKey(e) === initial.item) ? initial.item : ""
  );
  const [recipeKeys, setRecipeKeys] = useState<string[]>(() =>
    readInitialRecipe().filter((k) => data.entries.some((e) => entryKey(e) === k))
  );
  const [trayOpen, setTrayOpen] = useState(true);
  const [copiedRecipe, setCopiedRecipe] = useState(false);

  const { entries, sources, applications } = data;

  const variantCountByTech = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of entries) map.set(item.technique, (map.get(item.technique) ?? 0) + 1);
    return map;
  }, [entries]);

  const uniqueGroups = useMemo(() => [...new Set(entries.map((e) => e.group))], [entries]);
  const uniqueSections = useMemo(() => [...new Set(entries.map((e) => SECTIONS[e.section] ?? e.section))], [entries]);
  const uniqueActions = useMemo(() => [...new Set(entries.map((e) => e.action))], [entries]);

  function matchesSearch(item: Entry) {
    if (!search.trim()) return true;
    const source = sources[item.theme];
    const haystack = normalize(
      [
        source.name,
        source.style,
        item.title,
        item.technique,
        item.lesson,
        applications[item.technique],
        item.group,
        SECTIONS[item.section] ?? item.section,
        item.action,
      ].join(" ")
    );
    return normalize(search)
      .trim()
      .split(/\s+/)
      .every((word) => haystack.includes(word));
  }

  const filteredEntries = useMemo(() => {
    return entries.filter((item) => {
      const sectionLabel = SECTIONS[item.section] ?? item.section;
      if (groupFilter && item.group !== groupFilter) return false;
      if (sectionFilter && sectionLabel !== sectionFilter) return false;
      if (actionFilter && item.action !== actionFilter) return false;
      return matchesSearch(item);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entries, groupFilter, sectionFilter, actionFilter, search]);

  const grouped = useMemo(() => {
    const map = new Map<string, Entry[]>();
    for (const item of filteredEntries) {
      const key =
        mode === "kham-pha" ? "all" : mode === "ky-thuat" ? item.technique : item.theme;
      const list = map.get(key) ?? [];
      list.push(item);
      map.set(key, list);
    }
    return map;
  }, [filteredEntries, mode]);

  // Đồng bộ trạng thái lọc và mục đang mở lên URL để chia sẻ / dẫn link từ KHO.md
  useEffect(() => {
    const params = new URLSearchParams();
    if (mode !== "kham-pha") params.set("mode", mode);
    if (search.trim()) params.set("q", search.trim());
    if (groupFilter) params.set("group", groupFilter);
    if (sectionFilter) params.set("section", sectionFilter);
    if (actionFilter) params.set("action", actionFilter);
    if (selectedKey) params.set("item", selectedKey);
    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ""}`;
    window.history.replaceState(null, "", nextUrl);
  }, [mode, search, groupFilter, sectionFilter, actionFilter, selectedKey]);

  useEffect(() => {
    try {
      window.localStorage.setItem(RECIPE_STORAGE_KEY, JSON.stringify(recipeKeys));
    } catch {
      /* bỏ qua nếu trình duyệt chặn lưu trữ cục bộ */
    }
  }, [recipeKeys]);

  const selectedItem = entries.find((e) => entryKey(e) === selectedKey);
  const studioList = filteredEntries.some((e) => entryKey(e) === selectedKey)
    ? filteredEntries
    : entries;

  const recipeItems = useMemo(
    () =>
      recipeKeys
        .map((key) => entries.find((e) => entryKey(e) === key))
        .filter((e): e is Entry => Boolean(e)),
    [entries, recipeKeys]
  );

  const recipeConflicts = useMemo(() => {
    const warnings: string[] = [];
    const biaCount = recipeItems.filter((e) => e.section === "bia").length;
    const albumCount = recipeItems.filter((e) => e.section === "album").length;
    const rsvpCount = recipeItems.filter((e) => e.section === "rsvp").length;
    if (biaCount >= 2) warnings.push(`Đang ghim ${biaCount} nghi thức Mở bìa — mỗi mẫu chỉ nên giữ 1 cách mở chính.`);
    if (albumCount >= 2) warnings.push(`Đang ghim ${albumCount} bố cục Album — nên chốt 1 nhịp ảnh chủ đạo.`);
    if (rsvpCount >= 2) warnings.push(`Đang ghim ${rsvpCount} kiểu Hồi âm — chỉ giữ 1 biểu mẫu duy nhất.`);
    return warnings;
  }, [recipeItems]);

  function togglePin(entry: Entry) {
    const key = entryKey(entry);
    setRecipeKeys((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  }

  async function copyRecipeMarkdown() {
    const phases: [string, "bia" | "than" | "ket"][] = [
      ["1. Mở thiệp (Bìa)", "bia"],
      ["2. Thân thiệp & Tương tác", "than"],
      ["3. Hồi âm & Kết thiệp", "ket"],
    ];
    const lines: string[] = [
      "# Phác thảo phối kỹ thuật từ Kho sáng tạo SayHello",
      "",
    ];
    for (const [heading, phase] of phases) {
      const list = recipeItems.filter((e) => recipePhase(e.section) === phase);
      if (!list.length) continue;
      lines.push(`## ${heading}`);
      for (const item of list) {
        const src = sources[item.theme];
        lines.push(
          `- **${item.title}** (${src.name} · ${item.technique} · ${item.action}) — \`packages/themes/${item.theme}/basic/${item.file}\``
        );
        lines.push(`  - *Ứng dụng:* ${applications[item.technique]}`);
      }
      lines.push("");
    }
    if (recipeConflicts.length) {
      lines.push("## Lưu ý xung đột cần chốt lại");
      for (const w of recipeConflicts) lines.push(`- ${w}`);
      lines.push("");
    }
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopiedRecipe(true);
      setTimeout(() => setCopiedRecipe(false), 2000);
    } catch {
      setCopiedRecipe(false);
    }
  }

  const hasFilters = Boolean(search.trim() || groupFilter || sectionFilter || actionFilter);

  const countForGroup = (g: string) =>
    entries.filter((item) => {
      const sec = SECTIONS[item.section] ?? item.section;
      if (g && item.group !== g) return false;
      if (sectionFilter && sec !== sectionFilter) return false;
      if (actionFilter && item.action !== actionFilter) return false;
      return matchesSearch(item);
    }).length;

  const countForAction = (a: string) =>
    entries.filter((item) => {
      const sec = SECTIONS[item.section] ?? item.section;
      if (groupFilter && item.group !== groupFilter) return false;
      if (sectionFilter && sec !== sectionFilter) return false;
      if (a && item.action !== a) return false;
      return matchesSearch(item);
    }).length;

  const countForSection = (s: string) =>
    entries.filter((item) => {
      const sec = SECTIONS[item.section] ?? item.section;
      if (groupFilter && item.group !== groupFilter) return false;
      if (s && sec !== s) return false;
      if (actionFilter && item.action !== actionFilter) return false;
      return matchesSearch(item);
    }).length;

  const [showIdeas, setShowIdeas] = useState(false);
  const ideas = useMemo(() => findIdeas(data.ideas, search), [data.ideas, search]);
  const techniqueCount = Object.keys(applications).length;
  const sourceCount = Object.keys(sources).length;

  return (
    <main className={`mx-auto w-full max-w-6xl px-5 pt-7 sm:px-8 sm:pt-10 ${recipeItems.length ? "pb-48" : "pb-24"}`}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/"
          className="inline-flex min-h-[38px] items-center gap-1.5 text-[14px] font-medium text-ink-muted transition-colors hover:text-accent"
        >
          ← Quản trị duyệt đơn
        </Link>
        <p className="text-[13.5px] font-medium text-ink-muted tabular-nums">
          {hasFilters
            ? `Đang hiện ${filteredEntries.length} / ${entries.length} mục`
            : `${entries.length} mẫu vật · ${techniqueCount} kỹ thuật · ${sourceCount} mẫu gốc`}
        </p>
      </div>

      <header className="flex flex-col gap-5 border-b border-line pb-7 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h1 className="font-[family-name:var(--font-serif)] text-[clamp(36px,5.4vw,54px)] font-medium leading-[1.06] tracking-[-0.02em] text-ink">
            Kho sáng tạo &amp; hiệu ứng
          </h1>
          <p className="mt-2.5 text-[15.5px] leading-relaxed text-ink-muted">
            Lưu trữ các kỹ thuật mở bìa, tương tác chạm, nhịp album và bố cục đã kiểm chứng. Mở phòng thử để soi ở 320/390/1440 px, so sánh đôi biến thể hoặc ghim vào khay phối mẫu mới.
          </p>
        </div>

        <div
          className="relative flex min-h-[46px] w-full items-center rounded-[6px] border border-line-strong transition-colors focus-within:border-accent focus-within:ring-2 focus-within:ring-[var(--accent-ring)] lg:w-[340px]"
          style={{ background: "var(--surface-input)" }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className="ml-3.5 h-[18px] w-[18px] shrink-0 text-ink-soft"
          >
            <circle cx="9" cy="9" r="5.75" stroke="currentColor" strokeWidth="1.6" />
            <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            aria-label="Tìm trong kho sáng tạo"
            placeholder="Tìm theo nhu cầu, kỹ thuật, mẫu…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="min-h-[44px] w-full bg-transparent px-3 text-[15px] text-ink placeholder:text-ink-soft focus:outline-none"
          />
          {search && (
            <button
              type="button"
              aria-label="Xoá từ khoá tìm kiếm"
              onClick={() => setSearch("")}
              className="mr-1.5 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[5px] text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
            >
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-4 w-4">
                <path d="M4.5 4.5L11.5 11.5M11.5 4.5L4.5 11.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </div>
      </header>

      <section className="mt-5 border-b border-line pb-5">
        <button type="button" aria-expanded={showIdeas} aria-controls="design-ideas"
          onClick={() => setShowIdeas(!showIdeas)}
          className="flex min-h-11 w-full items-center justify-between gap-3 text-left font-medium hover:text-accent">
          <span>Gợi ý thiết kế theo nhu cầu ({ideas.length})</span>
          <span className="text-sm text-accent">{showIdeas ? "Thu gọn" : "Xem gợi ý"}</span>
        </button>
        <div id="design-ideas" hidden={!showIdeas}>
          <p className="mb-4 text-base text-ink-muted">
            Tìm ở ô trên, thử “ít ảnh”, “nhiều lễ” hoặc “hồi âm”. Gợi ý để phát triển thêm từ demo.
            Bộ lọc bên dưới chỉ áp dụng cho cảnh trong phòng thử.
          </p>
          {!ideas.length && <p>Chưa có gợi ý phù hợp. Thử bớt từ khóa.</p>}
          <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {ideas.map(({ id, name, tags, idea }) => (
              <li key={id} className="border-t border-line pt-3">
                <a href={`/demo/${id}/`} target="_blank" rel="noopener noreferrer"
                  className="font-medium text-accent hover:underline">{name} ↗</a>
                <p className="my-1 text-sm text-ink-muted">{tags}</p>
                <p className="text-base leading-relaxed">{idea}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        aria-label="Chế độ xem và bộ lọc kho"
        className="mt-6 space-y-4 rounded-[8px] border border-line bg-elevated p-4 sm:p-5"
        style={{ boxShadow: "var(--shadow-card)" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <nav aria-label="Chế độ duyệt kho" className="inline-flex flex-wrap items-center gap-1 rounded-[7px] border border-line bg-subtle p-1">
            {MODES.map((m) => {
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMode(m.id)}
                  className={`min-h-[38px] cursor-pointer rounded-[5px] px-3.5 text-[14px] font-medium transition-colors ${
                    active
                      ? "bg-accent text-accent-ink shadow-xs"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </nav>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-[210px]">
              <Select
                size="sm"
                ariaLabel="Lọc theo phần thiệp"
                value={sectionFilter}
                onChange={setSectionFilter}
                options={[
                  { value: "", label: "Tất cả phần thiệp", hint: String(countForSection("")) },
                  ...uniqueSections.map((sec) => ({
                    value: sec,
                    label: sec,
                    hint: String(countForSection(sec)),
                  })),
                ]}
              />
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setGroupFilter("");
                  setSectionFilter("");
                  setActionFilter("");
                }}
                className="inline-flex min-h-[40px] cursor-pointer items-center rounded-[6px] border border-line-strong bg-subtle/70 px-3.5 text-[13.5px] font-medium text-ink transition-colors hover:border-accent hover:text-accent"
              >
                Xóa bộ lọc
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
            <span className="shrink-0 text-[13px] font-medium text-ink-soft sm:w-20">Nhóm</span>
            <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0" role="group" aria-label="Lọc theo nhóm sáng tạo">
              <button
                type="button"
                aria-pressed={groupFilter === ""}
                onClick={() => setGroupFilter("")}
                className={`inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[6px] px-3 text-[13px] font-medium transition-colors ${
                  groupFilter === ""
                    ? "bg-ink text-canvas"
                    : "border border-line text-ink-muted hover:border-line-strong hover:text-ink"
                }`}
              >
                <span>Tất cả</span>
                <span className="opacity-75 tabular-nums">({countForGroup("")})</span>
              </button>
              {uniqueGroups.map((group) => {
                const active = groupFilter === group;
                const count = countForGroup(group);
                return (
                  <button
                    key={group}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setGroupFilter(active ? "" : group)}
                    className={`inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[6px] px-3 text-[13px] font-medium transition-colors ${
                      active
                        ? "border border-accent bg-accent-soft text-accent"
                        : "border border-line text-ink-muted hover:border-line-strong hover:text-ink"
                    }`}
                  >
                    <span>{group}</span>
                    <span className="opacity-70 tabular-nums">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
            <span className="shrink-0 text-[13px] font-medium text-ink-soft sm:w-20">Cử chỉ</span>
            <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0" role="group" aria-label="Lọc theo thao tác">
              <button
                type="button"
                aria-pressed={actionFilter === ""}
                onClick={() => setActionFilter("")}
                className={`inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[6px] px-3 text-[13px] font-medium transition-colors ${
                  actionFilter === ""
                    ? "bg-ink text-canvas"
                    : "border border-line text-ink-muted hover:border-line-strong hover:text-ink"
                }`}
              >
                <span>Mọi thao tác</span>
                <span className="opacity-75 tabular-nums">({countForAction("")})</span>
              </button>
              {uniqueActions.map((action) => {
                const active = actionFilter === action;
                const count = countForAction(action);
                return (
                  <button
                    key={action}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActionFilter(active ? "" : action)}
                    className={`inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[6px] px-3 text-[13px] font-medium transition-colors ${
                      active
                        ? "border border-accent bg-accent-soft text-accent"
                        : "border border-line text-ink-muted hover:border-line-strong hover:text-ink"
                    }`}
                  >
                    <span>{action}</span>
                    <span className="opacity-70 tabular-nums">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {!grouped.size && (
        <div className="mt-10 rounded-[8px] border border-line bg-elevated p-8 text-center">
          <p className="font-[family-name:var(--font-serif)] text-[24px] text-ink">
            Chưa có mẫu vật nào khớp bộ lọc hiện tại
          </p>
          <p className="mt-1.5 text-[14.5px] text-ink-muted">
            Thử bỏ bớt điều kiện cử chỉ hoặc từ khoá để xem đầy đủ 16 kỹ thuật trong kho.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setGroupFilter("");
              setSectionFilter("");
              setActionFilter("");
            }}
            className="mt-4 inline-flex min-h-[42px] cursor-pointer items-center rounded-[6px] bg-accent px-5 text-[14px] font-semibold text-accent-ink hover:bg-accent-hover"
          >
            Xem toàn bộ kho
          </button>
        </div>
      )}

      <div className="mt-8 space-y-12">
        {[...grouped].map(([groupKey, cards]) => {
          const source = sources[cards[0].theme];
          return (
            <section key={groupKey}>
              {mode === "ky-thuat" && (
                <div className="mb-5 flex flex-col gap-2 border-l-2 border-accent pl-4">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <h2 className="font-[family-name:var(--font-serif)] text-[30px] font-medium leading-tight text-ink">
                      {groupKey}
                    </h2>
                    <span className="rounded-[4px] bg-subtle px-2 py-0.5 text-[13px] font-medium text-ink-muted tabular-nums">
                      {cards.length} biến thể
                    </span>
                  </div>
                  <p className="max-w-3xl text-[15px] leading-relaxed text-ink-muted">
                    {applications[cards[0].technique]}
                  </p>
                </div>
              )}

              {mode === "mau-goc" && (
                <div className="mb-5 rounded-[8px] border border-line bg-elevated p-5" style={{ boxShadow: "var(--shadow-card)" }}>
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <div>
                      <h2 className="font-[family-name:var(--font-serif)] text-[30px] font-medium leading-tight text-ink">
                        {source.name}
                      </h2>
                      <p className="mt-1 text-[14px] font-medium text-accent">{source.style}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-[14px]">
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-ink underline underline-offset-4 hover:text-accent"
                      >
                        Xem nguồn tham khảo ↗
                      </a>
                      <a
                        href={`/demo/${cards[0].theme}/`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[38px] items-center rounded-[6px] border border-line-strong bg-subtle/70 px-3.5 font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                      >
                        Mở toàn bộ thiệp ↗
                      </a>
                    </div>
                  </div>
                  <p className="mt-2.5 max-w-3xl text-[15px] leading-relaxed text-ink-muted">
                    {source.direction}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {cards.map((item) => {
                  const key = entryKey(item);
                  const pinned = recipeKeys.includes(key);
                  const variantTotal = variantCountByTech.get(item.technique) ?? 1;
                  const sectionName = SECTIONS[item.section] ?? item.section;

                  return (
                    <article
                      key={key}
                      className={`group flex flex-col overflow-hidden rounded-[8px] border bg-elevated transition-colors ${
                        pinned ? "border-accent ring-1 ring-accent/35" : "border-line hover:border-line-strong"
                      }`}
                      style={{ boxShadow: "var(--shadow-card)" }}
                    >
                      <div className="relative bg-subtle p-2.5">
                        <button
                          type="button"
                          onClick={() => setSelectedKey(key)}
                          aria-label={`Mở phòng thử: ${item.title}`}
                          className="relative block aspect-[390/540] w-full cursor-pointer overflow-hidden rounded-[6px] border border-line bg-canvas text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element -- ảnh chụp mẫu vật WebP tĩnh */}
                          <img
                            src={entryThumb(item)}
                            alt=""
                            loading="lazy"
                            className="h-full w-full object-cover object-top transition-transform duration-300 motion-reduce:transition-none group-hover:scale-[1.02]"
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 via-black/15 to-transparent"
                          />
                          <span className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-[6px] bg-accent px-2.5 py-1 text-[13px] font-semibold text-accent-ink shadow-sm">
                            ▶ Thử ngay
                          </span>
                        </button>

                        <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap items-center gap-1.5">
                          <span className="rounded-[5px] bg-[#14110f]/82 px-2 py-0.5 text-[13px] font-medium text-[#f5efe4] backdrop-blur-xs">
                            {sources[item.theme].name}
                          </span>
                          {variantTotal > 1 && (
                            <span className="rounded-[5px] bg-elevated/92 px-2 py-0.5 text-[13px] font-medium text-ink shadow-xs">
                              {variantTotal} biến thể
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          aria-pressed={pinned}
                          aria-label={pinned ? `Bỏ ${item.title} khỏi bản phối` : `Ghim ${item.title} vào bản phối`}
                          onClick={() => togglePin(item)}
                          className={`absolute right-4 top-4 inline-flex min-h-[34px] cursor-pointer items-center rounded-[6px] border px-2.5 text-[13px] font-medium shadow-xs transition-colors ${
                            pinned
                              ? "border-accent bg-accent text-accent-ink"
                              : "border-line-strong bg-elevated/95 text-ink hover:border-accent hover:text-accent"
                          }`}
                        >
                          {pinned ? "✓ Đã ghim" : "+ Phối"}
                        </button>
                      </div>

                      <div className="flex flex-1 flex-col p-4">
                        <div className="flex flex-wrap items-center gap-1.5 text-[13px]">
                          <span className="rounded-[4px] bg-subtle px-2 py-0.5 font-medium text-ink-muted">
                            {sectionName}
                          </span>
                          <span className="rounded-[4px] bg-accent-soft px-2 py-0.5 font-medium text-accent">
                            {item.action}
                          </span>
                          <span className="text-ink-soft">{item.technique}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedKey(key)}
                          className="mt-2 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        >
                          <h3 className="font-[family-name:var(--font-serif)] text-[22px] font-semibold leading-snug text-ink transition-colors group-hover:text-accent">
                            {item.title}
                          </h3>
                        </button>

                        <p className="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-ink-muted">
                          {item.lesson}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {recipeItems.length > 0 && (
        <aside
          aria-label="Khay phối mẫu"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-line-strong bg-elevated/96 shadow-[0_-12px_36px_rgba(0,0,0,0.16)] backdrop-blur-md"
        >
          <div className="mx-auto max-w-6xl px-4 py-3 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setTrayOpen((v) => !v)}
                  aria-expanded={trayOpen}
                  className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 text-[15px] font-semibold text-ink"
                >
                  <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-accent px-2 text-[13px] font-semibold text-accent-ink tabular-nums">
                    {recipeItems.length}
                  </span>
                  <span>Khay phối mẫu mới</span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    fill="none"
                    className={`h-4 w-4 text-accent transition-transform ${trayOpen ? "rotate-180" : ""}`}
                  >
                    <path d="M4 10L8 6L12 10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                {recipeConflicts.length > 0 && (
                  <span className="rounded-[5px] border border-danger-border bg-danger-soft px-2.5 py-0.5 text-[13px] font-medium text-danger">
                    {recipeConflicts.length} cảnh báo trùng vai trò
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void copyRecipeMarkdown()}
                  className="inline-flex min-h-[38px] cursor-pointer items-center rounded-[6px] bg-accent px-4 text-[13.5px] font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
                >
                  {copiedRecipe ? "✓ Đã chép Markdown" : "Sao chép phác thảo Markdown"}
                </button>
                <button
                  type="button"
                  onClick={() => setRecipeKeys([])}
                  className="inline-flex min-h-[38px] cursor-pointer items-center rounded-[6px] border border-line-strong bg-subtle/70 px-3 text-[13px] font-medium text-ink-muted hover:border-accent hover:text-ink"
                >
                  Xoá hết
                </button>
              </div>
            </div>

            {trayOpen && (
              <div className="mt-3 space-y-2.5 border-t border-line pt-3">
                {recipeConflicts.length > 0 && (
                  <div role="status" className="rounded-[6px] border border-danger-border bg-danger-soft px-3 py-2 text-[13.5px] text-danger">
                    {recipeConflicts.join(" ")}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
                  {([
                    ["Mở bìa", "bia"],
                    ["Thân & Tương tác", "than"],
                    ["Hồi âm & Kết", "ket"],
                  ] as const).map(([heading, phase]) => {
                    const list = recipeItems.filter((e) => recipePhase(e.section) === phase);
                    return (
                      <div key={phase} className="rounded-[6px] border border-line bg-subtle/50 p-2.5">
                        <p className="mb-1.5 text-[13px] font-semibold text-ink-muted">
                          {heading} ({list.length})
                        </p>
                        {list.length ? (
                          <div className="flex flex-wrap gap-1.5">
                            {list.map((item) => {
                              const k = entryKey(item);
                              return (
                                <span
                                  key={k}
                                  className="inline-flex items-center gap-1.5 rounded-[5px] border border-line-strong bg-elevated px-2 py-1 text-[13px] text-ink"
                                >
                                  <button
                                    type="button"
                                    onClick={() => setSelectedKey(k)}
                                    className="cursor-pointer font-medium hover:text-accent"
                                  >
                                    {sources[item.theme].name} · {item.title}
                                  </button>
                                  <button
                                    type="button"
                                    aria-label={`Bỏ ${item.title} khỏi khay phối`}
                                    onClick={() => togglePin(item)}
                                    className="cursor-pointer text-ink-soft hover:text-danger"
                                  >
                                    ×
                                  </button>
                                </span>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-[13px] text-ink-soft">Chưa ghim mục nào</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </aside>
      )}

      {selectedItem && (
        <Studio
          data={data}
          item={selectedItem}
          items={studioList}
          isPinned={recipeKeys.includes(entryKey(selectedItem))}
          onTogglePin={togglePin}
          select={(next) => setSelectedKey(entryKey(next))}
          close={() => setSelectedKey("")}
        />
      )}
    </main>
  );
}
