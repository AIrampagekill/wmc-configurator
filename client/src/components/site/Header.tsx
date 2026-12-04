import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { Logo } from "./Logo";

const NAV = [
  { href: "#catalog-full", label: "Каталог" },
  { href: "#configurator", label: "Конфигуратор" },
  { href: "#faq", label: "Вопросы" },
  { href: "#footer", label: "Контакты" },
  { href: "#tracking", label: "Отследить заказ" },
];

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
}

export function Header({ cartCount, onOpenCart }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur-sm">
      <div className="container-x grid h-[68px] grid-cols-[1fr_auto_1fr] items-center md:h-[104px] lg:flex lg:justify-between">
        <div className="flex items-center gap-3 lg:hidden">
          <button
            type="button"
            aria-label="Открыть меню"
            className="-ml-2 p-2"
            onClick={() => setMenuOpen(true)}
          >
            <Menu className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        <a href="#top" aria-label="WMC — на главную" className="justify-self-center lg:flex-1">
          <Logo size="md" />
        </a>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="font-ui px-[18px] py-2 text-[15px] text-ink transition-colors hover:text-forest"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex flex-1 items-center justify-end gap-1 md:gap-2">
          <button type="button" aria-label="Поиск" className="p-2 transition-opacity hover:opacity-60">
            <Search className="h-[19px] w-[19px]" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            aria-label="Профиль"
            className="hidden p-2 transition-opacity hover:opacity-60 sm:block"
          >
            <User className="h-[19px] w-[19px]" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            aria-label={`Корзина, ${cartCount}`}
            onClick={onOpenCart}
            className="relative p-2 transition-opacity hover:opacity-60"
          >
            <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.5} />
            {cartCount > 0 && (
              <span className="absolute top-0.5 right-0 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-forest px-1 text-[10px] font-medium text-white">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {menuOpen && createPortal(
        <div role="dialog" aria-modal="true" aria-label="Меню сайта" className="fixed inset-0 z-[100] h-[100dvh] overflow-y-auto bg-white lg:hidden">
          <div className="container-x flex h-[68px] items-center justify-between border-b border-line">
            <Logo size="sm" />
            <button type="button" aria-label="Закрыть меню" onClick={() => setMenuOpen(false)} className="p-2">
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>
          <nav className="container-x flex flex-col py-6">
            {NAV.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(event) => {
                  event.preventDefault();
                  setMenuOpen(false);
                  document.body.style.overflow = "";
                  const target = document.getElementById(item.href.slice(1));
                  if (!target) return;
                  const headerHeight = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
                  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
                  const url = new URL(window.location.href);
                  url.hash = item.href;
                  window.history.pushState(null, "", url.toString());
                  window.scrollTo({ top: window.scrollY + target.getBoundingClientRect().top - headerHeight, behavior });
                }}
                className="hairline flex items-center justify-between py-5 text-[22px]"
              >
                {item.label}
                <span className="text-muted-foreground">→</span>
              </a>
            ))}
            <a href="https://wa.me/77082506510" className="btn-ink mt-8 w-full">
              Написать в WhatsApp
            </a>
          </nav>
        </div>,
        document.body,
      )}
    </header>
  );
}
