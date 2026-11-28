import { Suspense } from "react";
import { Hero } from "@/components/home/hero";
import { TrustBar } from "@/components/home/trust-bar";
import { CatalogSection } from "@/components/catalog/catalog-section";
import { supabase } from "@/lib/supabase/client";
import type { Product } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false });

  const products: Product[] = data ?? [];

  return (
    <>
      <Hero />
      <TrustBar />

      {error ? (
        <section
          id="catalogo"
          className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
        >
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
            No se pudo cargar el catálogo desde Supabase: {error.message}
          </div>
        </section>
      ) : (
        <Suspense
          fallback={
            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
              <div className="h-96 animate-pulse rounded-2xl bg-zinc-100" />
            </section>
          }
        >
          <CatalogSection products={products} />
        </Suspense>
      )}
    </>
  );
}