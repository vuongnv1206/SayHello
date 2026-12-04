// Thiệp mời của cặp đôi tại /t/<slug>/.
import { cardPage } from "@/lib/card-page";

export async function GET(request: Request, { params }: RouteContext<"/t/[slug]">) {
  return cardPage(request, (await params).slug);
}
