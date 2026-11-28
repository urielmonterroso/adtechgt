import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ChevronRight,
  CheckCircle2,
  XCircle,
  Truck,
  ShieldCheck,
  MessageCircle,
  Cpu,
} from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableRow,
} from "@/components/ui/table";
import { AddToCartButton } from "@/components/catalog/add-to-cart-button";
import { ProductCard } from "@/components/catalog/product-card";
import { formatGTQ, getDiscountPercentage } from "@/lib/format";
import type { Product } from "@/types/database";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;

  const { data: product } = await supabase
    .from("products")
    .select("name, description, image_url")
    .eq("slug", slug)
    .single();

  if (!product) {
    return { title: "Producto no encontrado | adtechgt" };
  }

  return {
    title: `${product.name} | adtechgt`,
    description:
      product.description ??
      `Compra ${product.name} en adtechgt con envío a toda Guatemala.`,
    openGraph: {
      title: `${product.name} | adtechgt`,
      description: product.description ?? undefined,
      images: [product.image_url],
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;

  const { data } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .single();

  if (!data) {
    notFound();
  }

  const product: Product = data;
  const price = Number(product.price);
  const compareAt = product.compare_at_price
    ? Number(product.compare_at_price)
    : null;
  const discount = getDiscountPercentage(price, compareAt);
  const savings = compareAt && compareAt > price ? compareAt - price : null;
  const isAvailable = product.in_stock && product.stock > 0;
  const specsEntries = Object.entries(product.specs ?? {});

  // Productos relacionados de la misma categoría
  const { data: relatedData } = await supabase
    .from("products")
    .select("*")
    .eq("category", product.category)
    .neq("id", product.id)
    .limit(3);

  const relatedProducts: Product[] = relatedData ?? [];

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
  const whatsappMessage = encodeURIComponent(
    `Hola adtechgt, tengo una consulta sobre el producto: ${product.name} (${formatGTQ(price)}).`
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-zinc-500 sm:text-sm"
      >
        <Link href="/" className="hover:text-zinc-950">
          Inicio
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          href={`/?categoria=${encodeURIComponent(product.category)}#catalogo`}
          className="hover:text-zinc-950"
        >
          {product.category}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate font-medium text-zinc-900">
          {product.name}
        </span>
      </nav>

      {/* Bloque principal: Imagen + Información de compra */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Columna izquierda: Imagen */}
        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50">
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute left-4 top-4 flex gap-2">
              {discount && isAvailable && (
                <Badge className="bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white">
                  -{discount}% OFF
                </Badge>
              )}
              {product.is_featured && (
                <Badge className="bg-zinc-950 px-2.5 py-1 text-xs font-medium text-white">
                  Destacado
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Columna derecha: Datos y acciones */}
        <div className="flex flex-col lg:col-span-6">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-600">
              {product.brand}
            </span>
            <span className="text-zinc-300">•</span>
            <span className="text-xs font-medium text-zinc-500">
              {product.category}
            </span>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
            {product.name}
          </h1>

          {/* Precio */}
          <div className="mt-5 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-bold tracking-tight text-zinc-950">
              {formatGTQ(price)}
            </span>
            {compareAt && compareAt > price && (
              <span className="text-base font-medium text-zinc-400 line-through">
                {formatGTQ(compareAt)}
              </span>
            )}
            {savings && (
              <Badge
                variant="secondary"
                className="bg-emerald-50 text-emerald-700"
              >
                Ahorras {formatGTQ(savings)}
              </Badge>
            )}
          </div>

          {/* Estado de stock */}
          <div className="mt-4">
            {isAvailable ? (
              <p className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600">
                <CheckCircle2 className="h-4 w-4" />
                Disponible en stock ({product.stock}{" "}
                {product.stock === 1 ? "unidad" : "unidades"})
              </p>
            ) : (
              <p className="inline-flex items-center gap-1.5 text-sm font-medium text-red-600">
                <XCircle className="h-4 w-4" />
                Temporalmente agotado
              </p>
            )}
          </div>

          {/* Descripción */}
          {product.description && (
            <p className="mt-5 text-sm leading-relaxed text-zinc-600 sm:text-base">
              {product.description}
            </p>
          )}

          <Separator className="my-6" />

          {/* Acciones */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex-1">
              <AddToCartButton product={product} size="lg" />
            </div>

            {whatsappNumber && (
            <a
                href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                buttonVariants({ size: "lg", variant: "outline" }),
                "border-zinc-300 text-zinc-900 hover:bg-zinc-100"
                )}
            >
                <MessageCircle className="mr-2 h-4 w-4 text-emerald-600" />
                Consultar por WhatsApp
            </a>
            )}
          </div>

          {/* Garantías rápidas */}
          <div className="mt-6 grid grid-cols-1 gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              <div className="text-xs">
                <p className="font-semibold text-zinc-900">
                  Envíos a toda Guatemala
                </p>
                <p className="text-zinc-500">
                  Capital y departamentos con seguimiento.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              <div className="text-xs">
                <p className="font-semibold text-zinc-900">
                  Pago seguro por transferencia
                </p>
                <p className="text-zinc-500">
                  Sube tu boleta al finalizar tu orden.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ficha Técnica (JSONB specs) */}
      {specsEntries.length > 0 && (
        <section className="mt-14">
          <div className="mb-4 flex items-center gap-2">
            <Cpu className="h-5 w-5 text-blue-600" />
            <h2 className="text-xl font-bold tracking-tight text-zinc-950">
              Especificaciones Técnicas
            </h2>
          </div>

          <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
            <Table>
              <TableBody>
                {specsEntries.map(([key, value], index) => (
                  <TableRow
                    key={key}
                    className={index % 2 === 0 ? "bg-zinc-50/70" : "bg-white"}
                  >
                    <TableCell className="w-1/3 font-medium text-zinc-700 sm:w-1/4">
                      {key}
                    </TableCell>
                    <TableCell className="font-mono text-sm text-zinc-950">
                      {value}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
      )}

      {/* Productos relacionados */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-zinc-200 pt-12">
          <h2 className="mb-6 text-xl font-bold tracking-tight text-zinc-950">
            Más en {product.category}
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.map((related) => (
              <ProductCard key={related.id} product={related} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}