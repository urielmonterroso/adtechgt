"use client";

import { useEffect, useState, FormEvent, ChangeEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Copy,
  FileText,
  Landmark,
  Loader2,
  ShieldCheck,
  ShoppingBag,
  UploadCloud,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useCartStore } from "@/store/cart-store";
import { BANK_ACCOUNTS } from "@/lib/bank-accounts";
import {
  uploadPaymentReceipt,
  validateReceiptFile,
} from "@/lib/supabase/upload-receipt";
import { createOrder } from "@/app/actions/create-order";
import { formatGTQ } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

export default function CheckoutPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);

  // Campos del cliente
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [shippingNotes, setShippingNotes] = useState("");

  // Boleta de pago
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Estado de envío y redirección
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    return () => {
      if (receiptPreview) {
        URL.revokeObjectURL(receiptPreview);
      }
    };
  }, [receiptPreview]);

  const subtotal = items.reduce(
    (acc, item) => acc + Number(item.product.price) * item.quantity,
    0
  );

  const handleCopyAccount = async (id: string, accountNumber: string) => {
    try {
      await navigator.clipboard.writeText(accountNumber);
      setCopiedId(id);
      toast.success("Número de cuenta copiado");
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error("No se pudo copiar automáticamente");
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const error = validateReceiptFile(file);
    if (error) {
      toast.error(error);
      e.target.value = "";
      return;
    }

    if (receiptPreview) {
      URL.revokeObjectURL(receiptPreview);
    }

    setReceiptFile(file);
    setReceiptPreview(
      file.type.startsWith("image/") ? URL.createObjectURL(file) : null
    );
  };

  const handleRemoveFile = () => {
    if (receiptPreview) {
      URL.revokeObjectURL(receiptPreview);
    }
    setReceiptFile(null);
    setReceiptPreview(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (items.length === 0) {
      toast.error("Tu carrito está vacío.");
      return;
    }

    setIsSubmitting(true);

    try {
      let receiptUrl: string | null = null;

      if (receiptFile) {
        receiptUrl = await uploadPaymentReceipt(receiptFile);
      }

      const result = await createOrder({
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        shippingNotes,
        receiptUrl,
        items: items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      });

      if (!result.success || !result.orderCode) {
        throw new Error(result.error ?? "No se pudo completar tu orden.");
      }

      setIsRedirecting(true);
      clearCart();
      toast.success(`¡Orden ${result.orderCode} registrada con éxito!`);
      router.push(`/orden/${result.orderCode}`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Ocurrió un error inesperado.";
      toast.error(message);
      setIsSubmitting(false);
    }
  };

  if (!mounted || isRedirecting) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-28 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <p className="mt-4 text-sm font-medium text-zinc-600">
          {isRedirecting
            ? "Confirmando tu orden y preparando el resumen..."
            : "Cargando checkout..."}
        </p>
      </div>
    );
  }

if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-24 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-500">
          <ShoppingBag className="h-7 w-7" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-zinc-950">
          No hay productos en tu orden
        </h1>
        <p className="mt-2 text-sm text-zinc-500">
          Agrega al menos un producto al carrito para continuar al checkout.
        </p>
        <Link
          href="/#catalogo"
          className="mt-6 inline-flex h-10 items-center justify-center rounded-full bg-zinc-950 px-6 text-sm font-medium text-white transition-colors hover:bg-blue-600"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Ir al catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Cabecera */}
      <div className="mb-8">
        <Link
          href="/#catalogo"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 hover:text-zinc-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Seguir comprando
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
          Finalizar Orden
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Completa tus datos sin necesidad de crear cuenta. Te contactaremos
          para confirmar tu pago y envío.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-8 lg:grid-cols-12"
      >
        {/* Columna Izquierda: Datos + Cuentas Bancarias + Boleta */}
        <div className="min-w-0 space-y-6 lg:col-span-7">
          {/* Paso 1: Datos de contacto y entrega */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-6">
            <div className="mb-5 flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-950 text-xs font-bold text-white">
                1
              </span>
              <h2 className="text-lg font-semibold text-zinc-950">
                Datos de contacto y entrega
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="customerName">Nombre completo *</Label>
                <Input
                  id="customerName"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ej. Carlos Méndez"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="customerPhone">Teléfono / WhatsApp *</Label>
                <Input
                  id="customerPhone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Ej. 5555-1234"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="customerEmail">Correo electrónico *</Label>
                <Input
                  id="customerEmail"
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="tu@correo.com"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="shippingAddress">
                  Dirección de entrega completa (Zona, Municipio, Departamento)
                  *
                </Label>
                <Textarea
                  id="shippingAddress"
                  required
                  rows={3}
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Ej. 12 calle 4-50 Zona 10, Ciudad de Guatemala"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="shippingNotes">
                  Indicaciones adicionales (opcional)
                </Label>
                <Input
                  id="shippingNotes"
                  value={shippingNotes}
                  onChange={(e) => setShippingNotes(e.target.value)}
                  placeholder="Ej. Entregar después de las 2 PM, portón negro, o datos de NIT"
                />
              </div>
            </div>
          </section>

          {/* Paso 2: Cuentas bancarias y boleta */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-6">
            <div className="mb-2 flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-950 text-xs font-bold text-white">
                2
              </span>
              <h2 className="text-lg font-semibold text-zinc-950">
                Transferencia o depósito bancario
              </h2>
            </div>
            <p className="mb-5 text-sm text-zinc-500">
              Puedes transferir ahora y subir tu boleta para agilizar tu envío,
              o enviar tu orden primero y coordinar el pago cuando te
              contactemos.
            </p>

            {/* Tarjetas de bancos copiables */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {BANK_ACCOUNTS.map((account) => {
                const isCopied = copiedId === account.id;
                return (
                  <div
                    key={account.id}
                    className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-900">
                          <Landmark className="h-3.5 w-3.5 text-blue-600" />
                          {account.bank}
                        </span>
                        <Badge
                          variant="secondary"
                          className="text-[10px] font-medium"
                        >
                          {account.accountType}
                        </Badge>
                      </div>
                      <p className="mt-2 font-mono text-sm font-bold text-zinc-950">
                        {account.accountNumber}
                      </p>
                      <p className="mt-0.5 text-[11px] text-zinc-500">
                        {account.holder}
                      </p>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        handleCopyAccount(account.id, account.accountNumber)
                      }
                      className="mt-3 h-8 w-full text-xs"
                    >
                      {isCopied ? (
                        <>
                          <Check className="mr-1.5 h-3.5 w-3.5 text-emerald-600" />
                          Copiado
                        </>
                      ) : (
                        <>
                          <Copy className="mr-1.5 h-3.5 w-3.5" />
                          Copiar cuenta
                        </>
                      )}
                    </Button>
                  </div>
                );
              })}
            </div>

            <Separator className="my-6" />

            {/* Subida de boleta */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="receipt-upload" className="text-sm font-semibold">
                  Comprobante / Boleta de pago (opcional)
                </Label>
                <span className="text-xs text-zinc-500">
                  JPG, PNG, WEBP o PDF · Máx. 5 MB
                </span>
              </div>

              {!receiptFile ? (
                <label
                  htmlFor="receipt-upload"
                  className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50/70 px-6 py-8 text-center transition-colors hover:border-blue-500 hover:bg-blue-50/30"
                >
                  <UploadCloud className="h-8 w-8 text-blue-600" />
                  <p className="mt-2 text-sm font-medium text-zinc-900">
                    Haz clic para subir tu boleta o captura
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Si prefieres pagar después, puedes dejar este campo vacío
                  </p>
                  <input
                    id="receipt-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              ) : (
                <div className="flex items-center gap-4 rounded-xl border border-zinc-200 bg-zinc-50 p-3.5">
                  {receiptPreview ? (
                    <img
                      src={receiptPreview}
                      alt="Vista previa de boleta"
                      className="h-16 w-16 rounded-lg border border-zinc-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-lg border border-zinc-200 bg-white text-blue-600">
                      <FileText className="h-7 w-7" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-zinc-900">
                      {receiptFile.name}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {(receiptFile.size / 1024 / 1024).toFixed(2)} MB · Listo
                      para subir
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={handleRemoveFile}
                    aria-label="Quitar boleta"
                  >
                    <X className="h-4 w-4 text-zinc-500 hover:text-red-600" />
                  </Button>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Columna Derecha: Resumen del pedido */}
        <aside className="min-w-0 lg:col-span-5">
          <div className="sticky top-28 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-6">
            <h2 className="text-lg font-semibold text-zinc-950">
              Resumen de tu orden
            </h2>

            <ul className="mt-4 divide-y divide-zinc-200">
              {items.map(({ product, quantity }) => (
                <li
                  key={product.id}
                  className="flex items-center gap-3.5 py-3.5 first:pt-0"
                >
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-white">
                    <Image
                      src={product.image_url}
                      alt={product.name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-medium text-zinc-900">
                      {product.name}
                    </p>
                    <p className="text-xs text-zinc-500">
                      Cantidad: {quantity} × {formatGTQ(Number(product.price))}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-zinc-950">
                    {formatGTQ(Number(product.price) * quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <Separator className="my-4" />

            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-zinc-600">
                <span>Subtotal</span>
                <span>{formatGTQ(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-zinc-600">
                <span>Envío</span>
                <span>Por coordinar</span>
              </div>
              <Separator className="my-2" />
              <div className="flex items-center justify-between text-lg font-bold text-zinc-950">
                <span>Total a pagar</span>
                <span>{formatGTQ(subtotal)}</span>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="mt-6 w-full rounded-full bg-blue-600 font-semibold text-white hover:bg-blue-500"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Confirmando orden...
                </>
              ) : (
                "Confirmar orden"
              )}
            </Button>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-zinc-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Al confirmar recibirás un correo con el resumen y te contactaremos
              por WhatsApp.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}