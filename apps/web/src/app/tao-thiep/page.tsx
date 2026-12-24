import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { BANKS, FX_PRESETS, MUSIC_TRACKS, REVEAL_STYLES } from "@sayhello/engine";
import { CoupleShell, Heading } from "@/components/ui/couple-ui";
import { InviteEditor, type ThemeChoice } from "@/components/editor/invite-editor";
import { themeChoices, getThemeVariants } from "@/lib/themes";
import type { ThemeCategory } from "@/lib/theme-types";

export const metadata: Metadata = { title: "Tạo thiệp · SayHello", robots: { index: false } };


export default function CreatePage() {
  const themes: ThemeChoice[] = themeChoices.map(({ entry, archived }) => ({
      id: entry.id,
      archived,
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
