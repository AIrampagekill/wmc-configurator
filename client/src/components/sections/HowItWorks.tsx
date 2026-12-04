const STEPS = [
  {
    n: "01",
    title: "Соберите конфигурацию",
    text: "Выберите корпус, безель, циферблат, браслет и стрелки. Цена не зависит от сочетания — 199 990 ₸ за любую сборку.",
  },
  {
    n: "02",
    title: "Мы собираем вручную",
    text: "Мастер собирает часы, регулирует ход и проверяет водозащиту. 5–7 дней — и фото готовой сборки у вас в WhatsApp.",
  },
  {
    n: "03",
    title: "Доставляем по Казахстану",
    text: "Курьер по Алматы и Астане за 1–2 дня, по регионам — 2–4 дня. Оплата Kaspi Pay, картой или при получении.",
  },
];

export function HowItWorks() {
  return (
    <section className="border-t border-line bg-[#f6f6f4] py-14 md:py-20">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Процесс</p>
            <h2 className="mt-3 text-[34px] leading-[1.1] md:text-[46px]">
              От выбора до запястья — <span className="font-semibold italic">три шага</span>
            </h2>
          </div>
          <p className="font-ui max-w-[360px] text-[13px] leading-[1.7] text-[#6b6b66]">
            Никаких предоплат «в никуда»: сначала согласуем сборку, затем оплата. Отменить заказ можно
            до момента сборки.
          </p>
        </div>

        <div className="mt-10 grid gap-8 md:mt-14 md:grid-cols-3 md:gap-10">
          {STEPS.map((step) => (
            <div key={step.n} className="border-t border-ink/25 pt-5">
              <span className="font-ui text-[12px] tracking-[0.2em] text-[#8a8a83]">{step.n}</span>
              <h3 className="mt-4 text-[22px] leading-tight">{step.title}</h3>
              <p className="font-ui mt-3 text-[13px] leading-[1.7] text-[#4d4d48]">{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
