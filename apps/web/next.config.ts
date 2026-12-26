import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Badge Next.js che nút Thiết kế ở góc trái dưới trên điện thoại.
  devIndicators: false,
  // Old demo URLs may still be embedded in saved invitations.
  async redirects() {
    const photos = ["hero", "groom", "bride", "tea", "table", "thanks", "gate"];
    const legacy = {
      ...Object.fromEntries(photos.map((photo, i) => [
        "thap-ly/images/" + (i === 6 ? "xem-truoc" : "anh" + (i + 1)) + ".jpg", photo,
      ])),
      ...Object.fromEntries(Object.entries({
        hero: "hero", bride: "bride", groom: "groom", thanks: "thanks",
        walk: "street", still: "table", tea: "tea", preview: "gate",
      }).map(([name, photo]) => ["dao-xuan/images/" + name + ".webp", photo])),
    };
    const oldSets: Record<string, string[]> = {
      "bien-som": photos, "mam-qua": photos, "gio-lanh": photos,
      "phong-thu": [...photos, "street", "gate"],
      "dam-sen": ["hero", "groom", "bride", "gate", "thanks", "tea", "street", "table", "gate"],
      "son-mai": ["groom", "hero", "bride", "tea", "street", "thanks", "gate"],
    };
    for (const id of ["cua-dong-duong", "hop-nhan", "khan-voan", "trau-cau"]) {
      oldSets[id] = ["hero", "tea", "street", "groom", "bride", "thanks", "gate"];
    }
    for (const [id, set] of Object.entries(oldSets)) {
      set.forEach((photo, i) => {
        const file = i === set.length - 1 ? "xem-truoc" : "anh" + (i + 1);
        legacy[id + "/images/" + file + ".jpg"] = photo;
      });
    }
    return Object.entries(legacy).map(([file, photo]) => ({
      source: "/_e/themes/" + file,
      destination: "/_e/standard-kit/assets/" + photo + ".webp",
      permanent: false,
    }));
  },
  cacheComponents: true,
  partialPrefetching: true,
  // Đường dẫn thiệp luôn kết thúc bằng dấu /
  trailingSlash: true,
  transpilePackages: ["@sayhello/engine"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
