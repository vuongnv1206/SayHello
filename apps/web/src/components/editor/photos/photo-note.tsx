export function PhotoNote({ index, value, onCommit }: {
  index: number;
  value?: string;
  onCommit: (note: string) => void;
}) {
  return (
    <label className="block pt-2 text-[13px] text-ink-muted">
      Ghi chú khi giữ ảnh
      <textarea
        aria-label={`Ghi chú khi giữ ảnh ${index + 1}`}
        className="mt-1 block w-full resize-y rounded-[6px] border border-line bg-subtle px-2 py-2 text-base text-ink focus:border-accent"
        rows={2}
        maxLength={160}
        defaultValue={value}
        onBlur={event => {
          const note = event.currentTarget.value.trim();
          if (note !== (value || "")) onCommit(note);
        }}
      />
    </label>
  );
}
