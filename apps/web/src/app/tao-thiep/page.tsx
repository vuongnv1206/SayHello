import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { libraryTrack } from "@sayhello/engine/music";
import { defaultHost } from "@sayhello/engine/invitation-copy";
import { calendarOptions, BANKS, FX_PRESETS, MUSIC_TRACKS, REVEAL_STYLES } from "@sayhello/engine";
import { InviteEditor, type ThemeChoice } from "@/components/editor/invite-editor";
import { getThemeStyles } from "@/lib/theme-styles";
import { themeChoices, getThemeVariants } from "@/lib/themes";
import type { ThemeCategory } from "@/lib/theme-types";

export const metadata: Metadata = { title: "Tạo thiệp · SayHello", robots: { index: false } };

export default function CreatePage() {
  const themes: ThemeChoice[] = themeChoices.map(({ entry, archived }) => ({
    id: entry.id,
    archived,
    name: entry.theme.name,
    tier: entry.theme.tier as "basic" | "premium" | "signature",
    poster: existsSync(join(process.cwd(), "public", "posters", `${entry.id}.jpg`))
      ? `/posters/${entry.id}.jpg`
      : entry.preview,
    calendarParts: calendarOptions(entry.id),
    defaultVoice: entry.theme.voice,
    defaultMusic: libraryTrack(entry.demo.music, (entry.theme.topics?.find(t => t.id === entry.theme.defaultTopic) ?? entry.theme.topics?.[0])?.musicTrack),
    hasCountdown: ["optional", "required"].includes(entry.theme.features?.countdown || ""),
    hasAnnounce: Boolean(entry.theme.announce),
    category: (entry.theme.category || "doc-ban") as ThemeCategory,
    styles: getThemeStyles(entry.id),
    topics: getThemeVariants(entry).map((v) => ({
      host: defaultHost(entry.theme, v),
      music: libraryTrack(entry.demo.music, v.musicTrack),
      id: v.id,
      name: v.name || v.id,
      swatch: [...(v.swatch || [])],
    })),
  }));

  return (
    <InviteEditor
      themes={themes}
      banks={[...BANKS]}
      tracks={[...MUSIC_TRACKS]}
      fxPresets={[...FX_PRESETS]}
      revealStyles={[...REVEAL_STYLES]}
    />
  );
}
