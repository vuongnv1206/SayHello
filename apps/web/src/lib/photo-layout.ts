export type PhotoLayout = {
  roles: Record<string, string>;
  order: string[];
  palette: string;
  notes?: Record<string, string>;
  focus: Record<string, number>;
};
export type LayoutRecord = { revision: number; data: PhotoLayout | null; conflict?: boolean };
export const roles = { hero: "Ảnh đôi", bride: "Cô dâu", groom: "Chú rể", thanks: "Ảnh kết" };

export function arrange<T extends {id:string; slot:string}>(photos:T[], saved?: PhotoLayout | null) {
  const ids = new Set(photos.map(p=>p.id));
  const order = saved ? saved.order.filter(id=>ids.has(id)) : photos
    .filter(p=>p.slot.startsWith("album-") || p.slot.startsWith("library-")).map(p=>p.id);
  const assigned: Record<string,string> = {};
  for (const role of Object.keys(roles)) {
    const selected = saved?.roles[role];
    const id = selected && ids.has(selected) ? selected : photos.find(p=>p.slot===role)?.id;
    if (id) assigned[role] = id;
  }
  const notes = Object.fromEntries(Object.entries(saved?.notes || {}).filter(([id, text]) => ids.has(id) && text));
  return {order, roles:assigned, ...(Object.keys(notes).length ? { notes } : {}), palette:saved?.palette || "", focus:Object.fromEntries(Object.entries(saved?.focus || {}).filter(([id])=>ids.has(id)))};
}
