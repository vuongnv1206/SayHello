// Dựng HTML xem trước tức thì cho trình soạn thiệp (/tao-thiep/). Không ghi database; chỉ nhận yêu cầu cùng nguồn.
import { readMilestones } from "@sayhello/engine/milestones";
import { googleMapsLink } from "@sayhello/engine/maps";
import { BANKS, buildInviteData, parseInvitationInput, renderDocument } from "@sayhello/engine";
import { reply, isSecure } from "@/lib/api";
import { illustration } from "@/lib/demo-cases";
import { THEMES, getThemeVariants } from "@/lib/themes";
import { currentUser } from "@/lib/auth";
import { editorialTargets, personalSceneFields } from "@/lib/studio-sections";
import { photoData } from "@/lib/photos";

type PreviewPayload = Record<string, unknown> & {
  theme?: string;
  palette?: string;
  kind?: string;
  events?: Array<{ milestones?: unknown; mapLink?: string; countdown?: boolean; title?: string; date?: string; venue?: string; address?: string; lunar?: string }>;
};

export async function renderPreview(request: Request, input: unknown) {
  const raw = (input && typeof input === "object" && !Array.isArray(input)
    ? input
    : {}) as PreviewPayload;

  const themeId = typeof raw.theme === "string" && Object.hasOwn(THEMES, raw.theme) ? raw.theme : Object.keys(THEMES)[0];
  const entry = THEMES[themeId];
  if (!entry) return reply({ error: "Không có mẫu này" }, 404);

  const variants = getThemeVariants(entry);
  const palette = typeof raw.palette === "string" && variants.some((v) => v.id === raw.palette) ? raw.palette : "";

  // Điền giá trị mẫu theo từng trường còn trống để giữ nguyên ngày giờ / chữ người dùng vừa chọn
  const demo = entry.demo as {
    groom?: { short?: string };
    bride?: { short?: string };
    events?: Array<{ title: string; date: string; venue: string; address?: string; lunar?: string }>;
  };
  const fallbackEvents = (demo.events || []).map((e) => ({
    title: e.title,
    date: String(e.date).slice(0, 16),
    venue: e.venue,
    address: e.address || "",
    lunar: e.lunar || "",
  }));

  const rawEvents = Array.isArray(raw.events) ? raw.events : [];
  const mergedEvents =
    themeId === "tin-hy"
      ? rawEvents
      : rawEvents.length > 0
        ? rawEvents.map((ev, i) => {
            const fb = fallbackEvents[i] || fallbackEvents[0] || {
              title: "Lễ thành hôn",
              date: "2027-04-18T09:00",
              venue: "Tư gia",
              address: "",
              lunar: "",
            };
            const title = typeof ev?.title === "string" && ev.title.trim() ? ev.title.trim() : fb.title;
            const date = typeof ev?.date === "string" && ev.date.trim() ? ev.date.slice(0, 16) : fb.date;
            // Never combine a real place or directions with the sample's address.
            const typedVenue = typeof ev?.venue === "string" ? ev.venue.trim() : "";
            const typedAddress = typeof ev?.address === "string" ? ev.address.trim() : "";
            const mapLink = googleMapsLink(ev?.mapLink);
            const personalPlace = Boolean(typedVenue || typedAddress || mapLink);
            const venue = personalPlace ? typedVenue || "Tên địa điểm" : fb.venue;
            const address = personalPlace ? typedAddress : fb.address;
            const lunar = typeof ev?.lunar === "string" && ev.lunar.trim() ? ev.lunar.trim() : "";
            return { title, date, venue, address, lunar, milestones: readMilestones(ev?.milestones), mapLink, countdown: ev?.countdown === true && Boolean(ev.date) };
          })
        : fallbackEvents;

  const hasCustomDate = rawEvents.some((e) => typeof e?.date === "string" && e.date.trim());

  const guestPreview = raw.guestPreview === true;
  const accountRows: { bankCode?: string; number?: string; name?: string }[] =
    Array.isArray(raw.accounts) ? raw.accounts.slice(0, 2) : [];
  const editingAccounts = accountRows.some(a =>
    [a?.bankCode, a?.number, a?.name].some(value => typeof value === "string" && value.trim()));
  const normalized = parseInvitationInput(guestPreview ? {
    ...raw, slug: "xem-thu", theme: themeId, palette,
  } : {
    ...raw,
    slug: "xem-thu",
    theme: themeId,
    palette,
    published: true,
    accepting: true,
    groom: typeof raw.groom === "string" && raw.groom.trim() ? raw.groom : demo.groom?.short || "Nhật Minh",
    bride: typeof raw.bride === "string" && raw.bride.trim() ? raw.bride : demo.bride?.short || "Thanh Trúc",
    // Incomplete rows should not reset the rest of a live Studio preview.
    accounts: accountRows.filter(a => a?.bankCode && BANKS.some(([code]) => code === a.bankCode) &&
      typeof a.number === "string" && /^\d{6,20}$/.test(a.number) && typeof a.name === "string" && a.name.trim()),
    events: mergedEvents,
    main: hasCustomDate || mergedEvents.length > 0 ? raw.main : 0,
  });

  if (!normalized.ok) return reply({ error: normalized.error }, 400);
  let photoDemo = guestPreview ? { ...entry.demo, images: { personal: true, album: [] } } : entry.demo;
  if (typeof raw.photoSlug === "string" && /^[a-z0-9-]{3,64}$/.test(raw.photoSlug)) {
    const user = await currentUser(isSecure(request));
    if (!user && guestPreview) return reply({ error: "Đăng nhập lại để xem ảnh đã lưu." }, 401);
    if (user) photoDemo = await photoData(entry.demo, raw.photoSlug, user.id, themeId);
  }
  // Local files stay on the device. Render the correct number of photo slots
  // before the theme lays out its album, then Studio substitutes object URLs.
  const roles = !raw.photoSlug && typeof raw.draftRoles === "string" ? raw.draftRoles : "";
  if (!raw.photoSlug && (raw.hasDraftPhotos === true || roles) && /^[ahgbt]*$/.test(roles)) {
    const album = Array.from(roles, (_, i) => `/api/thiep/xem-thu/anh/draft-${i}/`);
    const role = (key: string) => album[roles.indexOf(key)] || "";
    const hero = role("h") || album[0] || "";
    const focus = typeof raw.draftFocus === "string" ? raw.draftFocus : "";
    const notes = Array.isArray(raw.draftNotes) ? raw.draftNotes : [];
    const images = {
      ...(themeId === "korean" ? { photoNotes: album.map((_, i) => typeof notes[i] === "string" ? notes[i].trim().slice(0, 160) : "") } : {}),
      personal: true, album, hero, couple: hero, preview: hero,
      focus: Object.fromEntries(album.map((url, i) => [url, focus[i] === "t" ? 20 : focus[i] === "b" ? 80 : 50])),
      bride: role("b"), groom: role("g"), thanks: role("t") || album.at(-1),
    };
    photoDemo = { ...entry.demo, images };
  }
  const data: Record<string, unknown> = {
    ...buildInviteData(photoDemo, normalized.value.content, "xem-thu", { accepting: raw.accepting !== false }),
    apiUrl: "",
  };

  let sampleSchedule = false;
  // Only Studio uses illustrative content. Publishing keeps the engine's
  // strict empty-field and photo rules. Never copy examples into the draft.
  if (!guestPreview && !raw.photoSlug && raw.studio === true) {
    // Test the theme's own section conditions before inserting sample content.
    data.studioContent = { ...data, images: roles || raw.hasDraftPhotos ? data.images : { personal: true, album: [] } };
    const sample = illustration(themeId, entry.demo) as Record<string, unknown>;
    if (!roles && !raw.hasDraftPhotos) {
      data.images = sample.images;
      data.slug = sample.slug;
    }
    const personalFields = personalSceneFields(themeId, data);
    const hasLocation = rawEvents.some(e => [e?.venue, e?.address].some(v => typeof v === "string" && v.trim()) || googleMapsLink(e?.mapLink));
    if (hasLocation) personalFields.add("city");
    if (editingAccounts) personalFields.add("accounts");
    for (const key of ["story", "program", "tips", "deadline", "contacts", "travel", "stays",
      "privateNote", "dressCode", "dressColors", "paperInvite", "city", "accounts", "families"]) {
      if (personalFields.has(key)) continue;
      const value = data[key];
      if ((!value || (Array.isArray(value) && !value.length)) && sample[key]) data[key] = sample[key];
    }
    for (const key of ["groom", "bride"]) {
      if (typeof raw[key] !== "string" || !raw[key].trim()) data[key] = sample[key];
    }
    if (rawEvents.length <= 1 && !hasLocation && !rawEvents.some(e => e?.title || e?.date || readMilestones(e?.milestones).length)) {
      sampleSchedule = true;
      for (const key of ["events", "date", "places"]) data[key] = sample[key];
    }
  }

  data.sheetUrl = "";
  data.simulate = true;
  data.studioEditor = !guestPreview && raw.studio === true;
  if (data.studioEditor) data.studioLayout = raw.sectionLayout;
  const isAnnounce = raw.kind === "bao-hy" && Boolean(entry.theme.announce);
  const renderedData = isAnnounce ? { ...data, kind: "bao-hy" } : data;
  const html = renderDocument(entry.theme, renderedData, {
    assetBase: entry.assetBase,
    topic: palette,
  });

  // Trả kèm gợi ý đúng theo dữ liệu thực tế đã render (kể cả fallback demo) để sửa & Undo hoạt động ngay từ bản nháp trống
  const renderedAny = renderedData as {
    groom?: { short?: string };
    bride?: { short?: string };
    date?: string;
    events?: Array<{ title?: string; venue?: string; address?: string; main?: boolean; date?: string }>;
    texts?: { rsvpLead?: string; thanks?: string; letter?: string };
  };
  const hintsHeader = encodeURIComponent(
    JSON.stringify({
      sampleSchedule,
      mainIndex: renderedAny.events?.findIndex(e => e.main),
      mainEventIso: (renderedAny.events?.find(e => e.main)?.date || renderedAny.date || renderedAny.events?.at(-1)?.date || "").slice(0, 16),
      groom: (renderedAny.groom?.short || "").trim(),
      bride: (renderedAny.bride?.short || "").trim(),
      eventTitles: (renderedAny.events || []).map((e) => (e.title || "").trim()).filter(Boolean),
      venues: (renderedAny.events || []).map((e) => (e.venue || "").trim()).filter(Boolean),
      addresses: (renderedAny.events || []).map((e) => (e.address || "").trim()).filter(Boolean),
      rsvpLead: (renderedAny.texts?.rsvpLead || "").trim(),
      thanks: (renderedAny.texts?.thanks || "").trim(),
      letter: (renderedAny.texts?.letter || "").trim(),
    })
  );

  const targets = data.studioEditor ? editorialTargets(themeId, renderedData) : [];
  const output = targets.length ? html.replace("</body>", () =>
    `<script type="application/json" id="sh-editor-targets">${JSON.stringify(targets).replace(/</g, "\\u003c")}</script></body>`
  ) : html;
  return new Response(output, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
      "X-SH-Preview-Hints": hintsHeader.length <= 4096 ? hintsHeader : "",
    },
  });
}
