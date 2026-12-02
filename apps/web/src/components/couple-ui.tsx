// Khung và kiểu chung của các trang dành cho cặp đôi (đăng nhập, tạo thiệp, quản lý), cùng giọng với trang chủ.
import Link from "next/link";
import { Cormorant_Garamond } from "next/font/google";

const serif = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
});

export function CoupleShell({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={`${serif.variable} min-h-screen w-full overflow-x-clip bg-[#14110F] text-[#F4EDE1]`}>
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-6 sm:px-8">
        <Link href="/" className="inline-flex min-h-[44px] items-center text-[13px] uppercase tracking-[0.42em] text-[#D9A86C]">SayHello</Link>
        <Link href="/#mau" className="inline-flex min-h-[44px] items-center text-[15px] text-[#C9BCA6] transition-colors hover:text-[#F4EDE1]">Các mẫu thiệp</Link>
      </header>
      <main className={`mx-auto w-full px-5 pb-20 sm:px-8 ${wide ? "max-w-5xl" : "max-w-xl"}`}>{children}</main>
    </div>
  );
}

export function Heading({ children, note }: { children: React.ReactNode; note?: React.ReactNode }) {
  return (
    <div className="mb-8 mt-4">
      <h1 className="font-[family-name:var(--font-serif)] text-[clamp(36px,7vw,56px)] font-medium leading-[1.05] tracking-[-0.01em]">{children}</h1>
      {note && <p className="mt-3 max-w-xl text-[17px] font-light leading-relaxed text-[#C9BCA6]">{note}</p>}
    </div>
  );
}
