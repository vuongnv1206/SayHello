import type { Metadata } from "next";
import { CoupleShell, Heading } from "@/components/couple-ui";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = { title: "Đăng nhập · SayHello", robots: { index: false } };

export default function LoginPage() {
  return (
    <CoupleShell>
      <Heading eyebrow="Tài khoản cặp đôi" note="Nhập email để vào trang tạo và quản lý thiệp cưới của bạn.">Đăng nhập</Heading>
      <LoginForm />
    </CoupleShell>
  );
}
