import { useState } from "react";
import { IN_STOCK_PRODUCTS, PRODUCTS, RELATED, type Product } from "@/lib/products";
import { formatPrice } from "@/lib/config";

function productWhatsAppUrl(product: Product) {
  const message = [
    "Здравствуйте! Хочу узнать о модели из каталога WMC.",
    `Модель: ${product.name}`,
    "Подтвердите, пожалуйста, актуальную цену, наличие в Казахстане и сроки доставки.",
  ].join("\n");
  return `https://wa.me/77082506510?text=${encodeURIComponent(message)}`;
}

function ProductCard({ product }: { product: Product }) {
  return (
    <a
      href={productWhatsAppUrl(product)}
      target="_blank"
      rel="noopener noreferrer"
      className="product-text-card flex w-full flex-col border border-ink/15 bg-white p-4 text-left transition-colors hover:border-ink/40"
    >
      {product.image && (
        <span className="mb-4 block aspect-square w-full overflow-hidden bg-white">
          <img
            src={product.image}
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
            className="h-full w-full object-contain"
          />
        </span>
      )}
      <span className="eyebrow">{product.family}</span>
      <strong className="mt-2 text-[15px] font-medium leading-snug">{product.name}</strong>
      <span className="product-text-card__price mt-3 text-[14px]">{formatPrice(product.price)}</span>
      <span className="product-text-card__availability font-ui mt-2 text-[11px] leading-4 text-[#6b6b66]">
        {product.availability === "in_stock" ? "По данным поставщика — в наличии" : product.availability === "out_of_stock" ? "По данным поставщика — нет в наличии" : "Карточка поставщика недоступна"}
      </span>
      <span className="btn-ghost mt-4 flex min-h-11 items-center justify-center text-[12px]">Уточнить в WhatsApp</span>
    </a>
  );
}

export function BestSellers() {
  return (
    <section id="bestsellers" className="container-x py-14">
      <h2 className="text-3xl">Модели</h2>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {IN_STOCK_PRODUCTS.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
    </section>
  );
}

export function Related() {
  return (
    <section className="container-x py-10">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {RELATED.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
    </section>
  );
}

export function FullCatalog() {
  const [visible, setVisible] = useState(24);
  const [search, setSearch] = useState("");
  const watches = PRODUCTS.filter((product) => product.kind === "watch");
  const normalizedSearch = search.trim().toLocaleLowerCase("ru-RU");
  const filtered = watches.filter((product) =>
    `${product.name} ${product.family}`.toLocaleLowerCase("ru-RU").includes(normalizedSearch),
  );
  return (
    <section id="catalog-full" className="container-x py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Каталог моделей отдельно от конфигуратора</p>
          <h2 className="mt-2 text-3xl">Каталог часов</h2>
        </div>
        <label className="font-ui block w-full text-[11px] text-[#6b6b66] sm:max-w-[320px]">
          Поиск в каталоге
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Название или коллекция" className="mt-2 h-11 w-full border border-ink/20 bg-white px-3 text-[16px] text-ink outline-none focus:border-ink" />
        </label>
      </div>
      <p className="font-ui mt-3 text-[11px] leading-4 text-[#777771]">Нажмите «Уточнить в WhatsApp», чтобы спросить об отдельной модели. Статус поставщика не гарантирует остаток в Казахстане.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.slice(0, visible).map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
      {filtered.length === 0 && <p className="mt-8 text-[14px] text-[#6b6b66]">По этому запросу модели не найдены.</p>}
      {visible < filtered.length && <button type="button" className="button button--outline mt-8" onClick={() => setVisible((current) => Math.min(current + 24, filtered.length))}>Показать ещё</button>}
    </section>
  );
}
