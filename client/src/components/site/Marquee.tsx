const ITEMS = [
  { icon: "/assets/img/trust/warranty.webp", label: "Гарантия 2 года" },
  { icon: "/assets/img/trust/iso.webp", label: "Сертификация ISO" },
  { icon: "/assets/img/trust/shipping.webp", label: "Доставка по Казахстану" },
  { icon: "/assets/img/trust/returns.webp", label: "Возврат 30 дней" },
];

function Row() {
  return (
    <div className="flex shrink-0 items-center">
      {ITEMS.map((item) => (
        <div key={item.label} className="flex items-center gap-4 px-8">
          <img src={item.icon} alt="" className="h-10 w-10 object-contain" />
          <span className="text-[26px] font-semibold italic whitespace-nowrap md:text-[34px]">{item.label}</span>
        </div>
      ))}
    </div>
  );
}

export function Marquee() {
  return (
    <div className="overflow-hidden border-b border-line bg-white py-5">
      <div className="animate-marquee flex w-max">
        <Row />
        <Row />
      </div>
    </div>
  );
}
