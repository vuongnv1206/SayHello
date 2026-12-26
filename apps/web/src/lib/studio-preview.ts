import "server-only";
import { callGuestFunction } from "./guest-store";

export const validKey = (s:string) => /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(s);
export function snapshot(action:"page"|"file"|"create"|"stage"|"upload"|"commit"|"remove",
  id:string, editor:string|null=null, version:string|null=null, slot:number|null=null, data:string|null=null) {
  return callGuestFunction<string|null>("studio_preview",{
    p_action:action,p_id:id,p_editor:editor,p_version:version,p_slot:slot,p_data:data,
  });
}
