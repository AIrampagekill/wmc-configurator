import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Marquee } from "@/components/site/Marquee";
import { Configurator } from "@/components/config/Configurator";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { Craft } from "@/components/sections/Craft";
import { Details } from "@/components/sections/Details";
import { TrustBand } from "@/components/sections/TrustBand";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { RiskFree } from "@/components/sections/RiskFree";
import { Faq } from "@/components/sections/Faq";
import { BestSellers, FullCatalog, Related } from "@/components/sections/Products";
import { encodeConfig, readConfigFromUrl, type Config } from "@/lib/config";
import { MODTIME_CONFIGURATOR_INDEX } from "@/lib/moddy-configurators";
import { useCart } from "@/lib/cart";
import { IN_STOCK_PRODUCTS } from "@/lib/products";

export default function Home() {
  const [config, setConfig] = useState<Config>(() => readConfigFromUrl());
  const [modelId, setModelId] = useState(() => {
    const requested = new URLSearchParams(window.location.search).get("model") ?? "";
    const isSupplierModel = IN_STOCK_PRODUCTS.some((product) => product.id === requested);
    const isModTimeConfigurator = MODTIME_CONFIGURATOR_INDEX.some((model) => model.id === requested);
    return isSupplierModel || isModTimeConfigurator ? requested : MODTIME_CONFIGURATOR_INDEX[0]?.id ?? "";
  });
  const { add, addComponent, count, open } = useCart();

  useEffect(() => {
    const url = new URL(window.location.href);
    if (modelId) {
      url.searchParams.set("model", modelId);
      url.searchParams.delete("cfg");
    } else {
      url.searchParams.delete("model");
      url.searchParams.delete("v");
      url.searchParams.set("cfg", encodeConfig(config));
    }
    window.history.replaceState(null, "", url.toString());
  }, [config, modelId]);

  const scrollToConfigurator = () => {
    const configurator = document.getElementById("configurator");
    if (!configurator) return;
    const headerHeight = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    window.scrollTo({ top: window.scrollY + configurator.getBoundingClientRect().top - headerHeight, behavior });
  };

  return (
    <div id="top" className="min-h-screen bg-white">
      <Header cartCount={count} onOpenCart={open} />

      <main>
        <Configurator config={config} setConfig={setConfig} onAdd={(qty) => add(config, qty)} onAddComponent={addComponent} modelId={modelId} onModelChange={setModelId} />
        <Marquee />
        <Craft />
        <Details />
        <TrustBand />
        <HowItWorks />
        <RiskFree onConfigure={scrollToConfigurator} />
        <Faq />
        <BestSellers />
        <Related />
        <FullCatalog />
      </main>

      <Footer />
      <CartDrawer />

      <a
        href="https://wa.me/77082506510?text=Здравствуйте!%20Помогите%20с%20выбором%20часов"
        className="fixed bottom-5 left-5 z-30 hidden items-center gap-2 rounded-full border border-ink/15 bg-white px-4 py-2.5 text-[12px] shadow-[0_4px_18px_rgba(0,0,0,0.08)] transition-shadow hover:shadow-[0_6px_24px_rgba(0,0,0,0.14)] lg:flex"
      >
        <MessageCircle className="h-4 w-4 text-forest" strokeWidth={1.5} />
        Нужна помощь?
      </a>
    </div>
  );
}
