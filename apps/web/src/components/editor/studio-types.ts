export type InlineFieldKey =
  | "groom"
  | "bride"
  | "eventTitle"
  | "venue"
  | "address"
  | "rsvpLead"
  | "thanks"
  | "letter";

export const inlineLimits: Record<InlineFieldKey, number> = {
  groom: 30, bride: 30, eventTitle: 40, venue: 80, address: 120,
  rsvpLead: 200, thanks: 200, letter: 800,
};

export type InlineRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

export type InlineComputedStyle = {
  fontFamily: string;
  fontSize: string;
  fontWeight: string;
  fontStyle: string;
  fontVariant: string;
  lineHeight: string;
  letterSpacing: string;
  wordSpacing: string;
  textAlign: string;
  textTransform: string;
  textIndent: string;
  whiteSpace: string;
  wordBreak: string;
  overflowWrap: string;
  boxSizing: string;
  paddingTop: string;
  paddingRight: string;
  paddingBottom: string;
  paddingLeft: string;
  color: string;
};

export type InlineEditSession = {
  nodeId: string;
  field: InlineFieldKey;
  label: string;
  originalText: string;
  value: string;
  multiline: boolean;
  isWrapped: boolean;
  rect: InlineRect;
  style: InlineComputedStyle;
  fontLinks?: string[];
};

export type StudioSheetKey = import("@/lib/studio-sections").EditorialKey | "event" | "monogram" | "quick" | "add" | "events" | "photos" | "bank" | "music" | "publish" | null;

export type ContextualSuggestion = {
  tone: "Trang trọng" | "Thân mật" | "Ngắn gọn";
  variants: string[];
};

const RSVP_SUGGESTIONS: ContextualSuggestion[] = [
  {
    tone: "Trang trọng",
    variants: [
      "Sự hiện diện của quý khách là niềm vinh hạnh lớn của gia đình chúng tôi.",
      "Kính mong quý khách xác nhận tham dự để gia đình chu đáo đón tiếp.",
      "Rất hân hạnh được đón tiếp quý khách trong ngày vui của hai gia đình.",
    ],
  },
  {
    tone: "Thân mật",
    variants: [
      "Rất mong bạn bớt chút thời gian tới chung vui cùng chúng mình.",
      "Cho chúng mình biết bạn có tới được không để tụi mình xếp chỗ thật chu đáo nhé.",
      "Có bạn chung vui thì ngày cưới của tụi mình trọn vẹn hơn nhiều lắm.",
    ],
  },
  {
    tone: "Ngắn gọn",
    variants: [
      "Vui lòng xác nhận trước ngày cưới để gia đình chu đáo đón tiếp.",
      "Báo giúp chúng mình trước ngày lễ nhé.",
      "Rất mong nhận được phản hồi từ bạn.",
    ],
  },
];

const THANKS_SUGGESTIONS: ContextualSuggestion[] = [
  {
    tone: "Trang trọng",
    variants: [
      "Cảm ơn quý khách đã dành thời gian chung vui cùng gia đình chúng tôi.",
      "Trân trọng cảm ơn tình cảm và sự hiện diện quý báu của quý khách.",
      "Gia đình chúng tôi xin chân thành cảm ơn lời chúc tốt đẹp từ quý khách.",
    ],
  },
  {
    tone: "Thân mật",
    variants: [
      "Cảm ơn bạn thật nhiều vì đã luôn bên cạnh và chúc phúc cho chúng mình.",
      "Cảm ơn đã dành ngày cuối tuần đến ăn tiệc và lưu kỷ niệm cùng tụi mình.",
      "Thật may mắn khi có bạn trong khoảnh khắc đáng nhớ này.",
    ],
  },
  {
    tone: "Ngắn gọn",
    variants: [
      "Cảm ơn vì đã đến chung vui cùng chúng mình.",
      "Hẹn gặp bạn trong ngày vui của hai đứa.",
      "Trân trọng cảm ơn và hẹn sớm gặp lại.",
    ],
  },
];

const LETTER_SUGGESTIONS: ContextualSuggestion[] = [
  {
    tone: "Trang trọng",
    variants: [
      "Sau quãng thời gian tìm hiểu và đồng hành, chúng tôi trân trọng báo tin vui và kính mời quý khách đến chung vui trong ngày trọng đại của hai gia đình.",
      "Sự hiện diện và lời chúc phúc của quý khách sẽ làm cho buổi lễ thêm phần trang trọng và ấm áp.",
    ],
  },
  {
    tone: "Thân mật",
    variants: [
      "Cuối cùng thì ngày chúng mình mong chờ cũng tới. Rất vui được mời bạn đến ăn tiệc, trò chuyện và giữ lại thật nhiều kỷ niệm đẹp cùng tụi mình.",
      "Từ những buổi cà phê đầu tiên đến hôm nay, hành trình của tụi mình luôn có sự dõi theo của những người thương yêu. Rất mong được đón bạn.",
    ],
  },
  {
    tone: "Ngắn gọn",
    variants: [
      "Chúng mình chính thức về chung một nhà. Mong được đón bạn đến chung vui và chúc phúc.",
      "Một chương mới sắp bắt đầu, hẹn gặp bạn trong ngày vui của hai đứa.",
    ],
  },
];

const EVENT_TITLE_SUGGESTIONS: ContextualSuggestion[] = [
  { tone: "Trang trọng", variants: ["Lễ thành hôn", "Lễ vu quy", "Lễ tân hôn", "Lễ đính hôn"] },
  { tone: "Thân mật", variants: ["Tiệc mừng", "Tiệc tối thân mật", "Tiệc báo hỷ"] },
  { tone: "Ngắn gọn", variants: ["Tiệc cưới", "Lễ cưới"] },
];

export function suggestionsForField(field: InlineFieldKey): ContextualSuggestion[] {
  if (field === "rsvpLead") return RSVP_SUGGESTIONS;
  if (field === "thanks") return THANKS_SUGGESTIONS;
  if (field === "letter") return LETTER_SUGGESTIONS;
  if (field === "eventTitle") return EVENT_TITLE_SUGGESTIONS;
  return [];
}
