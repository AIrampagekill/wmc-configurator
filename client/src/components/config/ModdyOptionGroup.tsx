import { questionLabel, type ModdyQuestion } from "@/lib/moddy-configurators";

interface ModdyOptionGroupProps {
  question: ModdyQuestion;
  value: string;
  availableOptionIds?: string[];
  alternativeLabel?: string;
  isActiveAlternative?: boolean;
  onChange: (value: string) => void;
}

export function ModdyOptionGroup({ question, value, availableOptionIds, alternativeLabel, isActiveAlternative, onChange }: ModdyOptionGroupProps) {
  const selected = question.options.find((option) => option.id === value) ?? question.options[0];
  const availableIds = new Set(availableOptionIds ?? question.options.map((option) => option.id));
  const hasRestrictedOptions = question.options.some((option) => !availableIds.has(option.id));

  return (
    <fieldset className="mb-6">
      <legend className="flex w-full items-baseline justify-between gap-3 text-[14px] leading-tight">
        <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-ink">
          <span>{questionLabel(question.name)}</span>
          {alternativeLabel && <span className="font-ui text-[10px] text-[#8a8a83]">{alternativeLabel}</span>}
          {isActiveAlternative && <span className="font-ui border border-forest/40 px-1 text-[9px] text-forest">В превью</span>}
        </span>
        <span className="font-ui max-w-[58%] truncate text-right text-[11px] text-[#4d4d48]">{selected?.name}</span>
      </legend>
      <div className="mt-2 mb-3 h-px bg-ink/20" />
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {question.options.map((option) => {
          const active = option.id === value;
          const available = availableIds.has(option.id);
          const image = option.thumb ?? option.image;
          return (
            <button
              key={option.id}
              type="button"
              aria-label={`${questionLabel(question.name)}${alternativeLabel ? `, ${alternativeLabel}` : ""}: ${option.name}`}
              aria-pressed={active}
              disabled={!available}
              title={option.name}
              onClick={() => onChange(option.id)}
              className={`group flex min-h-[104px] min-w-0 flex-col items-center justify-start border px-1.5 pt-1.5 pb-2 text-center outline-none transition-[border-color,background-color] focus-visible:ring-2 focus-visible:ring-forest/60 disabled:cursor-not-allowed disabled:opacity-30 ${
                active
                  ? "border-ink bg-[#f3f3f0]"
                  : "border-ink/15 bg-white hover:border-ink/45"
              }`}
            >
              <span className="flex aspect-square w-full max-w-[82px] items-center justify-center overflow-hidden bg-[#f6f6f4]">
                {image ? (
                  <img
                    src={image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="h-full w-full select-none object-contain p-1"
                  />
                ) : (
                  <span className="font-ui px-1 text-[9px] leading-3 text-[#8a8a83]">Текстовый вариант</span>
                )}
              </span>
              <span className="font-ui mt-1.5 line-clamp-2 w-full text-[10px] leading-[1.25] text-ink">{option.name}</span>
            </button>
          );
        })}
      </div>
      {hasRestrictedOptions && (
        <p className="font-ui mt-2 text-[10px] leading-4 text-[#8a8a83]">Недоступные варианты отключены по опубликованным правилам этой модели.</p>
      )}
    </fieldset>
  );
}
