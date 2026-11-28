"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import { useCartStore } from "@/store/cart-store";
import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatGTQ } from "@/lib/format";
import { cn } from "@/lib/utils";

export function CartDrawer() {
  const items = useCartStore((state) => state.items);
  const isOpen = useCartStore((state) => state.isOpen);
  const setIsOpen = useCartStore((state) => state.setIsOpen);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce(
    (acc, item) => acc + Number(item.product.price) * item.quantity,
    0
  );

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent className="flex w-full flex-col sm:max-w-md">
        <SheetHeader className="border-b border-zinc-200 pb-4 text-left">
          <SheetTitle className="flex items-center gap-2 text-lg font-bold text-zinc-950">
            <ShoppingBag className="h-5 w-5 text-blue-600" />
            Tu Carrito
            <span className="ml-1 rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-semibold text-zinc-700">
              {totalItems}
            </span>
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-zinc-900">
              Tu carrito está vacío
            </h3>
            <p className="mt-1 max-w-xs text-sm text-zinc-500">
              Explora el catálogo y agrega los equipos que necesites para crear
              tu orden.
            </p>
            <Button
              type="button"
              onClick={() => setIsOpen(false)}
              className="mt-6 rounded-full bg-zinc-950 px-6 text-white hover:bg-blue-600"
            >
              Explorar catálogo
            </Button>
          </div>
        ) : (
          <>
            {/* Lista de productos */}
            <div className="flex-1 overflow-y-auto py-4">
              <ul className="divide-y divide-zinc-100">
                {items.map(({ product, quantity }) => {
                  const unitPrice = Number(product.price);
                  const reachedMax = quantity >= product.stock;

                  return (
                    <li key={product.id} className="flex gap-3.5 py-4 first:pt-0">
                      <Link
                        href={`/producto/${product.slug}`}
                        onClick={() => setIsOpen(false)}
                        className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50"
                      >
                        <Image
                          src={product.image_url}
                          alt={product.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/producto/${product.slug}`}
                            onClick={() => setIsOpen(false)}
                            className="line-clamp-2 text-sm font-semibold text-zinc-900 hover:text-blue-600"
                          >
                            {product.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(product.id)}
                            aria-label={`Eliminar ${product.name}`}
                            className="shrink-0 text-zinc-400 transition-colors hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <p className="mt-0.5 text-xs text-zinc-500">
                          {product.brand}
                        </p>

                        <div className="mt-auto flex items-center justify-between pt-2">
                          {/* Selector de cantidad */}
                          <div className="inline-flex items-center rounded-lg border border-zinc-200 bg-white">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(product.id, quantity - 1)
                              }
                              aria-label="Disminuir cantidad"
                              className="flex h-7 w-7 items-center justify-center text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-semibold text-zinc-950">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              disabled={reachedMax}
                              onClick={() =>
                                updateQuantity(product.id, quantity + 1)
                              }
                              aria-label="Aumentar cantidad"
                              className="flex h-7 w-7 items-center justify-center text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <span className="text-sm font-bold text-zinc-950">
                            {formatGTQ(unitPrice * quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Resumen y CTA */}
            <SheetFooter className="flex-col gap-4 border-t border-zinc-200 pt-4 sm:flex-col">
              <div className="w-full space-y-2 text-sm">
                <div className="flex items-center justify-between text-zinc-500">
                  <span>Envío</span>
                  <span>Se coordina al confirmar</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between text-base font-bold text-zinc-950">
                  <span>Subtotal</span>
                  <span>{formatGTQ(subtotal)}</span>
                </div>
              </div>

              <Link
                href="/checkout"
                onClick={() => setIsOpen(false)}
                className={cn(
                    buttonVariants({ size: "lg" }),
                    "w-full rounded-full bg-blue-600 font-semibold text-white hover:bg-blue-500"
                )}
                >
                {/* Mantén aquí el texto/ícono que tenías dentro del Link y elimina el </Button> de cierre */}
                </Link>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}