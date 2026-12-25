import { requireAdmin } from "@/lib/require-admin";
import { reply } from "@/lib/api";
import { catalog } from "@/app/admin/kho-sang-tao/catalog";

export async function GET(request: Request) {
  const gate = await requireAdmin(request);
  if ("error" in gate) return gate.error;
  return reply(catalog);
}
