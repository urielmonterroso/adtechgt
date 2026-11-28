import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileCheck2,
  MessageCircle,
} from "lucide-react";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { formatGTQ } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { OrderItem } from "@/types/database";

export const dynamic = "force-dynamic";

interface OrderConfirmationPageProps {
  params: Promise<{ code: string }>;
}

export default async function OrderConfirmationPage({
  params,
}: OrderConfirmationPageProps) {
  const { code } = await params;

  const { data: order } = await supabaseAdmin
    .from("orders")
    .select("order_code, items, total, receipt_url, status, created_at")
    .eq("order_code", decodeURIComponent(code))
    .single();

  if (!order) {
    notFound();
  }

  const items = (order.items ?? []) as OrderItem[];
  const total = Number(order.total);
  const hasReceipt = Boolean(order.receipt_url);

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
  const whatsappText = encodeURIComponent(
    hasReceipt
      ? `Hola adtechgt, acabo de realizar la orden ${order.order_code} por ${formatGTQ(total)} y ya adjunté mi boleta de pago.`
      : `Hola adtechgt, acabo de realizar la orden ${order.order_code} por ${formatGTQ(total)}. Quedo atento para coordinar el pago y envío.`
  );

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
        {/* Cabecera de éxito */}
        <div className="bg-zinc-950 px-6 py-8 text-center text-white">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <p className="mt-4 font-mono text-xs uppercase tracking-widest text-blue-400">
            Orden confirmada
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Pedido {order.order_code}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-zinc-400">
            Enviamos un correo con el resumen de tu pedido. Muy pronto nos
            pondremos en contacto contigo para confirmar tu entrega.
          </p>
        </div>

        <div className="p-6 sm:p-8">
          {/* Estado de pago / boleta */}
          {hasReceipt ? (
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <FileCheck2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p className="font-semibold">Boleta de pago recibida</p>
                <p className="mt-0.5 text-xs text-emerald-800">
                  Verificaremos tu comprobante y te avisaremos por WhatsApp en
                  cuanto tu envío salga en ruta.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div>
                <p className="font-semibold">Pago pendiente de coordinar</p>
                <p className="mt-0.5 text-xs text-amber-800">
                  Te escribiremos por WhatsApp con las instrucciones para
                  completar tu transferencia o depósito. Si prefieres agilizar,
                  escríbenos ahora usando el botón de abajo.
                </p>
              </div>
            </div>
          )}

          {/* Productos de la orden */}
          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
                Detalle del pedido
              </h2>
              <Badge variant="secondary" className="capitalize">
                {order.status}
              </Badge>
            </div>

            <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 px-4">
              {items.map((item) => (
                <li
                  key={item.product_id}
                  className="flex items-center gap-3.5 py-3.5"
                >
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50">
                    <Image
                      src={item.image_url}
                      alt={item.name}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-zinc-900">
                      {item.name}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {item.quantity} × {formatGTQ(item.price)}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-zinc-950">
                    {formatGTQ(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <Separator className="my-5" />

            <div className="flex items-center justify-between text-lg font-bold text-zinc-950">
              <span>Total</span>
              <span className="text-blue-600">{formatGTQ(total)}</span>
            </div>
          </div>

          {/* Botones de acción */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {whatsappNumber && (
              <a
                href={`https://wa.me/${whatsappNumber}?text=${whatsappText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 flex-1 items-center justify-center rounded-full bg-emerald-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-emerald-500"
              >
                <MessageCircle className="mr-2 h-4 w-4" />
                Avisar por WhatsApp
              </a>
            )}

            <Link
              href="/#catalogo"
              className="inline-flex h-11 flex-1 items-center justify-center rounded-full border border-zinc-200 bg-white px-6 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-100"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver a la tienda
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}