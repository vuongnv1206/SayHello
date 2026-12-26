import { invitationSubject } from "@sayhello/engine/invitation-copy";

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
  eventIndex?: number;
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

function messageSuggestion(field: "rsvpLead" | "thanks" | "letter", host: string, formal: boolean): ContextualSuggestion {
  const speaker = invitationSubject(host, formal) || (formal ? "Chúng tôi" : "Chúng mình");
  const us = speaker.toLocaleLowerCase("vi");
  const guest = formal ? "quý khách" : "bạn";
  const tone = formal ? "Trang trọng" : "Thân mật";
  if (field === "rsvpLead") return {
    tone,
    variants: formal ? [
      "Kính mong quý khách xác nhận tham dự để " + us + " được đón tiếp chu đáo.",
      speaker + " rất mong nhận được hồi âm của quý khách trước ngày cưới.",
    ] : [
      "Bạn báo cho " + us + " biết có đến chung vui được không nhé!",
      "Bạn hồi âm sớm để " + us + " chuẩn bị đón bạn thật chu đáo nhé.",
    ],
  };
  if (field === "thanks") return {
    tone,
    variants: [
      speaker + (formal ? " trân trọng cảm ơn " : " cảm ơn ") + guest + " đã đến chung vui trong ngày cưới.",
      "Cảm ơn " + guest + " đã dành cho " + us + " những lời chúc tốt đẹp.",
      "Sự hiện diện của " + guest + " là món quà quý giá với " + us + ".",
    ],
  };
  return {
    tone,
    variants: [
      speaker + (formal ? " trân trọng kính mời " : " thân mời ") + guest + (host === "couple" ? " đến chung vui trong ngày cưới của " + us + "." : " đến chung vui trong ngày thành hôn của đôi trẻ."),
      ...(host === "couple" && !formal ? ["Từ những buổi cà phê đầu tiên đến hôm nay, hành trình của tụi mình luôn có sự dõi theo của những người thương yêu. Rất mong được đón bạn."] : []),
      "Ngày cưới sẽ thêm trọn vẹn khi có " + guest + " cùng chia sẻ niềm vui với " + us + ".",
    ],
  };
}

const EVENT_TITLE_SUGGESTIONS: ContextualSuggestion[] = [
  { tone: "Trang trọng", variants: ["Lễ thành hôn", "Lễ vu quy", "Lễ tân hôn", "Lễ đính hôn"] },
  { tone: "Thân mật", variants: ["Tiệc mừng", "Tiệc tối thân mật", "Tiệc báo hỷ"] },
  { tone: "Ngắn gọn", variants: ["Tiệc cưới", "Lễ cưới"] },
];

export function suggestionsForField(field: InlineFieldKey, host = "couple", voice = ""): ContextualSuggestion[] {
  if (field === "eventTitle") return EVENT_TITLE_SUGGESTIONS;
  if (field !== "rsvpLead" && field !== "thanks" && field !== "letter") return [];
  const formal = voice === "trang-trong";
  const guest = formal ? "quý khách" : "bạn";
  const brief = {
    rsvpLead: ["Mong " + guest + " xác nhận tham dự.", "Rất mong nhận được hồi âm từ " + guest + "."],
    thanks: ["Cảm ơn " + guest + " đã đến chung vui.", "Trân trọng cảm ơn và hẹn sớm gặp lại."],
    letter: ["Hẹn gặp " + guest + " trong ngày vui.", "Rất mong được đón " + guest + " trong ngày cưới."],
  };
  return [
    messageSuggestion(field, host, formal),
    messageSuggestion(field, host, !formal),
    { tone: "Ngắn gọn", variants: brief[field] },
  ];
}
