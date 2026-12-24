import type { Metadata } from "next";
import { AdminOrders } from "@/components/manage/admin-orders";
import { CoupleShell, Heading } from "@/components/ui/couple-ui";

export const metadata: Metadata = { title: "Duyệt đơn · SayHello", robots: { index: false } };

export default function AdminPage() {
  return (
    <CoupleShell wide>
      <Heading eyebrow="Quản trị" note="Đối chiếu biến động số dư ngân hàng theo mã đơn SHxxxxxx và bấm duyệt kích hoạt.">
        Đơn chờ duyệt
      </Heading>
      <AdminOrders />
    </CoupleShell>
  );
}
