"use client";

import { Suspense, useEffect, useState } from "react";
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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (variant !== "home") return;
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [variant]);

  const isHome = variant === "home";
  const headerClass = isHome
    ? `fixed inset-x-0 top-0 z-30 border-b transition-all duration-300 ${
        scrolled
          ? "border-line backdrop-blur-md"
          : "border-transparent bg-transparent"
      }`
    : "sticky top-0 z-30 border-b border-line backdrop-blur-md transition-colors duration-200";

  return (
    <header
      className={headerClass}
      style={{
        background: !isHome || scrolled ? "var(--surface-header)" : "transparent",
      }}
    >
      <div className={`mx-auto flex w-full ${containerWidth} items-center justify-between gap-2 px-4 py-2.5 sm:gap-3 sm:px-8 sm:py-3`}>
        <Link
          href="/"
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 font-[family-name:var(--font-serif)] text-[22px] font-semibold tracking-[-0.01em] text-ink transition-opacity hover:opacity-80 sm:text-[24px]"
        >
          <span aria-hidden="true" className={`inline-block h-2.5 w-2.5 bg-accent ${isHome ? "rounded-full" : "rounded-[6px]"}`} />
          SayHello
        </Link>

        <nav aria-label="Điều hướng chính" className="flex items-center gap-1 sm:gap-2">
          {isHome ? (
            <>
              <a
                href="#mau"
                className="hidden min-h-[44px] items-center whitespace-nowrap rounded-full px-3 text-[14px] font-medium text-ink-muted transition-colors hover:bg-subtle/80 hover:text-ink sm:inline-flex"
              >
                Mẫu thiệp
              </a>
              <a
                href="#hanh-trinh"
                className="hidden min-h-[44px] items-center whitespace-nowrap rounded-full px-3 text-[14px] font-medium text-ink-muted transition-colors hover:bg-subtle/80 hover:text-ink lg:inline-flex"
              >
                Sau khi gửi
              </a>
              <a
                href="#hieu-ung"
                className="hidden min-h-[44px] items-center whitespace-nowrap rounded-full px-3 text-[14px] font-medium text-ink-muted transition-colors hover:bg-subtle/80 hover:text-ink md:inline-flex"
              >
                Chất liệu
              </a>
              <a
                href="#bang-gia"
                className="hidden min-h-[44px] items-center whitespace-nowrap rounded-full px-3 text-[14px] font-medium text-ink-muted transition-colors hover:bg-subtle/80 hover:text-ink md:inline-flex"
              >
                Bảng giá
              </a>
              <ThemeToggle className="rounded-full" />
              <Link
                href="/quan-ly/"
                className="hidden min-h-[44px] items-center whitespace-nowrap px-2.5 text-[14px] font-medium text-ink transition-colors hover:text-accent min-[360px]:inline-flex sm:px-3"
              >
                <span className="border-b border-ink/35 pb-0.5 transition-colors hover:border-accent">
                  <span className="sm:hidden">Quản lý</span>
                  <span className="hidden sm:inline">Thiệp của tôi</span>
                </span>
              </Link>
              <Link
                href="/tao-thiep/"
                className="inline-flex min-h-[42px] shrink-0 items-center whitespace-nowrap rounded-full bg-accent px-4 text-[14px] font-semibold text-accent-ink shadow-sm transition-colors hover:bg-accent-hover sm:px-5"
              >
                Tạo thiệp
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
