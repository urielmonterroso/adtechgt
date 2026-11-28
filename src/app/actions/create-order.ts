"use server";

import { Resend } from "resend";
import { supabaseAdmin } from "@/lib/supabase/admin";
import {
  buildAdminOrderEmail,
  buildCustomerOrderEmail,
} from "@/lib/email/order-templates";
import type { OrderItem } from "@/types/database";

export interface CreateOrderInput {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  shippingNotes?: string;
  receiptUrl?: string | null;
  items: {
    productId: string;
    quantity: number;
  }[];
}

export interface CreateOrderResult {
  success: boolean;
  orderCode?: string;
  error?: string;
}

export async function createOrder(
  input: CreateOrderInput
): Promise<CreateOrderResult> {
  const customerName = input.customerName.trim();
  const customerEmail = input.customerEmail.trim().toLowerCase();
  const customerPhone = input.customerPhone.trim();
  const shippingAddress = input.shippingAddress.trim();
  const shippingNotes = input.shippingNotes?.trim() || null;
  const receiptUrl = input.receiptUrl || null;

  if (!customerName || !customerEmail || !customerPhone || !shippingAddress) {
    return {
      success: false,
      error: "Por favor completa todos los campos obligatorios.",
    };
  }

  if (!input.items || input.items.length === 0) {
    return {
      success: false,
      error: "Tu carrito está vacío.",
    };
  }

  // 1. Obtener los productos reales desde Supabase para calcular el total real
  const productIds = input.items.map((i) => i.productId);
  const { data: dbProducts, error: productsError } = await supabaseAdmin
    .from("products")
    .select("id, name, price, image_url, stock, in_stock")
    .in("id", productIds);

  if (productsError || !dbProducts || dbProducts.length === 0) {
    return {
      success: false,
      error: "No se pudieron validar los productos de tu carrito.",
    };
  }

  const productMap = new Map(dbProducts.map((p) => [p.id, p]));
  const canonicalItems: OrderItem[] = [];
  let calculatedTotal = 0;

  for (const requested of input.items) {
    const product = productMap.get(requested.productId);
    if (!product || !product.in_stock || product.stock <= 0) {
      return {
        success: false,
        error: `Uno de los productos de tu carrito ya no está disponible.`,
      };
    }

    const quantity = Math.max(1, Math.min(requested.quantity, product.stock));
    const unitPrice = Number(product.price);

    canonicalItems.push({
      product_id: product.id,
      name: product.name,
      price: unitPrice,
      quantity,
      image_url: product.image_url,
    });

    calculatedTotal += unitPrice * quantity;
  }

  // 2. Insertar orden en Supabase
  const { data: createdOrder, error: insertError } = await supabaseAdmin
    .from("orders")
    .insert({
      customer_name: customerName,
      customer_email: customerEmail,
      customer_phone: customerPhone,
      shipping_address: shippingAddress,
      shipping_notes: shippingNotes,
      items: canonicalItems,
      total: calculatedTotal,
      receipt_url: receiptUrl,
      status: "pendiente",
    })
    .select("order_code")
    .single();

  if (insertError || !createdOrder) {
    console.error("Error insertando orden en Supabase:", insertError);
    return {
      success: false,
      error: "No se pudo registrar tu orden. Intenta nuevamente.",
    };
  }

  const orderCode = createdOrder.order_code;

  // 3. Enviar notificaciones por correo con Resend
  const resendApiKey = process.env.RESEND_API_KEY;
  const adminEmail = process.env.ADMIN_EMAIL;
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "adtechgt <onboarding@resend.dev>";
  const storeWhatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";

  if (resendApiKey) {
    const resend = new Resend(resendApiKey);
    const emailPayload = {
      orderCode,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      shippingNotes,
      items: canonicalItems,
      total: calculatedTotal,
      receiptUrl,
      storeWhatsapp,
    };

    const emailJobs: Promise<unknown>[] = [];

    if (adminEmail) {
      emailJobs.push(
        resend.emails.send({
          from: fromEmail,
          to: [adminEmail],
          replyTo: customerEmail,
          subject: `Nueva orden ${orderCode} — ${customerName} (${receiptUrl ? "Con boleta" : "Pago pendiente"})`,
          html: buildAdminOrderEmail(emailPayload),
        })
      );
    }

    emailJobs.push(
      resend.emails.send({
        from: fromEmail,
        to: [customerEmail],
        subject: `Confirmación de orden ${orderCode} | adtechgt`,
        html: buildCustomerOrderEmail(emailPayload),
      })
    );

    const results = await Promise.allSettled(emailJobs);
    results.forEach((res, idx) => {
      if (res.status === "rejected") {
        console.error(`Error enviando correo #${idx + 1} con Resend:`, res.reason);
      }
    });
  } else {
    console.warn("RESEND_API_KEY no configurada: se omitió el envío de correos.");
  }

  return {
    success: true,
    orderCode,
  };
}