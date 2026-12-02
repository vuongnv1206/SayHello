import { reply, sameOrigin } from "@/lib/api";
import { clearSession } from "@/lib/auth";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return reply({ error: "Yêu cầu không hợp lệ" }, 403);
  await clearSession();
  return reply({ ok: true });
}
