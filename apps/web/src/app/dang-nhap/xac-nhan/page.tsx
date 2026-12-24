import type { Metadata } from "next";
import { ConfirmLogin } from "@/components/auth/confirm-login";
import { CoupleShell, Heading } from "@/components/ui/couple-ui";

export const metadata: Metadata = { title: "Xác nhận đăng nhập · SayHello", robots: { index: false } };

export default function ConfirmPage() {
  return (
    <CoupleShell>
      <Heading eyebrow="Bảo mật một lần">Xác nhận đăng nhập</Heading>
      <ConfirmLogin />
    </CoupleShell>
  );
}
