// Khung và kiểu chung của các trang dành cho cặp đôi (đăng nhập, tạo thiệp, quản lý), đồng bộ Light / Dark với trang chủ.
import { SiteHeader } from "@/components/layout/site-header";

export function CoupleShell({ children, wide = false }: { children: React.ReactNode; wide?: boolean | "full" }) {
  const maxWidth = wide === "full" ? "max-w-6xl" : wide ? "max-w-5xl" : "max-w-xl";
  return (
    <div className="trang-chu min-h-screen w-full overflow-x-clip bg-canvas text-ink">
      <SiteHeader variant="portal" wide={wide} />
      <main className={`mx-auto w-full px-5 pb-24 pt-7 sm:px-8 sm:pt-10 ${maxWidth}`}>{children}</main>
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
        <p className="mb-1.5 text-[14px] font-medium text-accent">{eyebrow}</p>
      )}
      <h1 className="font-[family-name:var(--font-serif)] text-[clamp(34px,6vw,50px)] font-medium leading-[1.08] tracking-[-0.015em] text-ink">
        {children}
      </h1>
      {note && <p className="mt-2.5 max-w-[62ch] text-[15px] leading-relaxed text-ink-muted sm:text-[16px]">{note}</p>}
    </div>
  );
}
