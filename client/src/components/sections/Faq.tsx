import { useState } from "react";
import { Plus } from "lucide-react";

const ITEMS = [
  {
    q: "Что такое Seiko Mod?",
    a: "Это часы, собранные на базе оригинального механизма Seiko с авторскими корпусом, циферблатом и браслетом. Мы используем компоненты премиального класса и собираем каждую пару вручную — это не реплика известного бренда, а собственный дизайн в узнаваемой эстетике.",
  },
  {
    q: "Сроки доставки и таможня?",
    a: "Сборка занимает 5–7 рабочих дней, затем курьер доставляет по Алматы и Астане за 1–2 дня, по остальным городам Казахстана — 2–4 дня. Все часы уже находятся в Казахстане, таможенные платежи и пошлины не возникают.",
  },
  {
    q: "Как отрегулировать браслет?",
    a: "В комплекте — инструмент для снятия звеньев и инструкция. Бесплатно подгоним браслет по запястью в шоуруме в Алматы или подскажем размер по видео в WhatsApp.",
  },
  {
    q: "Можно ли убрать логотип Seiko?",
    a: "Да. Укажите это в комментарии к заказу — поставим чистый циферблат без надписи. Срок сборки увеличивается на один день, стоимость не меняется.",
  },
  {
    q: "Как собрать свои часы?",
    a: "Выберите корпус, безель, циферблат, браслет и стрелки в конфигураторе. Сохраните ссылку на сборку кнопкой «Поделиться» — по ней менеджер увидит вашу конфигурацию и подтвердит детали.",
  },
  {
    q: "Какая гарантия и возврат?",
    a: "Гарантия 2 года на механизм и 30 дней на возврат без вопросов, если часы не ношены и сохранена упаковка. Гарантийный сервис — в Алматы, отправка по РК за наш счёт.",
  },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="border-t border-line bg-[#fafafa] py-14 md:py-20">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <h2 className="text-[34px] leading-[1.1] md:text-[46px]">Вопросы</h2>
          <p className="font-ui text-[12px] text-[#8a8a83]">
            Не нашли ответ? Напишите в{" "}
            <a href="https://wa.me/77082506510" className="text-ink underline underline-offset-4">
              WhatsApp
            </a>{" "}
            — отвечаем в течение 15 минут.
          </p>
        </div>

        <div className="mt-8 border-t border-ink/15">
          {ITEMS.map((item, i) => {
            const active = open === i;
            return (
              <div key={item.q} className="border-b border-ink/15">
                <button
                  type="button"
                  aria-expanded={active}
                  onClick={() => setOpen(active ? null : i)}
                  className="flex w-full items-center justify-between gap-6 py-5 text-left"
                >
                  <span className="text-[16px] md:text-[18px]">{item.q}</span>
                  <Plus
                    className={`h-4 w-4 shrink-0 transition-transform duration-300 ${active ? "rotate-45" : ""}`}
                    strokeWidth={1.4}
                  />
                </button>
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    active ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="font-ui max-w-[820px] pb-6 text-[13px] leading-[1.75] text-[#4d4d48]">
                      {item.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
