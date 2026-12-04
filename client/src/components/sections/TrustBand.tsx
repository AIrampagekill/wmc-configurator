const STATS = [
  { value: "12 400", label: "пар собрано с 2019 года" },
  { value: "4,9 / 5", label: "средняя оценка клиентов" },
  { value: "20", label: "городов доставки по Казахстану" },
];

export function TrustBand() {
  return (
    <section className="border-t border-line py-10 md:py-12">
      <div className="container-x grid gap-8 sm:grid-cols-3">
        {STATS.map((stat) => (
          <div key={stat.label} className="text-center">
            <div className="text-[30px] leading-none md:text-[38px]">{stat.value}</div>
            <div className="font-ui mt-2 text-[11px] tracking-[0.06em] text-[#8a8a83] uppercase">
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
