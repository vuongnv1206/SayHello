// Kiểu chung của form, nút và bề mặt thẻ trong các trang cặp đôi (tương thích Light / Dark).
export const field =
  "min-h-[48px] w-full rounded-[4px] border border-line-strong bg-[var(--surface-input)] px-4 text-[15px] sm:text-[16px] text-ink placeholder:text-ink-soft outline-none transition-colors duration-150 hover:border-accent/60 focus:border-accent focus:bg-[var(--surface-input-focus)] focus:ring-2 focus:ring-[var(--accent-ring)]";

export const fieldGroup =
  "flex min-h-[48px] w-full items-center rounded-[4px] border border-line-strong bg-[var(--surface-input)] transition-colors duration-150 hover:border-accent/60 focus-within:border-accent focus-within:bg-[var(--surface-input-focus)] focus-within:ring-2 focus-within:ring-[var(--accent-ring)]";

export const label = "mb-2 block text-[14px] font-medium text-ink-muted";

export const primary =
  "inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-[4px] bg-accent px-6 text-[15px] font-semibold text-accent-ink shadow-sm transition-colors duration-150 hover:bg-accent-hover disabled:pointer-events-none disabled:opacity-50";

export const ghost =
  "inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-[4px] border border-line-strong bg-elevated px-5 text-[14px] font-medium text-ink transition-colors duration-150 hover:border-accent hover:text-accent disabled:pointer-events-none disabled:opacity-50";

export const card =
  "rounded-[4px] border border-line bg-elevated p-5 shadow-[var(--shadow-card)] sm:p-7";

export const subCard =
  "rounded-[4px] border border-line bg-subtle/70 p-4 sm:p-5";

export const danger =
  "inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[4px] border border-danger-border bg-danger-soft/50 px-4 text-[14px] font-medium text-danger transition-colors hover:bg-danger-soft disabled:pointer-events-none disabled:opacity-50";
