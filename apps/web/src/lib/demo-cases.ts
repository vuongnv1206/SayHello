import { lunarText } from "@sayhello/engine";
import type { ThemeDemoData } from "./theme-types";

// Public previews share one representative per old family. Do not resolve saved invitations here.
const representatives = new Map([
  ["gio-lanh-standard", "gio-lanh"],
  ["gio-lanh-nhat-quang", "gio-lanh"],
  ["ao-dai-premium", "ao-dai"],
  ["hong-thiep-premium", "hong-thiep"],
  ["le-duong", "le-duong-premium"],
  ["le-duong-vip", "le-duong-premium"],
]);

export const demoThemeId = (id: string) => representatives.get(id) ?? id;

// Use the same illustration for the public demo and the empty editor only.
export function illustration(theme:string, fallback:ThemeDemoData) {
  return theme === "gio-lanh" ? caseData(demoCases[0]) : fallback;
}
export const demoCases = [
  {
    id: "1", title: "Sớm bên biển", groom: "Minh Hải", bride: "An Nhiên",
    day: "2027-04-18", city: "Đà Nẵng", hour: "11:30",
    address: "Đường Võ Nguyên Giáp, Đà Nẵng", venue: "Sân hiên bên biển",
    letter: "Từ buổi sớm cùng đi dọc bờ cát, chúng mình đã hẹn sẽ trở về đây trong ngày cưới.",
    hero: "shore", setting: "terrace", thanks: "hands",
    album: ["rings", "linen", "bouquet", "shoes", "flowers", "vows", "chairs", "sign", "table", "aisle", "roses"],
  },
  {
    id: "2", title: "Lễ ngoài vườn", groom: "Đức Anh", bride: "Hạ Vy",
    day: "2027-08-08", city: "Đà Lạt", hour: "16:30",
    address: "Đường Hoa Hồng, Đà Lạt", venue: "Vườn dưới đồi",
    letter: "Dưới tán cây nơi chúng mình từng hẹn hò, xin dành một chỗ cho bạn trong buổi chiều tháng Tám.",
    hero: "ceremony", setting: "garden", thanks: "hill",
    album: ["aisle", "hands", "sign", "chairs", "bouquet", "table", "vows", "linen", "roses", "flowers", "banquet"],
  },
  {
    id: "3", title: "Tiệc dưới ánh đèn", groom: "Quang Huy", bride: "Mai Chi",
    day: "2027-12-12", city: "Hà Nội", hour: "18:30",
    address: "Đường Thanh Niên, Hà Nội", venue: "Sảnh Ánh Trăng",
    letter: "Chúng mình gặp nhau trong một đêm nhạc mùa đông. Tháng Mười Hai này, mong được nâng ly cùng bạn.",
    hero: "lanterns", setting: "chandelier", thanks: "vows",
    album: ["shoes", "rings", "hall", "hands", "table", "roses", "sign", "banquet", "linen", "flowers", "bouquet"],
  },
];

const photo = (id: string) => `/demo-cases/${id}.webp`;

export function caseData(profile: typeof demoCases[number]): ThemeDemoData {
  const { id, groom, bride, city, day, hour, venue, address, letter } = profile;
  const date = `${day}T${hour}:00+07:00`;
  const lunar = lunarText(date);
  return {
    slug: "demo-case-" + id, groom: { short: groom, full: groom }, bride: { short: bride, full: bride },
    city, date, texts: { letter }, simulate: true, order: "groom-first",
    events: [
      { title: "Lễ thành hôn", date: day + "T09:00:00+07:00", venue, address, lunar },
      { title: "Tiệc cưới", date, venue, address, lunar, main: true },
    ],
    places: [{ label: venue, address }],
    images: caseImages(profile),
  };
}

function caseImages(profile: typeof demoCases[number]) {
  return {
    personal: true, hero: photo(profile.hero), preview: photo(profile.hero),
    venue: photo(profile.setting), thanks: photo(profile.thanks), album: profile.album.map(photo),
  };
}
