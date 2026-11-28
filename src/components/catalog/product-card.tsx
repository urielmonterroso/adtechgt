import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { AddToCartButton } from "@/components/catalog/add-to-cart-button";
import { formatGTQ, getDiscountPercentage } from "@/lib/format";
import type { Product } from "@/types/database";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const price = Number(product.price);
  const compareAt = product.compare_at_price
    ? Number(product.compare_at_price)
    : null;
  const discount = getDiscountPercentage(price, compareAt);
  const isAvailable = product.in_stock && product.stock > 0;

  // Toma las primeras 2 especificaciones para mostrarlas como chips rápidos
  const previewSpecs = Object.values(product.specs ?? {}).slice(0, 2);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-all duration-200 hover:border-zinc-300 hover:shadow-lg hover:shadow-zinc-950/5">
      {/* Imagen y Badges */}
      <Link
        href={`/producto/${product.slug}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-zinc-100"
      >
        <Image
          src={product.image_url}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className={`object-cover transition-transform duration-300 group-hover:scale-105 ${
            !isAvailable ? "opacity-60 grayscale" : ""
          }`}
        />

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {discount && isAvailable && (
            <Badge className="bg-blue-600 px-2 py-0.5 text-xs font-semibold text-white hover:bg-blue-600">
              -{discount}%
            </Badge>
          )}
          {product.is_featured && isAvailable && (
            <Badge
              variant="secondary"
              className="bg-zinc-950/85 px-2 py-0.5 text-xs font-medium text-white backdrop-blur-sm hover:bg-zinc-950"
            >
              Destacado
            </Badge>
          )}
          {!isAvailable && (
            <Badge
              variant="destructive"
              className="px-2 py-0.5 text-xs font-semibold"
            >
              Agotado
            </Badge>
          )}
        </div>
      </Link>

      {/* Contenido */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between gap-2 text-xs">
          <span className="font-mono font-semibold uppercase tracking-wider text-blue-600">
            {product.brand}
          </span>
          <span className="text-zinc-500">{product.category}</span>
        </div>

        <Link href={`/producto/${product.slug}`} className="group/title">
          <h3 className="line-clamp-2 min-h-[2.75rem] text-sm font-semibold leading-snug text-zinc-950 transition-colors group-hover/title:text-blue-600 sm:text-base">
            {product.name}
          </h3>
        </Link>

        {/* Preview rápido de specs */}
        {previewSpecs.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {previewSpecs.map((specValue, idx) => (
              <span
                key={idx}
                className="max-w-full truncate rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600"
              >
                {specValue}
              </span>
            ))}
          </div>
        )}

        {/* Precio y CTA alineados al fondo */}
        <div className="mt-auto pt-4">
          <div className="mb-3 flex items-baseline gap-2">
            <span className="text-lg font-bold tracking-tight text-zinc-950">
              {formatGTQ(price)}
            </span>
            {compareAt && compareAt > price && (
              <span className="text-xs font-medium text-zinc-400 line-through">
                {formatGTQ(compareAt)}
              </span>
            )}
          </div>

          <AddToCartButton product={product} size="sm" />
        </div>
      </div>
    </article>
  );
}