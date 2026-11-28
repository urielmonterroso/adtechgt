"use client";

import { useEffect, useState, FormEvent, ChangeEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileText,
  Loader2,
  LogOut,
  MessageCircle,
  Package,
  Pencil,
  Plus,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  deleteProduct,
  logoutAdmin,
  saveProduct,
  toggleProductStock,
  updateOrderStatus,
} from "@/app/actions/admin-actions";
import { formatGTQ } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { Order, OrderStatus, Product } from "@/types/database";

interface SpecRow {
  key: string;
  value: string;
}

interface AdminDashboardProps {
  initialProducts: Product[];
  initialOrders: Order[];
}

const SUGGESTED_CATEGORIES = [
  "Laptops",
  "Monitores",
  "Periféricos",
  "Componentes",
  "Audio",
  "Accesorios",
];

const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  pendiente: {
    label: "Pendiente",
    badgeClass: "bg-amber-100 text-amber-800 hover:bg-amber-100",
  },
  verificado: {
    label: "Pago verificado",
    badgeClass: "bg-blue-100 text-blue-800 hover:bg-blue-100",
  },
  enviado: {
    label: "Enviado",
    badgeClass: "bg-indigo-100 text-indigo-800 hover:bg-indigo-100",
  },
  completado: {
    label: "Completado",
    badgeClass: "bg-emerald-100 text-emerald-800 hover:bg-emerald-100",
  },
  cancelado: {
    label: "Cancelado",
    badgeClass: "bg-red-100 text-red-800 hover:bg-red-100",
  },
};

function formatWhatsappGT(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  return digits.length === 8 ? `502${digits}` : digits;
}

export function AdminDashboard({
  initialProducts,
  initialOrders,
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"products" | "orders">("products");

  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [orderFilter, setOrderFilter] = useState<"all" | OrderStatus>("all");

  // Estados del formulario de producto
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("Laptops");
  const [price, setPrice] = useState("");
  const [compareAtPrice, setCompareAtPrice] = useState("");
  const [stock, setStock] = useState("5");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [inStock, setInStock] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [specs, setSpecs] = useState<SpecRow[]>([
    { key: "Garantía", value: "12 meses" },
  ]);

  const [isSaving, setIsSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    setProducts(initialProducts);
  }, [initialProducts]);

  useEffect(() => {
    setOrders(initialOrders);
  }, [initialOrders]);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  // Métricas rápidas
  const pendingOrdersCount = orders.filter(
    (o) => o.status === "pendiente"
  ).length;
  const activeProductsCount = products.filter(
    (p) => p.in_stock && p.stock > 0
  ).length;
  const totalSales = orders
    .filter((o) => o.status !== "cancelado")
    .reduce((acc, o) => acc + Number(o.total), 0);

  const resetForm = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setEditingId(null);
    setName("");
    setBrand("");
    setCategory("Laptops");
    setPrice("");
    setCompareAtPrice("");
    setStock("5");
    setDescription("");
    setImageUrl("");
    setImageFile(null);
    setImagePreview(null);
    setInStock(true);
    setIsFeatured(false);
    setSpecs([{ key: "Garantía", value: "12 meses" }]);
  };

  const handleEditProduct = (product: Product) => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setEditingId(product.id);
    setName(product.name);
    setBrand(product.brand);
    setCategory(product.category);
    setPrice(String(product.price));
    setCompareAtPrice(
      product.compare_at_price ? String(product.compare_at_price) : ""
    );
    setStock(String(product.stock));
    setDescription(product.description ?? "");
    setImageUrl(product.image_url);
    setImageFile(null);
    setImagePreview(null);
    setInStock(product.in_stock);
    setIsFeatured(product.is_featured);

    const specEntries = Object.entries(product.specs ?? {}).map(
      ([key, value]) => ({ key, value })
    );
    setSpecs(specEntries.length > 0 ? specEntries : [{ key: "", value: "" }]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleImageFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Formato no válido. Usa JPG, PNG o WEBP.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("La imagen supera el límite de 5 MB.");
      e.target.value = "";
      return;
    }

    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSpecChange = (
    index: number,
    field: "key" | "value",
    val: string
  ) => {
    setSpecs((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: val } : row))
    );
  };

  const handleAddSpecRow = () => {
    setSpecs((prev) => [...prev, { key: "", value: "" }]);
  };

  const handleRemoveSpecRow = (index: number) => {
    setSpecs((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const specsObject: Record<string, string> = {};
      specs.forEach(({ key, value }) => {
        const cleanKey = key.trim();
        const cleanVal = value.trim();
        if (cleanKey && cleanVal) {
          specsObject[cleanKey] = cleanVal;
        }
      });

      const formData = new FormData();
      if (editingId) formData.append("id", editingId);
      formData.append("name", name);
      formData.append("brand", brand);
      formData.append("category", category);
      formData.append("price", price);
      formData.append("compare_at_price", compareAtPrice);
      formData.append("stock", stock);
      formData.append("description", description);
      formData.append("image_url", imageUrl);
      formData.append("in_stock", String(inStock));
      formData.append("is_featured", String(isFeatured));
      formData.append("specs", JSON.stringify(specsObject));
      if (imageFile) {
        formData.append("image_file", imageFile);
      }

      const result = await saveProduct(formData);
      if (!result.success) {
        toast.error(result.error ?? "No se pudo guardar el producto.");
        return;
      }

      toast.success(
        editingId
          ? "Producto actualizado y publicado"
          : "Producto agregado al catálogo"
      );
      resetForm();
      router.refresh();
    } catch {
      toast.error("Error inesperado al guardar el producto.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStock = async (product: Product) => {
    setBusyId(product.id);
    const nextValue = !product.in_stock;
    const result = await toggleProductStock(product.id, nextValue);
    setBusyId(null);

    if (!result.success) {
      toast.error(result.error ?? "No se pudo actualizar el estado.");
      return;
    }

    setProducts((prev) =>
      prev.map((p) =>
        p.id === product.id ? { ...p, in_stock: nextValue } : p
      )
    );
    toast.success(
      nextValue ? "Producto marcado como disponible" : "Producto marcado agotado"
    );
  };

  const handleDeleteProduct = async (product: Product) => {
    const confirmed = window.confirm(
      `¿Seguro que quieres eliminar "${product.name}"? Esta acción no se puede deshacer.`
    );
    if (!confirmed) return;

    setBusyId(product.id);
    const result = await deleteProduct(product.id);
    setBusyId(null);

    if (!result.success) {
      toast.error(result.error ?? "No se pudo eliminar el producto.");
      return;
    }

    setProducts((prev) => prev.filter((p) => p.id !== product.id));
    if (editingId === product.id) resetForm();
    toast.success("Producto eliminado del catálogo");
  };

  const handleOrderStatusChange = async (
    orderId: string,
    newStatus: OrderStatus
  ) => {
    setBusyId(orderId);
    const result = await updateOrderStatus(orderId, newStatus);
    setBusyId(null);

    if (!result.success) {
      toast.error(result.error ?? "No se pudo cambiar el estado.");
      return;
    }

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
    toast.success(`Orden actualizada a "${ORDER_STATUS_META[newStatus].label}"`);
  };

  const handleLogout = async () => {
    await logoutAdmin();
    toast.info("Sesión cerrada");
    router.refresh();
  };

  const filteredOrders =
    orderFilter === "all"
      ? orders
      : orders.filter((o) => o.status === orderFilter);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Cabecera */}
      <div className="flex flex-col gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-blue-600">
            adtechgt // administración
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
            Panel de Control
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex h-9 items-center justify-center rounded-full border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100"
          >
            <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
            Ver tienda
          </Link>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="rounded-full text-zinc-700 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="mr-1.5 h-3.5 w-3.5" />
            Cerrar sesión
          </Button>
        </div>
      </div>

      {/* Tarjetas de métricas */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium text-zinc-500">Total productos</p>
          <p className="mt-1 text-2xl font-bold text-zinc-950">
            {products.length}
          </p>
          <p className="mt-0.5 text-xs text-emerald-600">
            {activeProductsCount} disponibles
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium text-zinc-500">Órdenes recibidas</p>
          <p className="mt-1 text-2xl font-bold text-zinc-950">
            {orders.length}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500">Historial total</p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium text-zinc-500">Por verificar</p>
          <p className="mt-1 text-2xl font-bold text-amber-600">
            {pendingOrdersCount}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500">En estado pendiente</p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium text-zinc-500">Volumen órdenes</p>
          <p className="mt-1 text-2xl font-bold text-blue-600">
            {formatGTQ(totalSales)}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500">Sin canceladas</p>
        </div>
      </div>

      {/* Selector de pestañas */}
      <div className="mt-8 flex items-center gap-2 border-b border-zinc-200">
        <button
          type="button"
          onClick={() => setActiveTab("products")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
            activeTab === "products"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-zinc-500 hover:text-zinc-900"
          }`}
        >
          <Package className="h-4 w-4" />
          Productos ({products.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
            activeTab === "orders"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-zinc-500 hover:text-zinc-900"
          }`}
        >
          <ClipboardList className="h-4 w-4" />
          Órdenes ({orders.length})
          {pendingOrdersCount > 0 && (
            <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[11px] font-bold text-white">
              {pendingOrdersCount}
            </span>
          )}
        </button>
      </div>

      {/* PESTAÑA 1: PRODUCTOS */}
      {activeTab === "products" && (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Formulario Crear / Editar Producto */}
          <section className="min-w-0 lg:col-span-5">
            <form
              onSubmit={handleSaveProduct}
              className="rounded-2xl border border-zinc-200 bg-white p-6"
            >
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-bold text-zinc-950">
                  {editingId ? "Editar producto" : "Agregar nuevo producto"}
                </h2>
                {editingId && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={resetForm}
                    className="text-xs text-zinc-500"
                  >
                    <X className="mr-1 h-3.5 w-3.5" />
                    Cancelar edición
                  </Button>
                )}
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="prod-name">Nombre del producto *</Label>
                  <Input
                    id="prod-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder='Ej. Laptop ASUS Vivobook 15" Ryzen 7'
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="prod-brand">Marca *</Label>
                    <Input
                      id="prod-brand"
                      required
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      placeholder="Ej. Apple, ASUS, Logitech"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="prod-category">Categoría *</Label>
                    <Input
                      id="prod-category"
                      required
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="Ej. Laptops"
                    />
                  </div>
                </div>

                {/* Chips rápidos de categoría */}
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                        category === cat
                          ? "bg-zinc-950 text-white"
                          : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="prod-price">Precio (GTQ) *</Label>
                    <Input
                      id="prod-price"
                      type="number"
                      step="0.01"
                      min="1"
                      required
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="1490"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="prod-compare">Precio antes</Label>
                    <Input
                      id="prod-compare"
                      type="number"
                      step="0.01"
                      min="0"
                      value={compareAtPrice}
                      onChange={(e) => setCompareAtPrice(e.target.value)}
                      placeholder="Opcional"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="prod-stock">Stock *</Label>
                    <Input
                      id="prod-stock"
                      type="number"
                      min="0"
                      required
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="prod-desc">Descripción</Label>
                  <Textarea
                    id="prod-desc"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Resumen claro de beneficios, compatibilidad y contenido de la caja..."
                  />
                </div>

                {/* Imagen: Subida directa o URL */}
                <div className="space-y-2">
                  <Label>Imagen del producto *</Label>

                  <label
                    htmlFor="prod-image-file"
                    className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50 px-4 py-4 text-xs font-medium text-zinc-700 transition-colors hover:border-blue-500 hover:bg-blue-50/30"
                  >
                    <UploadCloud className="h-4 w-4 text-blue-600" />
                    <span>
                      {imageFile
                        ? `Archivo listo: ${imageFile.name}`
                        : "Subir foto a Supabase (JPG, PNG, WEBP · Máx. 5 MB)"}
                    </span>
                    <input
                      id="prod-image-file"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageFileChange}
                      className="hidden"
                    />
                  </label>

                  <Input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="O pega una URL de imagen (https://...)"
                    className="text-xs"
                  />

                  {(imagePreview || imageUrl) && (
                    <div className="relative mt-2 h-36 w-full overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50">
                      <img
                        src={imagePreview || imageUrl}
                        alt="Vista previa del producto"
                        className="h-full w-full object-contain"
                      />
                    </div>
                  )}
                </div>

                <Separator />

                {/* Especificaciones técnicas dinámicas */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <Label>Especificaciones técnicas (Ficha)</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleAddSpecRow}
                      className="h-7 px-2.5 text-xs"
                    >
                      <Plus className="mr-1 h-3 w-3" />
                      Agregar fila
                    </Button>
                  </div>

                  <div className="space-y-2">
                    {specs.map((row, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Input
                          value={row.key}
                          onChange={(e) =>
                            handleSpecChange(idx, "key", e.target.value)
                          }
                          placeholder="Ej. RAM"
                          className="h-9 text-xs"
                        />
                        <Input
                          value={row.value}
                          onChange={(e) =>
                            handleSpecChange(idx, "value", e.target.value)
                          }
                          placeholder="Ej. 16GB DDR5"
                          className="h-9 text-xs"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveSpecRow(idx)}
                          aria-label="Quitar especificación"
                          className="h-9 w-9 shrink-0 text-zinc-400 hover:text-red-600"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Checkboxes */}
                <div className="flex flex-wrap gap-6 pt-1">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="prod-instock"
                      checked={inStock}
                      onCheckedChange={(v) => setInStock(v === true)}
                    />
                    <Label
                      htmlFor="prod-instock"
                      className="cursor-pointer text-sm font-normal"
                    >
                      Disponible para venta
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="prod-featured"
                      checked={isFeatured}
                      onCheckedChange={(v) => setIsFeatured(v === true)}
                    />
                    <Label
                      htmlFor="prod-featured"
                      className="cursor-pointer text-sm font-normal"
                    >
                      Marcar como destacado
                    </Label>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isSaving}
                  className="mt-2 w-full rounded-full bg-blue-600 font-semibold text-white hover:bg-blue-500"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Guardando...
                    </>
                  ) : editingId ? (
                    "Guardar cambios"
                  ) : (
                    "Publicar producto"
                  )}
                </Button>
              </div>
            </form>
          </section>

          {/* Lista de productos existentes */}
          <section className="min-w-0 lg:col-span-7">
            <div className="rounded-2xl border border-zinc-200 bg-white p-6">
              <h2 className="mb-4 text-lg font-bold text-zinc-950">
                Inventario actual ({products.length})
              </h2>

              {products.length === 0 ? (
                <p className="py-12 text-center text-sm text-zinc-500">
                  Aún no hay productos registrados. Crea el primero desde el
                  formulario.
                </p>
              ) : (
                <div className="divide-y divide-zinc-200">
                  {products.map((product) => {
                    const isBusy = busyId === product.id;
                    const available = product.in_stock && product.stock > 0;

                    return (
                      <div
                        key={product.id}
                        className="flex flex-col gap-4 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3.5">
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="h-16 w-16 shrink-0 rounded-xl border border-zinc-200 bg-zinc-50 object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-mono text-[11px] font-semibold uppercase text-blue-600">
                                {product.brand}
                              </span>
                              <span className="text-zinc-300">•</span>
                              <span className="text-xs text-zinc-500">
                                {product.category}
                              </span>
                              {product.is_featured && (
                                <Badge className="bg-zinc-950 px-1.5 py-0 text-[10px] text-white">
                                  Destacado
                                </Badge>
                              )}
                            </div>

                            <p className="truncate text-sm font-semibold text-zinc-950">
                              {product.name}
                            </p>

                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-bold text-zinc-900">
                                {formatGTQ(Number(product.price))}
                              </span>
                              {product.compare_at_price && (
                                <span className="text-zinc-400 line-through">
                                  {formatGTQ(Number(product.compare_at_price))}
                                </span>
                              )}
                              <span className="text-zinc-500">
                                · Stock: {product.stock}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Acciones */}
                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => handleToggleStock(product)}
                            className={`h-8 text-xs ${
                              available
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                : "border-zinc-200 bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                            }`}
                          >
                            <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                            {available ? "Activo" : "Agotado"}
                          </Button>

                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditProduct(product)}
                            className="h-8 text-xs"
                          >
                            <Pencil className="mr-1 h-3.5 w-3.5" />
                            Editar
                          </Button>

                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            disabled={isBusy}
                            onClick={() => handleDeleteProduct(product)}
                            aria-label={`Eliminar ${product.name}`}
                            className="h-8 w-8 text-zinc-400 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* PESTAÑA 2: ÓRDENES */}
      {activeTab === "orders" && (
        <section className="mt-8 space-y-5">
          {/* Filtro por estado */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                "all",
                "pendiente",
                "verificado",
                "enviado",
                "completado",
                "cancelado",
              ] as const
            ).map((statusKey) => (
              <button
                key={statusKey}
                type="button"
                onClick={() => setOrderFilter(statusKey)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  orderFilter === statusKey
                    ? "bg-zinc-950 text-white"
                    : "border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100"
                }`}
              >
                {statusKey === "all"
                  ? `Todas (${orders.length})`
                  : `${ORDER_STATUS_META[statusKey].label} (${
                      orders.filter((o) => o.status === statusKey).length
                    })`}
              </button>
            ))}
          </div>

          {filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-12 text-center text-sm text-zinc-500">
              No hay órdenes en esta categoría.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => {
                const statusMeta = ORDER_STATUS_META[order.status];
                const waUrl = `https://wa.me/${formatWhatsappGT(
                  order.customer_phone
                )}?text=${encodeURIComponent(
                  `Hola ${order.customer_name}, te saludamos de adtechgt respecto a tu orden ${order.order_code} (${formatGTQ(Number(order.total))}).`
                )}`;

                return (
                  <article
                    key={order.id}
                    className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6"
                  >
                    <div className="flex flex-col gap-4 border-b border-zinc-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-base font-bold text-zinc-950">
                          {order.order_code}
                        </span>
                        <Badge className={statusMeta.badgeClass}>
                          {statusMeta.label}
                        </Badge>
                        <span className="text-xs text-zinc-500">
                          {new Date(order.created_at).toLocaleString("es-GT", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-lg font-bold text-blue-600">
                          {formatGTQ(Number(order.total))}
                        </span>

                        <select
                          aria-label={`Cambiar estado de ${order.order_code}`}
                          value={order.status}
                          disabled={busyId === order.id}
                          onChange={(e) =>
                            handleOrderStatusChange(
                              order.id,
                              e.target.value as OrderStatus
                            )
                          }
                          className="h-9 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-xs font-semibold text-zinc-900 focus:border-blue-600 focus:outline-none"
                        >
                          <option value="pendiente">Pendiente</option>
                          <option value="verificado">Pago verificado</option>
                          <option value="enviado">Enviado</option>
                          <option value="completado">Completado</option>
                          <option value="cancelado">Cancelado</option>
                        </select>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-12">
                      {/* Datos del cliente */}
                      <div className="space-y-1.5 text-sm lg:col-span-5">
                        <p className="font-semibold text-zinc-950">
                          {order.customer_name}
                        </p>
                        <p className="text-xs text-zinc-600">
                          Tel: <strong>{order.customer_phone}</strong> ·{" "}
                          {order.customer_email}
                        </p>
                        <p className="text-xs text-zinc-600">
                          <strong>Dirección:</strong> {order.shipping_address}
                        </p>
                        {order.shipping_notes && (
                          <p className="text-xs text-zinc-500">
                            <strong>Notas:</strong> {order.shipping_notes}
                          </p>
                        )}

                        <div className="flex flex-wrap gap-2 pt-3">
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-8 items-center rounded-full bg-emerald-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500"
                          >
                            <MessageCircle className="mr-1.5 h-3.5 w-3.5" />
                            WhatsApp al cliente
                          </a>

                          {order.receipt_url ? (
                            <a
                              href={order.receipt_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex h-8 items-center rounded-full border border-blue-200 bg-blue-50 px-3.5 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100"
                            >
                              <FileText className="mr-1.5 h-3.5 w-3.5" />
                              Ver boleta adjunta
                            </a>
                          ) : (
                            <span className="inline-flex h-8 items-center rounded-full bg-zinc-100 px-3 text-xs font-medium text-zinc-500">
                              Sin boleta adjunta
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Productos pedidos */}
                      <div className="lg:col-span-7">
                        <ul className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-zinc-50/60 px-4">
                          {(order.items ?? []).map((item, idx) => (
                            <li
                              key={`${item.product_id}-${idx}`}
                              className="flex items-center justify-between gap-3 py-2.5 text-xs"
                            >
                              <span className="font-medium text-zinc-900">
                                {item.quantity} × {item.name}
                              </span>
                              <span className="shrink-0 font-semibold text-zinc-950">
                                {formatGTQ(item.price * item.quantity)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}