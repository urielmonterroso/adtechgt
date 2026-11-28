"use client";

import { ShoppingBag, Ban } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cart-store";
import type { Product } from "@/types/database";

interface AddToCartButtonProps {
  product: Product;
  size?: "default" | "sm" | "lg";
  className?: string;
}

export function AddToCartButton({
  product,
  size = "default",
  className = "",
}: AddToCartButtonProps) {
  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);
  const existingItem = useCartStore((state) =>
    state.items.find((item) => item.product.id === product.id)
  );

  const isAvailable = product.in_stock && product.stock > 0;

  const handleAdd = () => {
    if (!isAvailable) return;

    if (existingItem && existingItem.quantity >= product.stock) {
      toast.warning(
        `Ya tienes el máximo disponible (${product.stock}) en tu carrito.`
      );
      openCart();
      return;
    }

    addItem(product, 1);
    toast.success(`Agregado: ${product.name}`);
    openCart();
  };

  if (!isAvailable) {
    return (
      <Button
        type="button"
        disabled
        size={size}
        variant="secondary"
        className={`w-full cursor-not-allowed ${className}`}
      >
        <Ban className="mr-2 h-4 w-4" />
        Agotado
      </Button>
    );
  }

  return (
    <Button
      type="button"
      onClick={handleAdd}
      size={size}
      className={`w-full bg-zinc-950 font-medium text-white hover:bg-blue-600 ${className}`}
    >
      <ShoppingBag className="mr-2 h-4 w-4" />
      Agregar al carrito
    </Button>
  );
}