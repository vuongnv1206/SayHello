// Thiệp báo hỷ của cặp đôi tại /t/<slug>/bao-hy/: báo tin cho người không mời tiệc.
import { cardPage } from "@/lib/card-page";

export async function GET(request: Request, { params }: RouteContext<"/t/[slug]/bao-hy">) {
  return cardPage(request, (await params).slug, { announce: true });
}
