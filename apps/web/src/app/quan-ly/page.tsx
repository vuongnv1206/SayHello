import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { MAX_INVITATIONS } from "@sayhello/engine";
import { CoupleShell, Heading } from "@/components/ui/couple-ui";
import { InviteList } from "@/components/manage/invite-list";
import { paymentConfig } from "@/lib/payment";
import { THEME_LIST } from "@/lib/themes";

export const metadata: Metadata = { title: "Thiệp của tôi · SayHello", robots: { index: false } };

export default function ManagePage() {
  const themes = THEME_LIST.map((entry) => ({
    id: entry.id,
    name: entry.theme.name,
    poster: existsSync(join(process.cwd(), "public", "posters", `${entry.id}.jpg`)) ? `/posters/${entry.id}.jpg` : entry.preview,
  }));
  return (
    <CoupleShell wide>
      <Heading eyebrow="Bảng điều khiển" note="Quản lý nội dung thiệp, theo dõi khách xác nhận tham dự và lời chúc.">Thiệp của tôi</Heading>
      <InviteList themes={themes} limit={MAX_INVITATIONS} paymentEnabled={Boolean(paymentConfig())} />
    </CoupleShell>
  );
}
