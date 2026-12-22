import type { Metadata } from "next";
import { Be_Vietnam_Pro, Cormorant_Garamond } from "next/font/google";
import "./globals.css";

// Chữ giao diện ứng dụng (trình sửa, bảng điều khiển). Bắt buộc có bộ ký tự tiếng Việt.
const sans = Be_Vietnam_Pro({
  variable: "--font-vn",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
});

// Chữ tiêu đề biên tập dùng chung toàn web, nạp 1 lần tại root.
const serif = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "SayHello · Thiệp cưới online",
  description: "Tự làm thiệp cưới online mở ra như một món quà, gửi khách qua Zalo, nhận xác nhận và lời chúc ngay trên điện thoại.",
};

// Áp dụng Light/Dark trước khi trình duyệt vẽ khung hình đầu tiên để tránh chớp màu (FOUC).
const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem('sayhello:theme');var t=(s==='light'||s==='dark')?s:(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');var r=document.documentElement;r.dataset.theme=t;r.style.colorScheme=t;}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" suppressHydrationWarning className={`${sans.variable} ${serif.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-canvas text-ink transition-colors duration-200">{children}</body>
    </html>
  );
}
