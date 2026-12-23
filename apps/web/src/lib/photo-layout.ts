export type PhotoLayout = {
  roles: Record<string, string>;
  order: string[];
  palette: string;
  focus: Record<string, number>;
};
export type LayoutRecord = { revision: number; data: PhotoLayout | null; conflict?: boolean };
export const roles = { hero: "Ảnh đôi", bride: "Cô dâu", groom: "Chú rể", thanks: "Ảnh kết" };

export function arrange<T extends {id:string; slot:string}>(photos:T[], saved?: PhotoLayout | null) {
  const available = photos.filter(p => !p.slot.endsWith("-cutout"));
  const ids = new Set(available.map(p=>p.id));
  const order = saved ? saved.order.filter(id=>ids.has(id)) : available
    .filter(p=>p.slot.startsWith("album-") || p.slot.startsWith("library-")).map(p=>p.id);
  const assigned: Record<string,string> = {};
  for (const role of Object.keys(roles)) {
    const selected = saved?.roles[role];
    const id = selected && ids.has(selected) ? selected : available.find(p=>p.slot===role)?.id;
    if (id) assigned[role] = id;
  }
  return {order, roles:assigned, palette:saved?.palette || "", focus:Object.fromEntries(Object.entries(saved?.focus || {}).filter(([id])=>ids.has(id)))};
}
