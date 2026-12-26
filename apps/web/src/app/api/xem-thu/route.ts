import { readJson } from "@/lib/api";
import { renderPreview } from "@/lib/render-preview";

export async function POST(request: Request) {
  const parsed = await readJson(request, 14000);
  if ("error" in parsed) return parsed.error;
  return renderPreview(request, parsed.body);
}
