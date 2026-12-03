import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { BANKS, MUSIC_TRACKS } from "@sayhello/engine";
import { CoupleShell, Heading } from "@/components/couple-ui";
import { InviteEditor, type ThemeChoice } from "@/components/invite-editor";
import { THEME_LIST, getThemeVariants } from "@/lib/themes";

export const metadata: Metadata = { title: "Tạo thiệp · SayHello", robots: { index: false } };

const FEATURED = ["mam-qua", "phong-thu", "dam-sen", "hy-khoi", "vuon-trang", "thap-ly", "khan-voan", "duong-ruoc-dau", "gio-lanh", "song-hy"];

export default function CreatePage() {
  const themes: ThemeChoice[] = [...THEME_LIST]
    .sort((a, b) => FEATURED.indexOf(a.id) - FEATURED.indexOf(b.id))
    .map((entry) => ({
      id: entry.id,
      name: entry.theme.name,
      poster: existsSync(join(process.cwd(), "public", "posters", `${entry.id}.jpg`)) ? `/posters/${entry.id}.jpg` : entry.preview,
      topics: getThemeVariants(entry).map((v) => ({ id: v.id, name: v.name || v.id, swatch: [...(v.swatch || [])] })),
    }));
  return (
    <CoupleShell wide>
      <Heading eyebrow="Trình thiết kế thiệp" note="Chọn mẫu, điền thông tin. Lưu xong, bạn có đường dẫn để gửi khách qua Zalo.">Tạo thiệp cưới</Heading>
      <InviteEditor themes={themes} banks={[...BANKS]} tracks={[...MUSIC_TRACKS]} />
    </CoupleShell>
  );
}
