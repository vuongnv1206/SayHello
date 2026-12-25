import { SiteHeader } from "@/components/layout/site-header";
import { Library } from "./library";
import "./library.css";

export const metadata = { title: "Kho sáng tạo & hiệu ứng · SayHello", robots: { index: false } };

export default function CreativePage() {
  return (
    <div className="trang-chu min-h-screen w-full overflow-x-clip bg-canvas text-ink">
      <SiteHeader variant="portal" wide="full" />
      <Library />
    </div>
  );
}
