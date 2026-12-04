// Thiệp ăn hỏi: mời dự lễ ăn hỏi, tại /t/<slug>/an-hoi/.
import { cardPage } from "@/lib/card-page";

export async function GET(request: Request, { params }: RouteContext<"/t/[slug]/an-hoi">) {
  return cardPage(request, (await params).slug, { kind: "an-hoi" });
}
