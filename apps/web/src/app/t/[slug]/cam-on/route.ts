// Thiệp cảm ơn: gửi khách sau ngày cưới, tại /t/<slug>/cam-on/.
import { cardPage } from "@/lib/card-page";

export async function GET(request: Request, { params }: RouteContext<"/t/[slug]/cam-on">) {
  return cardPage(request, (await params).slug, { kind: "cam-on" });
}
