import type { Group } from "@/lib/config";

interface OptionGroupProps {
  group: Group;
  value: string;
  onChange: (value: string) => void;
  columns?: 4 | 5 | 6;
  columnsSm?: 5 | 6;
  compact?: boolean;
  hideHeader?: boolean;
}

export function OptionGroup({
  group,
  value,
  onChange,
  columns = 6,
  columnsSm,
  compact = false,
  hideHeader = false,
}: OptionGroupProps) {
  const selected = group.options.find((o) => o.id === value) ?? group.options[0];
  const base = columns === 4 ? "grid-cols-4" : columns === 5 ? "grid-cols-5" : "grid-cols-6";
  const sm = columnsSm === 5 ? "sm:grid-cols-5" : columnsSm === 6 ? "sm:grid-cols-6" : "";
  const grid = `${base} ${sm}`;
  return (
    <section className="mb-6">
      {!hideHeader && (
        <>
          <div className="flex items-baseline justify-between gap-3 text-[15px] leading-none">
            <span className="text-ink">{group.label}</span>
            <span className="truncate text-right text-[13px] text-[#4d4d48]">{selected.label}</span>
          </div>
          <div className="mt-2 mb-3 h-px bg-ink/20" />
        </>
      )}
      <div className={`grid ${grid} ${compact ? "gap-x-3 gap-y-4" : "gap-x-3 gap-y-5"}`}>
        {group.options.map((option) => {
          const active = option.id === value;
          return (
            <button
              key={option.id}
              type="button"
              aria-label={option.label}
              aria-pressed={active}
              title={option.label}
              onClick={() => onChange(option.id)}
              className={`group relative aspect-square overflow-hidden bg-transparent outline outline-1 transition-[outline-color,background-color] duration-150 ${
                active
                  ? "outline-ink"
                  : "outline-transparent hover:bg-[#f4f3ef] hover:outline-ink/25"
              }`}
            >
              <img
                src={option.thumb}
                alt={option.label}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="absolute inset-0 h-full w-full select-none object-contain p-[3px]"
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}
