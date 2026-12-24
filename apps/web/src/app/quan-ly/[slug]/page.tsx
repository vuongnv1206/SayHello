import { Suspense } from "react";
import type { Metadata } from "next";
import { CoupleShell, Heading } from "@/components/ui/couple-ui";
import { CardKindsLinks } from "@/components/manage/card-kinds-links";
import { GuestView } from "@/components/manage/guest-view";

export const metadata: Metadata = { title: "Khách mời · SayHello", robots: { index: false } };

// Địa chỉ thiệp (slug) do trình duyệt đọc bằng useParams, nên trang này dựng sẵn được và vẫn chỉ chủ thiệp xem được dữ liệu.
export default function GuestsPage() {
  return (
    <CoupleShell wide>
      <Heading>Khách mời</Heading>
      <Suspense fallback={<p role="status" className="text-[16px] text-ink-muted">Đang tải...</p>}>
        <GuestView />
        <CardKindsLinks />
      </Suspense>
    </CoupleShell>
  );
}
