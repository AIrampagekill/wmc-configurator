import { ArrowRight, Instagram, MessageCircle, Music2 } from "lucide-react";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer id="footer" className="bg-[#111110] text-white">
      <div className="container-x py-14 md:py-20">
        <div className="grid gap-12 md:grid-cols-[1.1fr_0.7fr_0.7fr_1.1fr] md:gap-10">
          <div id="tracking">
            <p className="font-ui text-[11px] tracking-[0.14em] text-white/50 uppercase">Контакты</p>
            <a href="tel:+77082506510" className="mt-4 block text-[18px] hover:text-[#cfe3c8]">
              +7 708 250 65 10
            </a>
            <p className="font-ui mt-4 text-[12px] leading-[1.7] text-white/55">
              Алматы
            </p>
            <a
              href="https://wa.me/77082506510?text=Здравствуйте!%20Хочу%20отследить%20заказ"
              className="mt-5 inline-flex items-center gap-2 border-b border-white/30 pb-1 text-[12px] hover:border-white"
            >
              Отследить заказ <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.4} />
            </a>
          </div>

          <div>
            <p className="font-ui text-[11px] tracking-[0.14em] text-white/50 uppercase">Каталог</p>
            <ul className="font-ui mt-4 space-y-2.5 text-[13px] text-white/80">
              {["Хиты продаж", "Конфигуратор", "Подарочные карты", "Новинки"].map((item) => (
                <li key={item}>
                  <a href="#bestsellers" className="hover:text-white">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-ui text-[11px] tracking-[0.14em] text-white/50 uppercase">Помощь</p>
            <ul className="font-ui mt-4 space-y-2.5 text-[13px] text-white/80">
              {[
                "Доставка по Казахстану",
                "Возврат 30 дней",
                "Гарантия 2 года",
                "Уход за часами",
                "Вопросы и ответы",
              ].map((item) => (
                <li key={item}>
                  <a href="#faq" className="hover:text-white">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-ui text-[11px] tracking-[0.14em] text-white/50 uppercase">Связаться с нами</p>
            <p className="font-ui mt-4 text-[13px] leading-[1.7] text-white/70">
              Напишите нам в WhatsApp по вопросам о моделях и заказе.
            </p>

            <div className="mt-6 flex items-center gap-3 text-white/70">
              <a href="https://instagram.com" aria-label="Instagram" className="hover:text-white">
                <Instagram className="h-4 w-4" strokeWidth={1.5} />
              </a>
              <a href="https://tiktok.com" aria-label="TikTok" className="hover:text-white">
                <Music2 className="h-4 w-4" strokeWidth={1.5} />
              </a>
              <a href="https://wa.me/77082506510" aria-label="WhatsApp" className="hover:text-white">
                <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-6 border-t border-white/15 pt-8 md:flex-row md:items-center md:justify-between">
          <Logo tone="paper" size="sm" />
          <p className="font-ui max-w-[560px] text-[12px] leading-[1.7] text-white/55">
            WMC — мастерская кастомных часов в Алматы. Собираем на оригинальных механизмах Seiko,
            доставляем по всему Казахстану. Оплата: Kaspi Pay, Visa, Mastercard, наличные курьеру.
          </p>
          <div className="flex items-center gap-2 text-[11px] text-white/60">
            <span className="border border-white/25 px-2 py-1">Kaspi Pay</span>
            <span className="border border-white/25 px-2 py-1">Visa</span>
            <span className="border border-white/25 px-2 py-1">Mastercard</span>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 text-[11px] text-white/45 md:flex-row md:items-center md:justify-between">
          <span>© 2026 WMC KZ. Все права защищены.</span>
          <div className="flex flex-wrap gap-4">
            <a href="#" className="hover:text-white">
              Политика конфиденциальности
            </a>
            <a href="#" className="hover:text-white">
              Публичная оферта
            </a>
            <a href="#" className="hover:text-white">
              Условия возврата
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
