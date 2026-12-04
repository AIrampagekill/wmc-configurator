import { Check } from "lucide-react";

const POINTS = [
  "Собрано профессиональными часовщиками",
  "Оригинальные механизмы Seiko, без дешёвых копий",
  "Авторские циферблаты и стойкие покрытия",
  "Проверка хода и водозащиты перед отправкой",
];

export function RiskFree({ onConfigure }: { onConfigure: () => void }) {
  return (
    <section className="border-t border-line py-14 md:py-20">
      <div className="container-x grid items-center gap-10 md:grid-cols-2 md:gap-16">
        <div className="flex min-h-[260px] flex-col justify-between bg-[#f7f6f2] p-8 md:min-h-[360px] md:p-12">
          <span className="eyebrow">WMC / Условия выбора</span>
          <p className="font-display max-w-[330px] text-[32px] leading-[1.05] text-forest md:text-[44px]">
            Свой вариант — без чужого изображения.
          </p>
        </div>
        <div>
          <p className="eyebrow">30 дней</p>
          <h2 className="mt-3 text-[34px] leading-[1.08] md:text-[46px]">
            Попробуйте <span className="font-semibold italic">без риска</span>
          </h2>
          <p className="font-ui mt-5 max-w-[520px] text-[14px] leading-[1.75] text-[#3d3d39]">
            Не подошли — верните. Мы вернём деньги без вопросов, если часы не ношены и сохранена упаковка.
            Каждая пара проходит контроль перед отправкой.
          </p>
          <ul className="font-ui mt-6 space-y-2.5 text-[13px] text-[#3d3d39]">
            {POINTS.map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" strokeWidth={2} />
                {point}
              </li>
            ))}
          </ul>
          <button type="button" onClick={onConfigure} className="btn-ghost mt-8">
            Собрать свои часы
          </button>
        </div>
      </div>
    </section>
  );
}
