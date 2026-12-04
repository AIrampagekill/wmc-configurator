export function Craft() {
  return (
    <section className="container-x py-14 md:py-20">
      <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
        <div className="order-1 aspect-[3/2] overflow-hidden bg-[#111]">
          <img
            src="/assets/workshop/wmc-workshop-assembly.webp"
            alt="Мастер вручную собирает часы WMC на рабочем столе с часовыми инструментами"
            width={1800}
            height={1200}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="order-2">
          <p className="eyebrow">01 — Мастерская</p>
          <h2 className="mt-3 text-[34px] leading-[1.08] md:text-[46px]">
            Премиальное исполнение в <span className="font-semibold italic">каждой детали</span>
          </h2>
          <p className="font-ui mt-5 max-w-[520px] text-[14px] leading-[1.75] text-[#3d3d39]">
            Мы не делаем дешёвые реплики и массовый ширпотреб. Каждые WMC собраны из компонентов
            премиального класса и <strong className="font-semibold text-ink">точной инженерии</strong> — с
            весом, посадкой и ощущением настоящих часов.
          </p>
          <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-line pt-6">
            {[
              ["44", "варианта деталей"],
              ["5–7", "дней на сборку"],
              ["100%", "ручная сборка"],
            ].map(([value, label]) => (
              <div key={label}>
                <dt className="text-[26px] leading-none">{value}</dt>
                <dd className="font-ui mt-2 text-[11px] tracking-[0.04em] text-[#8a8a83] uppercase">{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="mt-16 grid items-center gap-10 md:mt-24 md:grid-cols-2 md:gap-16">
        <div className="order-2 md:order-1">
          <p className="eyebrow">02 — Технология</p>
          <h2 className="mt-3 text-[34px] leading-[1.08] md:text-[46px]">
            Запатентованная технология <span className="font-semibold italic">циферблата</span>
          </h2>
          <p className="font-ui mt-5 max-w-[520px] text-[14px] leading-[1.75] text-[#3d3d39]">
            Переработанные компоненты WMC соединяют высокоточные механизмы и авторские финиши —
            чтобы каждая секунда на запястье ощущалась иначе.
          </p>
          <ul className="font-ui mt-6 space-y-2 text-[13px] text-[#3d3d39]">
            {[
              "Хронограф Seiko VK63 с плавной секундной стрелкой",
              "Сапфировое стекло с антибликовым покрытием",
              "Корпус из стали 316L, 3 ATM",
            ].map((line) => (
              <li key={line} className="flex gap-3">
                <span className="mt-[7px] h-1 w-1 shrink-0 bg-forest" />
                {line}
              </li>
            ))}
          </ul>
        </div>
        <div className="order-1 aspect-[3/2] overflow-hidden bg-[#111] md:order-2">
          <img
            src="/assets/workshop/wmc-watch-detail.webp"
            alt="Крупный план циферблата WMC рядом с часовыми инструментами"
            width={1800}
            height={1200}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    </section>
  );
}
