export type ThemeTopic = {
  musicTrack?: string;
  id: string;
  name?: string;
  desc?: string;
  swatch?: readonly string[];
  vars?: Readonly<Record<string, string>>;
  fonts?: string;
  themeColor?: string;
};

export type ThemeMoment = {
  id: string;
  verb?: string;
  verbLabel?: string;
  trigger?: string;
  durationMs?: number;
  easing?: string;
  reducedFallback?: string;
};

type CardKindSpec = { texts: Readonly<Record<string, string>>; drop: readonly string[] };

export type ThemeCategory = "doc-ban" | "hien-dai";

export type ThemeSpec = {
  defaultTopic?: string;
  id: string;
  name: string;
  version: string;
  layout?: string;
  tier?: string;
  category?: ThemeCategory;
  gateMs?: number;
  tagline?: string;
  voice?: string;
  moment?: ThemeMoment;
  topics?: readonly ThemeTopic[];
  palettes?: readonly ThemeTopic[];
  features?: Readonly<Record<string, string>>;
  announce?: CardKindSpec;
  engagement?: CardKindSpec;
  thankyou?: CardKindSpec;
};

export type ThemeDemoData = Record<string, unknown> & {
  groom?: { short?: string; full?: string };
  bride?: { short?: string; full?: string };
  date?: string;
  city?: string;
  images?: { preview?: string; hero?: string; album?: string[] };
};

export type ThemeRegistryEntry = {
  id: string;
  collection: "premium" | "standard" | "signature";
  creator: string;
  theme: ThemeSpec;
  demo: ThemeDemoData;
  assetBase: string;
  preview: string;
};
