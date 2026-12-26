import { isArchivedTheme } from "@/lib/themes";

// Only public sample routes opt in. Never add editor controls to a delivered invitation.
export function withStudioLink(documentHtml: string, theme: string) {
  if (isArchivedTheme(theme)) return documentHtml;
  return documentHtml.replace(/<\/body>/i, `<script defer data-studio-theme="${encodeURIComponent(theme)}" src="/demo-studio.js"></script></body>`);
}
