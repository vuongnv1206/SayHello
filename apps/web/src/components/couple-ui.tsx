// Khung và kiểu chung của các trang dành cho cặp đôi (đăng nhập, tạo thiệp, quản lý), cùng giọng với trang chủ.
import Link from "next/link";
import { Cormorant_Garamond } from "next/font/google";

const serif = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
});

export function CoupleShell({ children, wide = false }: { children: React.ReactNode; wide?: boolean | "full" }) {
  const maxWidth = wide === "full" ? "max-w-6xl" : wide ? "max-w-5xl" : "max-w-xl";
  return (
    <div className={`${serif.variable} trang-chu min-h-screen w-full overflow-x-clip bg-[#14110F] text-[#F4EDE1]`}>
      <header className="sticky top-0 z-30 border-b border-[#F4EDE1]/8 bg-[#14110F]/85 backdrop-blur-md">
        <div className={`mx-auto flex w-full ${wide === "full" ? "max-w-6xl" : "max-w-5xl"} items-center justify-between gap-4 px-5 py-3.5 sm:px-8`}>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2.5 text-[13px] font-medium uppercase tracking-[0.38em] text-[#D9A86C] transition-opacity hover:opacity-85"
          >
            <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full bg-[#D9A86C] shadow-[0_0_10px_rgba(217,168,108,0.65)]" />
            SayHello
          </Link>
          <nav aria-label="Điều hướng" className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/#mau"
              className="inline-flex min-h-[40px] items-center rounded-full px-3.5 text-[14px] text-[#C9BCA6] transition-colors hover:bg-white/[0.05] hover:text-[#F4EDE1]"
            >
              Các mẫu thiệp
            </Link>
            <Link
              href="/quan-ly/"
              className="inline-flex min-h-[40px] items-center rounded-full border border-[#F4EDE1]/14 bg-white/[0.03] px-4 text-[14px] font-medium text-[#E9DFCD] transition-colors hover:border-[#D9A86C]/50 hover:text-[#D9A86C]"
            >
              Thiệp của tôi
            </Link>
          </nav>
        </div>
      </header>
      <main className={`mx-auto w-full px-5 pb-24 pt-6 sm:px-8 sm:pt-10 ${maxWidth}`}>{children}</main>
    </div>
  );
}

export function Heading({
  children,
  note,
  eyebrow,
}: {
  children: React.ReactNode;
  note?: React.ReactNode;
  eyebrow?: string;
}) {
  return (
    <div className="mb-8">
      {eyebrow && (
        <p className="mb-2 text-[13px] font-medium uppercase tracking-[0.28em] text-[#D9A86C]">{eyebrow}</p>
      )}
      <h1 className="font-[family-name:var(--font-serif)] text-[clamp(34px,6.5vw,52px)] font-medium leading-[1.06] tracking-[-0.01em] text-[#F4EDE1]">
        {children}
      </h1>
      {note && <p className="mt-3 max-w-2xl text-[16px] font-light leading-relaxed text-[#C9BCA6] sm:text-[17px]">{note}</p>}
    </div>
  );
}
