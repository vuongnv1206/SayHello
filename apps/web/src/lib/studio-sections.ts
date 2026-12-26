// Scene IDs used by Studio and the preview API. Empty IDs disable an unsupported field.
export type EditorialScenes = {
  story: string;
  dressCode: string;
  tips: string;
  privateNote: string;
  program: string;
};

export type EditorialKey = keyof EditorialScenes;

export function isEditorialKey(key: unknown): key is EditorialKey {
  return key === "story" || key === "dressCode" || key === "tips" || key === "privateNote" || key === "program";
}

// Use the final rendered copy so a sample can be tapped before the first edit.
export function editorialTargets(theme: string, data: Record<string, unknown>) {
  const scenes = editorialScenes(theme);
  if (!scenes) return [];
  return Object.entries(scenes).flatMap(([key, scene]) => {
    if (!scene) return [];
    const value = data[key];
    const parts = typeof value === "string" ? value.split(/[|\n]/) : [];
    return [{ key, scene, parts: parts.map(s => s.trim()).filter(Boolean) }];
  });
}

const entries = new Map<string, EditorialScenes>();
function register(themes: string[], overrides: Partial<EditorialScenes> = {}) {
  for (const theme of themes) {
    entries.set(theme, {
      story: "chuyen", dressCode: "luu-y", tips: "luu-y", privateNote: "loi-nhan", program: "luu-y",
      ...overrides,
    });
  }
}

register(["xitie-chinese", "hiyori-winter", "herbier", "papercloud", "kappan", "omniweb", "hiyori-a", "jardim"]);
register(["a-good-day", "alwaysus", "ecardgarden", "everafter"], { program: "lich-trinh" });
register(["chi-hong", "moc-ban", "sao-roi", "trang-non", "but-nghien", "gam-son"], { dressCode: "", program: "lich-trinh" });
register(["botanical-pressed-wildflower", "wild-stems"], { dressCode: "chuong-trinh", tips: "chuong-trinh", program: "chuong-trinh" });
register(["vows"], { dressCode: "lich", tips: "dia-diem", privateNote: "dia-diem", program: "lich" });
register(["hiyori-b"], { dressCode: "trang-phuc", privateNote: "loi-moi", program: "lich" });
register(["heritage"], { privateNote: "thu" });
register(["stitch"], { dressCode: "mau", tips: "mau", program: "mau" });
register(["exhibit"], { dressCode: "", program: "su-kien" });
register(["starlit"], { dressCode: "", tips: "su-kien", program: "su-kien" });
register(["lanna"], { program: "lich-le" });
register(["korean"], { tips: "dan-do", program: "dan-do" });

export const editorialScenes = (theme: string) => entries.get(theme);

// If any part of a combined scene is personal, don't mix examples into the rest.
export function personalSceneFields(theme: string, data: Record<string, unknown>) {
  const scenes = editorialScenes(theme);
  const skip = new Set<string>();
  if (!scenes) return skip;
  const fields = Object.entries({ ...scenes, dressColors: scenes.dressCode });
  const personal = new Set<string>();
  for (const [key, id] of fields) {
    const value = data[key];
    if (id && (Array.isArray(value) ? value.length : value)) personal.add(id);
  }
  for (const [key, id] of fields) if (personal.has(id)) skip.add(key);
  return skip;
}
