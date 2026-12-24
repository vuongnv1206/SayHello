"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/ui/theme-toggle";

function PortalLinks({ pathname }: { pathname: string }) {
  const onManage = pathname.startsWith("/quan-ly");
  const onCreate = pathname.startsWith("/tao-thiep");

  return (
    <>
      <Link
        href="/#mau"
        className="hidden min-h-[44px] items-center whitespace-nowrap rounded-[6px] px-3.5 text-[14px] font-medium text-ink-muted transition-colors hover:bg-subtle hover:text-ink sm:inline-flex"
      >
        Mẫu thiệp
      </Link>
      <Link
        href="/tao-thiep/"
        aria-current={onCreate ? "page" : undefined}
        className={`inline-flex min-h-[44px] items-center whitespace-nowrap rounded-[6px] px-3.5 text-[14px] font-medium transition-colors ${
          onCreate ? "bg-accent-soft text-accent" : "text-ink-muted hover:bg-subtle hover:text-ink"
        }`}
      >
        Tạo thiệp
      </Link>
      <ThemeToggle />
      <Link
        href="/quan-ly/"
        aria-current={onManage ? "page" : undefined}
        className={`inline-flex min-h-[44px] items-center whitespace-nowrap rounded-[6px] px-4 text-[14px] font-medium transition-colors ${
          onManage
            ? "bg-accent text-accent-ink"
            : "border border-accent/40 bg-accent-soft text-accent hover:bg-accent hover:text-accent-ink"
        }`}
      >
        Thiệp của tôi
      </Link>
    </>
  );
}

function ActivePortalLinks() {
  const pathname = usePathname() || "/";
  return <PortalLinks pathname={pathname} />;
}

export function SiteHeader({
  variant = "home",
  wide = "full",
}: {
  variant?: "home" | "portal";
  wide?: boolean | "full";
}) {
  const containerWidth = wide === "full" ? "max-w-6xl" : "max-w-5xl";

  return (
    <header
      className="sticky top-0 z-30 border-b border-line backdrop-blur-md transition-colors duration-200"
      style={{ background: "var(--surface-header)" }}
    >
      <div className={`mx-auto flex w-full ${containerWidth} items-center justify-between gap-3 px-4 py-3 sm:px-8`}>
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2.5 font-[family-name:var(--font-serif)] text-[22px] font-semibold tracking-[-0.01em] text-ink transition-opacity hover:opacity-80 sm:text-[24px]"
        >
          <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-[6px] bg-accent" />
          SayHello
        </Link>

        <nav aria-label="Điều hướng chính" className="flex items-center gap-1 sm:gap-2">
          {variant === "home" ? (
            <>
              <a
                href="#mau"
                className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-[6px] px-3 text-[14px] font-medium text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
              >
                Mẫu thiệp
              </a>
              <a
                href="#hieu-ung"
                className="hidden min-h-[44px] items-center whitespace-nowrap rounded-[6px] px-3 text-[14px] font-medium text-ink-muted transition-colors hover:bg-subtle hover:text-ink md:inline-flex"
              >
                Hiệu ứng
              </a>
              <a
                href="#bang-gia"
                className="hidden min-h-[44px] items-center whitespace-nowrap rounded-[6px] px-3 text-[14px] font-medium text-ink-muted transition-colors hover:bg-subtle hover:text-ink sm:inline-flex"
              >
                Bảng giá
              </a>
              <a
                href="#quy-trinh"
                className="hidden min-h-[44px] items-center whitespace-nowrap rounded-[6px] px-3 text-[14px] font-medium text-ink-muted transition-colors hover:bg-subtle hover:text-ink lg:inline-flex"
              >
                Quy trình
              </a>
              <ThemeToggle />
              <Link
                href="/quan-ly/"
                className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-[6px] border border-accent/40 bg-accent-soft px-4 text-[14px] font-medium text-accent transition-colors hover:bg-accent hover:text-accent-ink"
              >
                Thiệp của tôi
              </Link>
            </>
          ) : (
            <Suspense fallback={<PortalLinks pathname="" />}>
              <ActivePortalLinks />
            </Suspense>
          )}
        </nav>
      </div>
    </header>
  );
}
