import "server-only";
import { reply } from "@/lib/api";
import { callGuestFunction } from "@/lib/guest-store";
import type { GuestData } from "@/lib/guests";

/** Đọc khách của thiệp thuộc chủ này; thiệp của người khác trả 404 như thiệp không tồn tại. */
export async function loadGuests(ownerId: string, slug: string): Promise<{ data: GuestData } | { error: Response }> {
  try {
    const data = await callGuestFunction<GuestData | null>("list_guests", { p_owner: ownerId, p_slug: slug });
    return data ? { data } : { error: reply({ error: "Không có thiệp này" }, 404) };
  } catch (error) {
    console.error(error);
    return { error: reply({ error: "Chưa đọc được danh sách khách" }, 502) };
  }
}
