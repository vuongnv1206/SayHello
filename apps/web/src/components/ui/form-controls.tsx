"use client";

import {
  Children,
  isValidElement,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import {
  Checkbox as RadixCheckbox,
  Select as RadixSelect,
  Slider as RadixSlider,
  Switch as RadixSwitch,
} from "radix-ui";

export type SelectOption = {
  value: string;
  label: string;
  hint?: string;
  disabled?: boolean;
};

// Radix Select không nhận value="" trên Select.Item; ánh xạ qua giá trị nội bộ an toàn.
const EMPTY_VALUE = "__sh_empty__";
const toRadixValue = (value: string) => (value === "" ? EMPTY_VALUE : value);
const fromRadixValue = (value: string) => (value === EMPTY_VALUE ? "" : value);

function flattenText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(flattenText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return flattenText(node.props.children);
  return "";
}

function extractOptions(children: ReactNode): SelectOption[] {
  const list: SelectOption[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const el = child as ReactElement<{ value?: string | number; disabled?: boolean; children?: ReactNode }>;
    if (el.type === "option") {
      const label = flattenText(el.props.children).trim();
      const value = el.props.value !== undefined ? String(el.props.value) : label;
      list.push({ value, label, disabled: Boolean(el.props.disabled) });
    } else if (el.props?.children) {
      list.push(...extractOptions(el.props.children));
    }
  });
  return list;
}

const SELECT_SIZES = {
  md: "min-h-[48px] px-4 text-[16px] sm:text-[15.5px]",
  sm: "min-h-[40px] px-3 text-[14px]",
  xs: "min-h-[36px] px-2.5 text-[13px]",
} as const;

export function Select({
  id,
  value,
  onChange,
  options,
  children,
  ariaLabel,
  placeholder = "Chọn mục",
  size = "md",
  className = "",
  disabled = false,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options?: SelectOption[];
  children?: ReactNode;
  ariaLabel?: string;
  placeholder?: string;
  size?: "md" | "sm" | "xs";
  className?: string;
  disabled?: boolean;
}) {
  const items = useMemo(
    () => (options ? options : extractOptions(children)),
    [options, children]
  );
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(null);

  const selected = items.find((opt) => opt.value === value);
  const hasCurrent = Boolean(selected);

  return (
    <div className={`relative w-full ${className}`}>
      {/* Đồng bộ giá trị với label htmlFor và bài kiểm E2E, hoàn toàn ẩn khỏi thao tác người dùng */}
      <select
        id={id}
        value={value}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => triggerRef.current?.focus()}
        className="sr-only pointer-events-none"
      >
        {items.map((opt) => (
          <option key={opt.value} value={opt.value} disabled={opt.disabled}>
            {opt.label}
          </option>
        ))}
      </select>

      <RadixSelect.Root
        value={hasCurrent ? toRadixValue(value) : undefined}
        disabled={disabled}
        onValueChange={(next) => onChange(fromRadixValue(next))}
        onOpenChange={(nextOpen) => {
          if (nextOpen) {
            setPortalContainer(triggerRef.current?.closest("dialog") ?? null);
          }
        }}
      >
        <RadixSelect.Trigger
          ref={triggerRef}
          aria-label={ariaLabel}
          className={`group flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-[8px] border border-line bg-[var(--surface-input)] text-left text-ink outline-none transition-colors duration-150 hover:border-line-strong focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] data-[state=open]:border-line-strong data-[state=open]:bg-[var(--surface-input-focus)] data-[state=open]:ring-2 data-[state=open]:ring-[var(--accent-ring)] disabled:pointer-events-none disabled:opacity-55 ${SELECT_SIZES[size]}`}
        >
          <span className="min-w-0 flex-1 truncate">
            <RadixSelect.Value placeholder={placeholder} />
          </span>
          {selected?.hint && (
            <span className="shrink-0 rounded-[4px] bg-subtle px-1.5 py-0.5 text-[13px] font-medium text-ink-muted tabular-nums">
              {selected.hint}
            </span>
          )}
          <RadixSelect.Icon asChild>
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className="h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150 group-hover:text-ink group-data-[state=open]:rotate-180 group-data-[state=open]:text-ink"
            >
              <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </RadixSelect.Icon>
        </RadixSelect.Trigger>

        <RadixSelect.Portal container={portalContainer ?? undefined}>
          <RadixSelect.Content
            position="popper"
            sideOffset={6}
            collisionPadding={12}
            className="z-[70] min-w-[var(--radix-select-trigger-width)] max-w-[min(92vw,380px)] overflow-hidden rounded-[10px] border border-line bg-elevated text-ink shadow-[var(--shadow-card)] outline-none"
          >
            <RadixSelect.ScrollUpButton className="flex h-7 cursor-pointer items-center justify-center border-b border-line bg-elevated text-ink-muted">
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                <path d="M4 10L8 6L12 10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </RadixSelect.ScrollUpButton>

            <RadixSelect.Viewport className="max-h-[min(280px,var(--radix-select-content-available-height))] p-1">
              {items.map((opt) => (
                <RadixSelect.Item
                  key={opt.value}
                  value={toRadixValue(opt.value)}
                  disabled={opt.disabled}
                  className="relative flex min-h-[38px] w-full cursor-pointer items-center justify-between gap-2.5 rounded-[6px] px-3 py-1.5 text-[14px] text-ink outline-none select-none transition-colors data-[disabled]:pointer-events-none data-[disabled]:opacity-45 data-[highlighted]:bg-subtle data-[state=checked]:bg-accent-soft data-[state=checked]:font-medium data-[state=checked]:text-accent"
                >
                  <RadixSelect.ItemText>{opt.label}</RadixSelect.ItemText>
                  <span className="flex shrink-0 items-center gap-2">
                    {opt.hint && (
                      <span className="text-[13px] text-ink-soft tabular-nums">{opt.hint}</span>
                    )}
                    <RadixSelect.ItemIndicator>
                      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-4 w-4 text-accent">
                        <path d="M3.5 8.5L6.5 11.5L12.5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </RadixSelect.ItemIndicator>
                  </span>
                </RadixSelect.Item>
              ))}
            </RadixSelect.Viewport>

            <RadixSelect.ScrollDownButton className="flex h-7 cursor-pointer items-center justify-center border-t border-line bg-elevated text-ink-muted">
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </RadixSelect.ScrollDownButton>
          </RadixSelect.Content>
        </RadixSelect.Portal>
      </RadixSelect.Root>
    </div>
  );
}

export function RangeSlider({
  id,
  min,
  max,
  step = 1,
  value,
  onChange,
  ariaLabel,
  className = "",
}: {
  id?: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <RadixSlider.Root
      id={id}
      min={min}
      max={max}
      step={step}
      value={[value]}
      aria-label={ariaLabel}
      onValueChange={(vals) => {
        if (vals[0] !== undefined) onChange(vals[0]);
      }}
      className={`relative flex h-7 w-full touch-none items-center select-none ${className}`}
    >
      <RadixSlider.Track className="relative h-1.5 grow overflow-hidden rounded-full border border-line bg-subtle">
        <RadixSlider.Range className="absolute h-full rounded-full bg-accent" />
      </RadixSlider.Track>
      <RadixSlider.Thumb
        aria-label={ariaLabel}
        className="block h-[18px] w-[18px] cursor-pointer rounded-full border-[1.5px] border-accent bg-elevated shadow-sm outline-none transition-transform duration-150 hover:scale-110 focus-visible:scale-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--accent-ring)] active:scale-105"
      />
    </RadixSlider.Root>
  );
}

export function Checkbox({
  checked,
  onChange,
  children,
  ariaLabel,
  className = "",
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children?: ReactNode;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <label className={`inline-flex cursor-pointer items-center gap-2 select-none ${className}`}>
      <RadixCheckbox.Root
        checked={checked}
        aria-label={ariaLabel}
        onCheckedChange={(state) => onChange(state === true)}
        className="flex h-[18px] w-[18px] shrink-0 cursor-pointer items-center justify-center rounded-[5px] border border-line bg-[var(--surface-input)] text-accent-ink outline-none transition-colors duration-150 hover:border-line-strong focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] data-[state=checked]:border-accent data-[state=checked]:bg-accent"
      >
        <RadixCheckbox.Indicator>
          <svg viewBox="0 0 14 14" fill="none" className="h-3 w-3">
            <path d="M2.5 7.3L5.6 10.4L11.5 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </RadixCheckbox.Indicator>
      </RadixCheckbox.Root>
      {children}
    </label>
  );
}

export function Toggle({
  title,
  note,
  checked,
  onChange,
  className = "",
}: {
  title: string;
  note: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  className?: string;
}) {
  return (
    <label
      className={`flex cursor-pointer items-center justify-between gap-4 rounded-[10px] border px-3.5 py-3 transition-colors duration-150 select-none ${
        checked
          ? "border-line-strong bg-accent-soft"
          : "border-line bg-subtle/45 hover:border-line-strong hover:bg-subtle/70"
      } ${className}`}
    >
      <div className="min-w-0">
        <p className="text-[14.5px] font-medium leading-snug text-ink">{title}</p>
        <p className="mt-0.5 text-[13px] leading-snug text-ink-muted">{note}</p>
      </div>
      <RadixSwitch.Root
        checked={checked}
        onCheckedChange={onChange}
        className="relative inline-flex h-[24px] w-[42px] shrink-0 cursor-pointer items-center rounded-full border border-line bg-subtle px-[2px] outline-none transition-colors duration-150 hover:border-line-strong focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] data-[state=checked]:border-accent data-[state=checked]:bg-accent"
      >
        <RadixSwitch.Thumb className="block h-[18px] w-[18px] rounded-full bg-ink-muted shadow-xs transition-transform duration-150 data-[state=checked]:translate-x-[18px] data-[state=checked]:bg-accent-ink" />
      </RadixSwitch.Root>
    </label>
  );
}

export function SectionHeader({ step, id, title, note }: { step: string; id: string; title: string; note?: string }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-3 border-b border-line pb-3">
      <div>
        <span className="text-[13px] font-semibold tracking-wider text-accent uppercase">Bước {step}</span>
        <h2 id={id} className="font-[family-name:var(--font-serif)] text-[26px] font-medium leading-tight text-ink">
          {title}
        </h2>
        {note && <p className="mt-1 text-[13.5px] text-ink-muted">{note}</p>}
      </div>
    </div>
  );
}
