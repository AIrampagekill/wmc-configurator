const CARDS = [
  {
    label: "Механизм Seiko",
    text: "Автоподзавод, хронограф, запас хода 41+ час — эталон точности часовой индустрии.",
    image: "/assets/workshop/wmc-details-movement.webp",
    imageAlt: "Мастер устанавливает детали часов на сборочном столе",
  },
  {
    label: "Водозащита 3 ATM",
    text: "Защита от дождя и ежедневных брызг — часы не нужно снимать по любому поводу.",
    image: "/assets/workshop/wmc-details-dial.webp",
    imageAlt: "Мастер аккуратно работает с циферблатом часов",
  },
  {
    label: "Сапфировое стекло",
    text: "Практически не царапается и держит глубину цвета даже после лет носки.",
    image: "/assets/workshop/wmc-details-adjustment.webp",
    imageAlt: "Часовщик использует точный инструмент во время сборки часов",
  },
  {
    label: "Сталь 316L",
    text: "Хирургическая сталь, полировка вручную — вес и холод металла, как у оригинала.",
    image: "/assets/workshop/wmc-details-inspection.webp",
    imageAlt: "Мастер осматривает собранные часы и металлический браслет",
  },
];

export function Details() {
  return (
    <section className="border-t border-line bg-white py-14 md:py-20">
      <div className="container-x">
        <h2 className="text-center text-[34px] leading-[1.1] md:text-[48px]">Роскошь в каждой детали</h2>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 md:mt-14 md:grid-cols-4 md:gap-x-6">
          {CARDS.map((card) => (
            <article key={card.label}>
              <div className="overflow-hidden bg-[#111]">
                <img
                  src={card.image}
                  alt={card.imageAlt}
                  width={1400}
                  height={2100}
                  loading="lazy"
                  decoding="async"
                  className="block aspect-[2/3] w-full object-cover"
                />
              </div>
              <h3 className="font-ui mt-4 text-[11px] tracking-[0.14em] uppercase">{card.label}</h3>
              <p className="font-ui mt-2 text-[12px] leading-[1.6] text-[#6b6b66]">{card.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
