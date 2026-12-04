import { useEffect, useMemo, useState } from "react";
import { Check, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { MiniWatch } from "./MiniWatch";
import { useCart } from "@/lib/cart";
import {
  FREE_SHIPPING_FROM,
  describeConfig,
  formatPrice,
  labelOf,
} from "@/lib/config";

const CITIES = [
  "Алматы",
  "Астана",
  "Шымкент",
  "Караганда",
  "Актобе",
  "Тараз",
  "Павлодар",
  "Усть-Каменогорск",
  "Семей",
  "Атырау",
  "Костанай",
  "Кызылорда",
  "Уральск",
  "Петропавловск",
  "Актау",
  "Темиртау",
  "Туркестан",
  "Кокшетау",
  "Талдыкорган",
  "Экибастуз",
];

const DELIVERY = [
  { id: "almaty", label: "Курьер по Алматы", note: "1–2 дня, 1 490 ₸", price: 1490 },
  { id: "astana", label: "Курьер по Астане", note: "1–2 дня, 1 490 ₸", price: 1490 },
  { id: "kz", label: "Доставка по Казахстану", note: "2–4 дня, 2 490 ₸", price: 2490 },
  { id: "pickup", label: "Самовывоз, Алматы", note: "Бесплатно, Алматы", price: 0 },
];

const PAYMENT = [
  { id: "kaspi", label: "Kaspi Pay", note: "QR-счёт после подтверждения" },
  { id: "card", label: "Банковской картой", note: "Visa / Mastercard, 3-D Secure" },
  { id: "cash", label: "При получении", note: "Наличными или картой курьеру" },
];

const WHATSAPP = "77082506510";

function formatPhone(raw: string) {
  const digits = raw.replace(/\D/g, "").replace(/^8/, "7").slice(0, 11);
  const rest = digits.startsWith("7") ? digits.slice(1) : digits;
  const a = rest.slice(0, 3);
  const b = rest.slice(3, 6);
  const c = rest.slice(6, 8);
  const d = rest.slice(8, 10);
  let out = "+7";
  if (a) out += ` (${a}`;
  if (a.length === 3) out += ")";
  if (b) out += ` ${b}`;
  if (c) out += `-${c}`;
  if (d) out += `-${d}`;
  return out;
}

function orderNumber() {
  const n = Math.floor(1000 + Math.random() * 9000);
  return `SKZ-${n}`;
}

type View = "cart" | "checkout" | "done";

export function CartDrawer() {
  const { items, count, subtotal, isOpen, close, setQty, remove, clear } = useCart();
  const [view, setView] = useState<View>("cart");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Алматы");
  const [delivery, setDelivery] = useState("almaty");
  const [payment, setPayment] = useState("kaspi");
  const [comment, setComment] = useState("");
  const [consent, setConsent] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [number, setNumber] = useState("");
  const [sentLink, setSentLink] = useState("");

  const deliveryOption = DELIVERY.find((d) => d.id === delivery)!;
  const hasUnpricedItems = items.some((item) => item.price === null);
  const shipping = hasUnpricedItems ? 0 : subtotal >= FREE_SHIPPING_FROM ? 0 : deliveryOption.price;
  const total = subtotal + shipping;

  const buildLink = (num: string) => {
    const lines = [
      `Заявка ${num} — WMC KZ`,
      `Имя: ${name}`,
      `Телефон: ${phone}`,
      `Город: ${city}`,
      `Доставка: ${deliveryOption.label}`,
      `Оплата: ${PAYMENT.find((p) => p.id === payment)?.label}`,
      "",
      ...items.map((item) => item.kind === "modtime"
        ? `• ${item.qty} × ${item.modelName ?? "Сборка WMC"} — цена уточняется\n  ${(item.options ?? []).join("; ")}`
        : `• ${item.qty} × WMC VK63 — ${formatPrice((item.price ?? 0) * item.qty)}\n  ${describeConfig(item.config)}`),
      "",
      `Итого: ${hasUnpricedItems ? "цена сборки и доставки уточняется" : formatPrice(total)}`,
    ];
    if (comment.trim()) lines.push(`Комментарий: ${comment.trim()}`);
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  const waLink = useMemo(
    () => buildLink(number || "—"),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [number, name, phone, city, deliveryOption.label, payment, items, total, comment],
  );

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      const t = window.setTimeout(() => setView("cart"), 300);
      return () => window.clearTimeout(t);
    }
  }, [isOpen]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = "Укажите имя";
    if (phone.replace(/\D/g, "").length !== 11) next.phone = "Формат: +7 (708) 250-65-10";
    if (!city) next.city = "Выберите город";
    if (!consent) next.consent = "Нужно согласие на обработку данных";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const num = orderNumber();
    const link = buildLink(num);
    setNumber(num);
    setSentLink(link);
    setView("done");
    window.open(link, "_blank", "noopener,noreferrer");
  };

  const closeDrawer = () => {
    close();
    if (view === "done") clear();
  };

  return (
    <>
      <div
        onClick={closeDrawer}
        aria-hidden="true"
        className={`fixed inset-0 z-[70] bg-black/40 transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        aria-label="Корзина"
        role="dialog"
        aria-modal="true"
        inert={!isOpen}
        className={`fixed top-0 right-0 z-[71] flex h-full w-full max-w-[480px] flex-col bg-white shadow-[0_0_60px_rgba(0,0,0,0.18)] transition-transform duration-300 ease-[cubic-bezier(.32,.72,0,1)] ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
          <div className="flex items-center gap-2 text-[15px]">
            <ShoppingBag className="h-4 w-4" strokeWidth={1.5} />
            {view === "cart" && <>Корзина {count > 0 && <span className="text-[#8a8a83]">({count})</span>}</>}
            {view === "checkout" && "Оформление заказа"}
            {view === "done" && "Заказ подготовлен к отправке"}
          </div>
          <button type="button" aria-label="Закрыть корзину" onClick={closeDrawer} className="p-2">
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        {view === "cart" && (
          <>
            <div className="flex-1 overflow-y-auto px-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag className="mb-4 h-8 w-8 text-[#c8c6bd]" strokeWidth={1.2} />
                  <p className="text-[16px]">Корзина пока пуста</p>
                  <p className="mt-1 max-w-[260px] text-[13px] text-[#8a8a83]">
                    Соберите часы из 7 деталей — это займёт меньше минуты.
                  </p>
                  <button type="button" onClick={close} className="btn-ghost mt-6 h-11">
                    К конфигуратору
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.id} className="flex gap-4 border-b border-line py-5 last:border-b-0">
                    <div className="flex w-[86px] shrink-0 items-center justify-center bg-[#f6f6f4] text-[11px] tracking-[0.12em] text-forest">
                      {item.kind === "modtime" ? "WMC" : <MiniWatch config={item.config} />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[15px] leading-tight">{item.kind === "modtime" ? item.modelName : "WMC VK63"}</p>
                          <p className="font-ui mt-1 text-[11px] leading-[1.5] text-[#8a8a83]">
                            {item.kind === "modtime" ? (item.options ?? []).join(" · ") : `${labelOf("case", item.config.case)} · ${labelOf("dial", item.config.dial)} · ${labelOf("bracelet", item.config.bracelet)}`}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label="Удалить"
                          onClick={() => remove(item.id)}
                          className="p-1 text-[#8a8a83] hover:text-ink"
                        >
                          <Trash2 className="h-[15px] w-[15px]" strokeWidth={1.4} />
                        </button>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex h-8 items-center border border-ink/20">
                          <button
                            type="button"
                            aria-label="Меньше"
                            onClick={() => setQty(item.id, item.qty - 1)}
                            className="flex h-full w-8 items-center justify-center"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center text-[13px]">{item.qty}</span>
                          <button
                            type="button"
                            aria-label="Больше"
                            onClick={() => setQty(item.id, item.qty + 1)}
                            className="flex h-full w-8 items-center justify-center"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="text-right text-[12px]">{item.price === null ? "Цена уточняется" : formatPrice(item.price * item.qty)}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="safe-area-bottom shrink-0 border-t border-line px-5 py-5">
                <div className="flex items-center justify-between text-[15px]">
                  <span>Итого</span>
                  <span>{hasUnpricedItems ? "Цена уточняется" : formatPrice(subtotal)}</span>
                </div>
                <p className="font-ui mt-1 text-[11px] text-[#8a8a83]">
                  {hasUnpricedItems ? "Стоимость сборки и доставки подтвердит менеджер в WhatsApp."
                    : subtotal >= FREE_SHIPPING_FROM
                    ? "Доставка по Казахстану — бесплатно"
                    : `До бесплатной доставки — ${formatPrice(FREE_SHIPPING_FROM - subtotal)}`}
                </p>
                <button type="button" onClick={() => setView("checkout")} className="btn-ink mt-4 w-full">
                  Оформить заказ
                </button>
                <p className="font-ui mt-2 text-center text-[10px] text-[#8a8a83]">
                  Оплата Kaspi Pay, картой или при получении
                </p>
              </div>
            )}
          </>
        )}

        {view === "checkout" && (
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <button
                type="button"
                onClick={() => setView("cart")}
                className="font-ui mb-4 text-[11px] text-[#8a8a83] hover:text-ink"
              >
                ← Вернуться в корзину
              </button>

              <div className="grid gap-4">
                <label className="block">
                  <span className="font-ui text-[11px] tracking-[0.08em] text-[#6b6b66] uppercase">Имя</span>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Айгуль"
                    className="mt-1 h-11 w-full border border-ink/20 px-3 text-[15px] outline-none focus:border-ink"
                  />
                  {errors.name && <span className="mt-1 block text-[11px] text-destructive">{errors.name}</span>}
                </label>

                <label className="block">
                  <span className="font-ui text-[11px] tracking-[0.08em] text-[#6b6b66] uppercase">Телефон</span>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(formatPhone(e.target.value))}
                    onFocus={() => !phone && setPhone("+7 (")}
                    inputMode="tel"
                    placeholder="+7 (708) 000-00-00"
                    className="mt-1 h-11 w-full border border-ink/20 px-3 text-[15px] outline-none focus:border-ink"
                  />
                  {errors.phone && <span className="mt-1 block text-[11px] text-destructive">{errors.phone}</span>}
                </label>

                <label className="block">
                  <span className="font-ui text-[11px] tracking-[0.08em] text-[#6b6b66] uppercase">Город</span>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 h-11 w-full border border-ink/20 bg-white px-2 text-[15px] outline-none focus:border-ink"
                  >
                    {CITIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>

                <fieldset>
                  <legend className="font-ui text-[11px] tracking-[0.08em] text-[#6b6b66] uppercase">
                    Доставка
                  </legend>
                  <div className="mt-1 divide-y divide-line border border-ink/20">
                    {DELIVERY.map((d) => (
                      <label
                        key={d.id}
                        className={`flex cursor-pointer items-center gap-3 px-3 py-2.5 ${
                          delivery === d.id ? "bg-[#f6f6f4]" : ""
                        }`}
                      >
                        <input
                          type="radio"
                          name="delivery"
                          checked={delivery === d.id}
                          onChange={() => setDelivery(d.id)}
                          className="h-3.5 w-3.5 accent-forest"
                        />
                        <span className="flex-1 text-[13px]">{d.label}</span>
                        <span className="font-ui text-[11px] text-[#8a8a83]">
                          {subtotal >= FREE_SHIPPING_FROM && d.price > 0 ? "бесплатно" : d.note}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="font-ui text-[11px] tracking-[0.08em] text-[#6b6b66] uppercase">
                    Оплата
                  </legend>
                  <div className="mt-1 divide-y divide-line border border-ink/20">
                    {PAYMENT.map((p) => (
                      <label
                        key={p.id}
                        className={`flex cursor-pointer items-center gap-3 px-3 py-2.5 ${
                          payment === p.id ? "bg-[#f6f6f4]" : ""
                        }`}
                      >
                        <input
                          type="radio"
                          name="payment"
                          checked={payment === p.id}
                          onChange={() => setPayment(p.id)}
                          className="h-3.5 w-3.5 accent-forest"
                        />
                        <span className="flex-1 text-[13px]">{p.label}</span>
                        <span className="font-ui text-[11px] text-[#8a8a83]">{p.note}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <label className="block">
                  <span className="font-ui text-[11px] tracking-[0.08em] text-[#6b6b66] uppercase">
                    Комментарий
                  </span>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={2}
                    placeholder="Например: подогнать браслет на 18 см"
                    className="mt-1 w-full border border-ink/20 px-3 py-2 text-[14px] outline-none focus:border-ink"
                  />
                </label>

                <label className="flex items-start gap-2 text-[12px] text-[#6b6b66]">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 h-3.5 w-3.5 accent-forest"
                  />
                  <span>Согласен на обработку персональных данных и связь по WhatsApp.</span>
                </label>
                {errors.consent && <span className="-mt-2 text-[11px] text-destructive">{errors.consent}</span>}
              </div>
            </div>

            <div className="safe-area-bottom shrink-0 border-t border-line px-5 py-4">
              <div className="flex items-center justify-between text-[13px] text-[#6b6b66]">
                <span>Товары</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[13px] text-[#6b6b66]">
                <span>Доставка</span>
                  <span>{hasUnpricedItems ? "уточняется" : shipping === 0 ? "бесплатно" : formatPrice(shipping)}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-[16px]">
                <span>К оплате</span>
                <span>{hasUnpricedItems ? "уточняется" : formatPrice(total)}</span>
              </div>
              <button type="submit" className="btn-ink mt-3 w-full">
                Подтвердить заявку
              </button>
            </div>
          </form>
        )}

        {view === "done" && (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-forest">
              <Check className="h-6 w-6 text-white" strokeWidth={1.6} />
            </span>
            <h3 className="text-[24px]">Заказ {number} подготовлен</h3>
            <p className="mt-2 max-w-[320px] text-[13px] leading-[1.6] text-[#6b6b66]">
              Подготовленное сообщение откроется в WhatsApp. Проверьте его и нажмите «Отправить», чтобы передать заказ менеджеру. После этого менеджер подтвердит сборку,
              доставку и оплату в течение 15 минут.
            </p>
            <a
              href={sentLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ink mt-6 w-full max-w-[320px]"
            >
              Открыть WhatsApp
            </a>
            <button type="button" onClick={closeDrawer} className="btn-ghost mt-3 h-11 w-full max-w-[320px]">
              Продолжить выбор
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
