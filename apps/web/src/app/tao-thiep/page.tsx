import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { BANKS, FX_PRESETS, MUSIC_TRACKS, REVEAL_STYLES } from "@sayhello/engine";
import { CoupleShell, Heading } from "@/components/couple-ui";
import { InviteEditor, type ThemeChoice } from "@/components/invite-editor";
import { THEME_LIST, getThemeVariants } from "@/lib/themes";
import type { ThemeCategory } from "@/lib/theme-types";

export const metadata: Metadata = { title: "Tạo thiệp · SayHello", robots: { index: false } };

const FEATURED = ["hop-nhan", "cua-dong-duong", "trau-cau", "bien-som", "mam-qua", "phong-thu", "dam-sen", "thap-ly", "khan-voan", "gio-lanh", "son-mai"];

// Mẫu tạm gỡ khỏi danh mục bán (giữ gói để thiệp đã bán vẫn mở được)
const HIDDEN: string[] = [];

export default function CreatePage() {
  const themes: ThemeChoice[] = [...THEME_LIST]
    .filter((t) => !HIDDEN.includes(t.id))
    .sort((a, b) => {
      const rank = (id: string) => (FEATURED.includes(id) ? FEATURED.indexOf(id) : FEATURED.length);
      return rank(a.id) - rank(b.id) || a.id.localeCompare(b.id);
    })
    .map((entry) => ({
      id: entry.id,
      name: entry.theme.name,
      tier: entry.theme.tier as "basic" | "premium" | "signature",
      poster: existsSync(join(process.cwd(), "public", "posters", `${entry.id}.jpg`)) ? `/posters/${entry.id}.jpg` : entry.preview,
      hasAnnounce: Boolean(entry.theme.announce),
      category: (entry.theme.category || "doc-ban") as ThemeCategory,
      topics: getThemeVariants(entry).map((v) => ({ id: v.id, name: v.name || v.id, swatch: [...(v.swatch || [])] })),
    }));
  return (
    <CoupleShell wide="full">
      <Heading eyebrow="Trình thiết kế thiệp" note="Chọn mẫu, điền thông tin. Lưu xong, bạn có đường dẫn để gửi khách qua Zalo.">Tạo thiệp cưới</Heading>
      <InviteEditor themes={themes} banks={[...BANKS]} tracks={[...MUSIC_TRACKS]} fxPresets={[...FX_PRESETS]} revealStyles={[...REVEAL_STYLES]} />
    </CoupleShell>
  );
}
