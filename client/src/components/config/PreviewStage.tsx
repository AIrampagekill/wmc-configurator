import { useState } from "react";
import { Check, Link2, Maximize2, MessageCircle, Minus, Plus } from "lucide-react";
import { DISCOUNT, OLD_PRICE, PRICE, formatPrice, type Config } from "@/lib/config";
import type { ModdyConfiguratorModel } from "@/lib/moddy-configurators";
import { ModdyLayers } from "./ModdyLayers";
import { WatchLayers } from "./WatchLayers";

interface PreviewStageProps {
  config: Config;
  onZoom: () => void;
  onShare: () => void;
  shared: boolean;
  onAdd: (qty: number) => void;
  productName?: string;
  productImage?: string;
  productNote?: string;
  productPrice?: number;
  priceLabel?: string;
  componentModel?: ModdyConfiguratorModel;
  componentValues?: Record<string, string>;
  componentInquiryHref?: string;
  onAddComponent?: () => void;
  canAdd?: boolean;
}

export function PreviewStage({
  config,
  onZoom,
  onShare,
  shared,
  onAdd,
  productName,
  productImage,
  productNote,
  productPrice,
  priceLabel,
  componentModel,
  componentValues,
  componentInquiryHref,
  onAddComponent,
  canAdd = true,
}: PreviewStageProps) {
  const [qty, setQty] = useState(1);
  const displayPrice = priceLabel ?? formatPrice(productPrice ?? PRICE);
  const showDefaultPromo = !productName && productPrice === undefined;

  return (
    <div className="relative flex h-full min-h-0 flex-col">
      <div className="flex items-start justify-between pt-1">
        <div>
          <div className="flex items-baseline gap-3">
            <span className="text-[24px] tracking-tight md:text-[28px]">{displayPrice}</span>
            {showDefaultPromo && <span className="text-[13px] text-[#8a8a83] line-through">{formatPrice(OLD_PRICE)}</span>}
            {showDefaultPromo && <span className="bg-forest px-1.5 py-0.5 text-[10px] tracking-[0.08em] text-white">−{DISCOUNT}%</span>}
          </div>
          <p className="font-ui mt-1 text-[11px] text-[#8a8a83]">{productNote ?? "Оплата Kaspi Pay, картой или при получении"}</p>
        </div>

        <div className="flex items-center gap-1">
          <button type="button" aria-label="Увеличить модель" onClick={onZoom} className="p-2 transition-opacity hover:opacity-55">
            <Maximize2 className="h-[17px] w-[17px]" strokeWidth={1.4} />
          </button>
          <button type="button" aria-label="Поделиться конфигурацией" onClick={onShare} className="p-2 transition-opacity hover:opacity-55">
            {shared ? <Check className="h-[17px] w-[17px] text-forest" strokeWidth={1.6} /> : <Link2 className="h-[17px] w-[17px]" strokeWidth={1.4} />}
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto py-3">
        {productImage ? (
          <figure className="flex h-full max-h-[600px] w-full max-w-[560px] flex-col items-center justify-center">
            <img src={productImage} alt={productName ?? "Часы из каталога WMC"} loading="eager" decoding="async" className="min-h-0 w-full flex-1 object-contain" />
            <figcaption className="font-ui shrink-0 pt-2 text-center text-[10px] leading-4 text-[#8a8a83]">Фото — общий вид модели</figcaption>
          </figure>
        ) : componentModel && componentValues ? (
          <ModdyLayers model={componentModel} values={componentValues} className="h-full max-h-[560px] w-full max-w-[560px]" />
        ) : productName ? (
          <div className="max-w-[360px] text-center text-[16px] text-[#5c5c57]">
            {productName}
            <p className="font-ui mt-3 text-[12px]">Фотография этой модели пока не добавлена.</p>
          </div>
        ) : (
          <WatchLayers config={config} className="h-full max-h-[560px] w-full max-w-[560px]" />
        )}
      </div>

      <div className="mx-auto w-full max-w-[420px] pb-4">
        {componentModel && onAddComponent ? (
          <div className="grid gap-2">
            <button type="button" onClick={onAddComponent} className="btn-ink min-h-[52px] w-full">Добавить сборку в корзину</button>
            {componentInquiryHref && <a href={componentInquiryHref} target="_blank" rel="noopener noreferrer" className="flex min-h-11 w-full items-center justify-center gap-2 border border-ink/20 text-[12px]"><MessageCircle className="h-4 w-4" />Отправить сборку в WhatsApp</a>}
          </div>
        ) : componentInquiryHref ? (
          <a href={componentInquiryHref} target="_blank" rel="noopener noreferrer" className="btn-ink flex min-h-[52px] w-full items-center justify-center gap-2"><MessageCircle className="h-4 w-4" />Отправить сборку в WhatsApp</a>
        ) : (
          <div className="flex gap-3">
            <div className="flex h-[52px] shrink-0 items-center border border-ink/20">
              <button type="button" aria-label="Меньше" disabled={!canAdd} onClick={() => setQty((q) => Math.max(1, q - 1))} className="flex h-full w-10 items-center justify-center transition-colors hover:bg-[#f6f6f4] disabled:cursor-not-allowed disabled:opacity-40"><Minus className="h-3.5 w-3.5" strokeWidth={1.5} /></button>
              <span className="w-7 text-center text-[14px]">{qty}</span>
              <button type="button" aria-label="Больше" disabled={!canAdd} onClick={() => setQty((q) => Math.min(9, q + 1))} className="flex h-full w-10 items-center justify-center transition-colors hover:bg-[#f6f6f4] disabled:cursor-not-allowed disabled:opacity-40"><Plus className="h-3.5 w-3.5" strokeWidth={1.5} /></button>
            </div>
            <button type="button" onClick={() => onAdd(qty)} disabled={!canAdd} className="btn-ink flex-1 disabled:cursor-not-allowed disabled:opacity-50">
              {canAdd ? "Добавить в корзину" : "Наличие уточняется"}
            </button>
          </div>
        )}
        <p className="font-ui mt-2 text-center text-[10px] tracking-[0.04em] text-[#8a8a83]">{componentModel ? "Сроки и условия заказа уточняются отдельно." : "Сборка 5–7 дней · Доставка по РК 1–3 дня · Возврат 30 дней"}</p>
      </div>
    </div>
  );
}
