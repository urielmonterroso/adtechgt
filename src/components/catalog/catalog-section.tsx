"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  SlidersHorizontal,
  X,
  RotateCcw,
  PackageSearch,
} from "lucide-react";
import { ProductCard } from "@/components/catalog/product-card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { formatGTQ } from "@/lib/format";
import type { Product } from "@/types/database";
import { cn } from "@/lib/utils";

type SortOption =
  | "featured"
  | "price-asc"
  | "price-desc"
  | "newest"
  | "name-asc";

const SORT_LABELS: Record<SortOption, string> = {
  featured: "Destacados",
  "price-asc": "Precio: menor a mayor",
  "price-desc": "Precio: mayor a menor",
  newest: "Más recientes",
  "name-asc": "Nombre (A–Z)",
};

interface CatalogSectionProps {
  products: Product[];
}

export function CatalogSection({ products }: CatalogSectionProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Opciones dinámicas basadas en los productos en Supabase
  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category))).sort(),
    [products]
  );

  const brands = useMemo(
    () => Array.from(new Set(products.map((p) => p.brand))).sort(),
    [products]
  );

  const maxCatalogPrice = useMemo(() => {
    if (products.length === 0) return 15000;
    const highest = Math.max(...products.map((p) => Number(p.price)));
    return Math.max(Math.ceil(highest / 500) * 500, 500);
  }, [products]);

  // Estados de filtros
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") ?? "");
  const [selectedCategories, setSelectedCategories] = useState<string[]>(() => {
    const cat = searchParams.get("categoria");
    return cat ? [cat] : [];
  });
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([
    0,
    maxCatalogPrice,
  ]);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [onlyOffers, setOnlyOffers] = useState(
    searchParams.get("ofertas") === "true"
  );
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sincroniza cambios cuando el usuario usa el Navbar o el SearchBar
  useEffect(() => {
    const urlQuery = searchParams.get("q") ?? "";
    const urlCategory = searchParams.get("categoria");
    const urlOffers = searchParams.get("ofertas") === "true";

    setSearchQuery(urlQuery);
    setSelectedCategories(urlCategory ? [urlCategory] : []);
    setOnlyOffers(urlOffers);
  }, [searchParams]);

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const resetAllFilters = () => {
    setSearchQuery("");
    setSelectedCategories([]);
    setSelectedBrands([]);
    setPriceRange([0, maxCatalogPrice]);
    setOnlyInStock(false);
    setOnlyOffers(false);
    setSortBy("featured");
    router.replace("/#catalogo", { scroll: false });
  };

  const isPriceFiltered =
    priceRange[0] > 0 || priceRange[1] < maxCatalogPrice;

  const activeFiltersCount =
    (searchQuery.trim() ? 1 : 0) +
    selectedCategories.length +
    selectedBrands.length +
    (isPriceFiltered ? 1 : 0) +
    (onlyInStock ? 1 : 0) +
    (onlyOffers ? 1 : 0);

  // Filtrado y ordenamiento en memoria (instantáneo)
  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const price = Number(product.price);
      const compareAt = product.compare_at_price
        ? Number(product.compare_at_price)
        : null;
      const available = product.in_stock && product.stock > 0;

      // Búsqueda por nombre, marca, categoría, descripción o especificaciones
      if (normalizedQuery) {
        const specsText = Object.entries(product.specs ?? {})
          .map(([k, v]) => `${k} ${v}`)
          .join(" ")
          .toLowerCase();

        const matchesText =
          product.name.toLowerCase().includes(normalizedQuery) ||
          product.brand.toLowerCase().includes(normalizedQuery) ||
          product.category.toLowerCase().includes(normalizedQuery) ||
          (product.description ?? "").toLowerCase().includes(normalizedQuery) ||
          specsText.includes(normalizedQuery);

        if (!matchesText) return false;
      }

      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(product.category)
      ) {
        return false;
      }

      if (
        selectedBrands.length > 0 &&
        !selectedBrands.includes(product.brand)
      ) {
        return false;
      }

      if (price < priceRange[0] || price > priceRange[1]) {
        return false;
      }

      if (onlyInStock && !available) {
        return false;
      }

      if (onlyOffers && (!compareAt || compareAt <= price)) {
        return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "price-asc":
          return Number(a.price) - Number(b.price);
        case "price-desc":
          return Number(b.price) - Number(a.price);
        case "newest":
          return (
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
        case "name-asc":
          return a.name.localeCompare(b.name, "es");
        case "featured":
        default:
          if (a.is_featured !== b.is_featured) {
            return a.is_featured ? -1 : 1;
          }
          return (
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
      }
    });
  }, [
    products,
    searchQuery,
    selectedCategories,
    selectedBrands,
    priceRange,
    onlyInStock,
    onlyOffers,
    sortBy,
  ]);

  // Contenido reutilizable para el panel lateral (desktop) y Sheet (móvil)
  const filtersPanel = (
    <div className="space-y-6">
      {/* Disponibilidad y Ofertas */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Filtros rápidos
        </h3>
        <div className="space-y-2.5">
          <div className="flex items-center space-x-2.5">
            <Checkbox
              id="filter-in-stock"
              checked={onlyInStock}
              onCheckedChange={(checked) => setOnlyInStock(checked === true)}
            />
            <Label
              htmlFor="filter-in-stock"
              className="cursor-pointer text-sm font-normal text-zinc-700"
            >
              Solo disponibles en stock
            </Label>
          </div>
          <div className="flex items-center space-x-2.5">
            <Checkbox
              id="filter-offers"
              checked={onlyOffers}
              onCheckedChange={(checked) => setOnlyOffers(checked === true)}
            />
            <Label
              htmlFor="filter-offers"
              className="cursor-pointer text-sm font-normal text-zinc-700"
            >
              Solo en oferta (% OFF)
            </Label>
          </div>
        </div>
      </div>

      <Separator />

      {/* Categorías */}
      {categories.length > 0 && (
        <>
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Categoría
            </h3>
            <div className="space-y-2.5">
              {categories.map((category) => (
                <div key={category} className="flex items-center space-x-2.5">
                  <Checkbox
                    id={`cat-${category}`}
                    checked={selectedCategories.includes(category)}
                    onCheckedChange={() => toggleCategory(category)}
                  />
                  <Label
                    htmlFor={`cat-${category}`}
                    className="cursor-pointer text-sm font-normal text-zinc-700"
                  >
                    {category}
                  </Label>
                </div>
              ))}
            </div>
          </div>
          <Separator />
        </>
      )}

      {/* Marcas */}
      {brands.length > 0 && (
        <>
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Marca
            </h3>
            <div className="space-y-2.5">
              {brands.map((brand) => (
                <div key={brand} className="flex items-center space-x-2.5">
                  <Checkbox
                    id={`brand-${brand}`}
                    checked={selectedBrands.includes(brand)}
                    onCheckedChange={() => toggleBrand(brand)}
                  />
                  <Label
                    htmlFor={`brand-${brand}`}
                    className="cursor-pointer text-sm font-normal text-zinc-700"
                  >
                    {brand}
                  </Label>
                </div>
              ))}
            </div>
          </div>
          <Separator />
        </>
      )}

      {/* Rango de precio */}
      <div className="space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Rango de precio
        </h3>
        <Slider
        min={0}
        max={Math.max(maxCatalogPrice, 100)}
        step={100}
        value={priceRange}
        onValueChange={(value) => {
            if (Array.isArray(value) && value.length >= 2) {
            setPriceRange([value[0], value[1]]);
            }
        }}
        className="py-1"
        />
        <div className="flex items-center justify-between text-xs font-medium text-zinc-600">
          <span>{formatGTQ(priceRange[0])}</span>
          <span>{formatGTQ(priceRange[1])}</span>
        </div>
      </div>

      {activeFiltersCount > 0 && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={resetAllFilters}
          className="w-full"
        >
          <RotateCcw className="mr-2 h-3.5 w-3.5" />
          Limpiar filtros ({activeFiltersCount})
        </Button>
      )}
    </div>
  );

  return (
    <section
      id="catalogo"
      className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12 sm:px-6 lg:px-8"
    >
      {/* Cabecera del catálogo */}
      <div className="mb-8 flex flex-col gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
            Catálogo Tecnológico
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Mostrando{" "}
            <span className="font-semibold text-zinc-900">
              {filteredProducts.length}
            </span>{" "}
            de {products.length} productos disponibles
          </p>
        </div>

        {/* Controles: Botón filtros móvil + Ordenar por */}
        <div className="flex items-center gap-3">
          <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
            <SheetTrigger
            className={cn(buttonVariants({ variant: "outline" }), "gap-2 lg:hidden")}
            >
            <SlidersHorizontal className="h-4 w-4" />
            Filtros
            {activeFiltersCount > 0 && (
                <Badge className="ml-1 bg-blue-600 px-1.5 py-0 text-[11px] text-white">
                {activeFiltersCount}
                </Badge>
            )}
            </SheetTrigger>
            <SheetContent side="left" className="w-80 overflow-y-auto">
              <SheetHeader className="mb-6 text-left">
                <SheetTitle>Filtrar productos</SheetTitle>
              </SheetHeader>
              {filtersPanel}
            </SheetContent>
          </Sheet>

          <Select
            value={sortBy}
            onValueChange={(value) => setSortBy(value as SortOption)}
          >
            <SelectTrigger className="w-[210px] bg-white">
              <SelectValue placeholder="Ordenar por">
                {SORT_LABELS[sortBy]}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="featured">Destacados</SelectItem>
              <SelectItem value="price-asc">Precio: menor a mayor</SelectItem>
              <SelectItem value="price-desc">Precio: mayor a menor</SelectItem>
              <SelectItem value="newest">Más recientes</SelectItem>
              <SelectItem value="name-asc">Nombre (A–Z)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Chips de filtros activos */}
      {activeFiltersCount > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {searchQuery.trim() && (
            <Badge
              variant="secondary"
              className="gap-1.5 rounded-full px-3 py-1 text-xs"
            >
              Búsqueda: &ldquo;{searchQuery}&rdquo;
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  const params = new URLSearchParams(searchParams.toString());
                  params.delete("q");
                  router.replace(`/?${params.toString()}#catalogo`, {
                    scroll: false,
                  });
                }}
                aria-label="Quitar búsqueda"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}

          {selectedCategories.map((cat) => (
            <Badge
              key={cat}
              variant="secondary"
              className="gap-1.5 rounded-full px-3 py-1 text-xs"
            >
              {cat}
              <button
                type="button"
                onClick={() => toggleCategory(cat)}
                aria-label={`Quitar categoría ${cat}`}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}

          {selectedBrands.map((brand) => (
            <Badge
              key={brand}
              variant="secondary"
              className="gap-1.5 rounded-full px-3 py-1 text-xs"
            >
              {brand}
              <button
                type="button"
                onClick={() => toggleBrand(brand)}
                aria-label={`Quitar marca ${brand}`}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}

          {onlyOffers && (
            <Badge
              variant="secondary"
              className="gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-700"
            >
              En oferta
              <button
                type="button"
                onClick={() => setOnlyOffers(false)}
                aria-label="Quitar filtro de ofertas"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}

          {onlyInStock && (
            <Badge
              variant="secondary"
              className="gap-1.5 rounded-full px-3 py-1 text-xs"
            >
              En stock
              <button
                type="button"
                onClick={() => setOnlyInStock(false)}
                aria-label="Quitar filtro de stock"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}

          {isPriceFiltered && (
            <Badge
              variant="secondary"
              className="gap-1.5 rounded-full px-3 py-1 text-xs"
            >
              {formatGTQ(priceRange[0])} – {formatGTQ(priceRange[1])}
              <button
                type="button"
                onClick={() => setPriceRange([0, maxCatalogPrice])}
                aria-label="Restablecer precio"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}

          <button
            type="button"
            onClick={resetAllFilters}
            className="ml-1 text-xs font-medium text-blue-600 hover:underline"
          >
            Limpiar todo
          </button>
        </div>
      )}

      {/* Layout Principal: Sidebar + Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Sidebar de filtros en escritorio */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-32 rounded-2xl border border-zinc-200 bg-zinc-50/60 p-5">
            <div className="mb-5 flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-zinc-700" />
              <h3 className="text-sm font-semibold text-zinc-950">Filtros</h3>
            </div>
            {filtersPanel}
          </div>
        </aside>

        {/* Grid de productos */}
        <div className="min-w-0 lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 px-6 py-16 text-center">
              <PackageSearch className="h-10 w-10 text-zinc-400" />
              <h3 className="mt-4 text-base font-semibold text-zinc-900">
                No encontramos productos con esos filtros
              </h3>
              <p className="mt-1 max-w-sm text-sm text-zinc-500">
                Prueba quitando algún filtro o ajustando el rango de precio para
                ver más opciones del catálogo.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={resetAllFilters}
                className="mt-5"
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Ver todos los productos
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}