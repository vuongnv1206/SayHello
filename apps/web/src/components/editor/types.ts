import type { ThemeCategory } from "@/lib/theme-types";
import type { WeddingStyle } from "@/lib/theme-styles";
import type { VowsCopy } from "./sections/vows-fields";

export type MusicOptions = ReturnType<typeof import("@sayhello/engine/music").musicOptions>;

export type ThemeChoice = {
  archived?: boolean;
  id: string;
  name: string;
  tier: "basic" | "premium" | "signature";
  poster: string;
  hasAnnounce?: boolean;
  defaultVoice?: string;
  defaultMusic?: string;
  hasCountdown?: boolean;
  calendarParts?: string[];
  category?: ThemeCategory;
  styles?: WeddingStyle[];
  topics: { music?: string; host?: string; id: string; name: string; swatch: string[] }[];
};

export type Milestone = { time: string; label: string };
export type EventForm = { milestones?: Milestone[]; mapLink?: string; mapFor?: string; countdown?: boolean; region?: string; familyRole?: string; arrival?: string; title: string; date: string; venue: string; address: string; lunar: string };
export type Wording = { host: string; region: string };
export type Family = { representative?: string; rank?: string; father: string; mother: string; address: string };
export type AccountForm = { shared?: boolean; bankCode: string; number: string; name: string };
export type Stored = {
  studioRevision?: string;
  photoDraft?: boolean;
  slug: string;
  theme: string;
  palette: string;
  published: boolean;
  accepting?: boolean;
  content: {
    guestbook?: boolean;
    wishMotion?: string;
    vows?: VowsCopy;
    chapters?: Record<string, string>;
    groom?: { short?: string; full?: string };
    bride?: { short?: string; full?: string };
    city?: string;
    events?: (EventForm & { main?: boolean })[];
    groomInitial?: string;
    brideInitial?: string;
    order?: string;
    families?: (Family & { side: string })[];
    wording?: Wording;
    voice?: string;
    music?: string;
    video?: string;
    videoPoster?: string;
    musicStart?: number;
    musicOptions?: MusicOptions;
    shareTextOnly?: boolean;
    effects?: boolean;
    fxPreset?: string;
    sectionLayout?: string[];
    revealStyle?: string;
    texts?: { letter?: string; rsvpLead?: string; thanks?: string };
    accounts?: { who: string; bankCode: string; number: string; name: string }[];
  };
};

const successors = new Map([
  ["thiep-noi-vip", "thiep-noi-anh-vip"],
  ["gio-lanh-vip", "gio-lanh-nhat-quang"],
  ["den-trang", "den-trang-bac"],
  ["cuon-phim", "cuon-phim-am-ban"],
  ["tiec-duoi-tan-cay", "tan-cay-chang-vang"],
]);

export function choiceForDraft(catalog: ThemeChoice[], id: string) {
  const target = successors.get(id) ?? id;
  return catalog.find((t) => t.id === target);
}

export const TITLES = ["Lễ thành hôn", "Lễ vu quy", "Lễ đính hôn", "Tiệc cưới", "Tiệc mừng nhà trai", "Tiệc mừng nhà gái"];
export type TonePreset = { tone: string; text: string };
export const RSVP_PRESETS: TonePreset[] = [
  { tone: "Trang trọng", text: "Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi." },
  { tone: "Thân mật", text: "Rất mong bạn bớt chút thời gian tới chung vui cùng chúng mình." },
  { tone: "Ngắn gọn", text: "Vui lòng xác nhận trước ngày cưới để gia đình chu đáo đón tiếp." },
];
export const THANKS_PRESETS: TonePreset[] = [
  { tone: "Trang trọng", text: "Cảm ơn quý khách đã dành thời gian chung vui cùng gia đình chúng tôi." },
  { tone: "Thân mật", text: "Cảm ơn bạn thật nhiều vì đã luôn bên cạnh và chúc phúc cho chúng mình." },
  { tone: "Ngắn gọn", text: "Trân trọng cảm ơn tình cảm và sự hiện diện quý báu của quý khách." },
];
export const LETTER_PRESETS: TonePreset[] = [
  { tone: "Trang trọng", text: "Sau quãng thời gian tìm hiểu và đồng hành, chúng tôi trân trọng báo tin vui và kính mời quý khách đến chung vui trong ngày trọng đại của hai gia đình." },
  { tone: "Thân mật", text: "Cuối cùng thì ngày chúng mình mong chờ cũng tới. Rất vui được mời bạn đến ăn tiệc, trò chuyện và giữ lại thật nhiều kỷ niệm đẹp cùng tụi mình." },
  { tone: "Ngắn gọn", text: "Chúng mình chính thức về chung một nhà. Mong được đón bạn đến chung vui và chúc phúc!" },
];
export const DRAFT_KEY = "sayhello:nhap-thiep";
export const blankEvent = (): EventForm => ({ title: "", date: "", venue: "", address: "", lunar: "" });
export const SIDES = ["Nhà trai", "Nhà gái"] as const;
export const FAMILY_FIELDS: [keyof Family, string, number, string][] = [
  ["father", "Tên ông", 40, "Đoàn Quang Hải"],
  ["mother", "Tên bà", 40, "Tôn Nữ Minh Tâm"],
  ["address", "Địa chỉ gia đình", 80, "Phường Vỹ Dạ, Thành phố Huế"],
];
export const blankFamilies = (): Family[] => SIDES.map(() => ({ father: "", mother: "", address: "" }));
export const WHO = ["Chú rể", "Cô dâu"] as const;

export const slugOf = (a: string, b: string) =>
  `${a} ${b}`.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/, "");
