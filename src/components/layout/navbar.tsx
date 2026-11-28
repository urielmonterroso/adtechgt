"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { Menu, ShoppingBag, Sparkles } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { SearchBar } from "@/components/layout/search-bar";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { useCartStore } from "@/store/cart-store";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const CATEGORIES = [
  { label: "Todo", href: "/#catalogo" },
  { label: "Laptops", href: "/?categoria=Laptops#catalogo" },
  { label: "Monitores", href: "/?categoria=Monitores#catalogo" },
  { label: "Periféricos", href: "/?categoria=Periféricos#catalogo" },
  { label: "Componentes", href: "/?categoria=Componentes#catalogo" },
  { label: "Ofertas", href: "/?ofertas=true#catalogo", highlight: true },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const items = useCartStore((state) => state.items);
  const openCart = useCartStore((state) => state.openCart);

  useEffect(() => {
    setMounted(true);
  }, []);

  const totalItems = mounted
    ? items.reduce((acc, item) => acc + item.quantity, 0)
    : 0;

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-zinc-200 bg-white/85 backdrop-blur-md">
        {/* Barra superior de anuncios */}
        <div className="bg-zinc-950 px-4 py-2 text-center text-xs font-medium text-zinc-200">
          <p className="mx-auto flex max-w-7xl items-center justify-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-blue-400" />
            <span>
              Envíos a toda Guatemala · Pago por transferencia o depósito ·
              Garantía local
            </span>
          </p>
        </div>

        {/* Fila principal */}
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Menú móvil + Logo */}
          <div className="flex items-center gap-3">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                aria-label="Abrir menú"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "icon" }),
                  "lg:hidden"
                )}
              >
                <Menu className="h-5 w-5" />
              </SheetTrigger>
              <SheetContent side="left" className="w-72">
                <SheetHeader className="text-left">
                  <SheetTitle>
                    <Logo />
                  </SheetTitle>
                </SheetHeader>
                <div className="mt-6 flex flex-col gap-4">
                  <Suspense fallback={null}>
                    <SearchBar />
                  </Suspense>
                  <nav className="flex flex-col gap-1">
                    {CATEGORIES.map((cat) => (
                      <Link
                        key={cat.label}
                        href={cat.href}
                        onClick={() => setMobileOpen(false)}
                        className={`rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-zinc-100 ${
                          cat.highlight ? "text-blue-600" : "text-zinc-700"
                        }`}
                      >
                        {cat.label}
                      </Link>
                    ))}
                  </nav>
                </div>
              </SheetContent>
            </Sheet>

            <Logo />
          </div>

          {/* Buscador en escritorio */}
          <div className="hidden max-w-md flex-1 md:block">
            <Suspense
              fallback={
                <div className="h-10 w-full rounded-full bg-zinc-100" />
              }
            >
              <SearchBar />
            </Suspense>
          </div>

          {/* Botón del carrito conectado a Zustand */}
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={openCart}
              className="relative h-10 gap-2 rounded-full border-zinc-200 px-4 hover:border-zinc-900 hover:bg-zinc-950 hover:text-white"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden text-sm font-medium sm:inline">
                Carrito
              </span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-[11px] font-bold text-white">
                {totalItems}
              </span>
            </Button>
          </div>
        </div>

        {/* Sub-barra de categorías en escritorio */}
        <div className="hidden border-t border-zinc-100 bg-white lg:block">
          <nav className="mx-auto flex max-w-7xl items-center gap-6 px-8 py-2.5 text-sm">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.label}
                href={cat.href}
                className={`font-medium transition-colors ${
                  cat.highlight
                    ? "text-blue-600 hover:text-blue-700"
                    : "text-zinc-600 hover:text-zinc-950"
                }`}
              >
                {cat.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <CartDrawer />
    </>
  );
}