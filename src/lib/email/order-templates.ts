import { formatGTQ } from "@/lib/format";
import type { OrderItem } from "@/types/database";

interface OrderEmailData {
  orderCode: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  shippingNotes: string | null;
  items: OrderItem[];
  total: number;
  receiptUrl: string | null;
  storeWhatsapp: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatWhatsappNumberGT(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  if (digits.length === 8) return `502${digits}`;
  return digits;
}

function renderItemsRows(items: OrderItem[]): string {
  return items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e4e4e7;font-size:14px;color:#18181b;">
          ${escapeHtml(item.name)}
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #e4e4e7;font-size:14px;color:#52525b;text-align:center;">
          ${item.quantity}
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #e4e4e7;font-size:14px;font-weight:600;color:#18181b;text-align:right;white-space:nowrap;">
          ${formatGTQ(item.price * item.quantity)}
        </td>
      </tr>`
    )
    .join("");
}

/**
 * Correo para el administrador de adtechgt
 */
export function buildAdminOrderEmail(data: OrderEmailData): string {
  const clientWaNumber = formatWhatsappNumberGT(data.customerPhone);
  const waText = encodeURIComponent(
    `Hola ${data.customerName}, te saludamos de adtechgt por tu orden ${data.orderCode} (${formatGTQ(data.total)}).`
  );
  const clientWaUrl = `https://wa.me/${clientWaNumber}?text=${waText}`;

  const receiptBlock = data.receiptUrl
    ? `<div style="margin:20px 0;padding:16px;border-radius:10px;background-color:#ecfdf5;border:1px solid #a7f3d0;">
         <p style="margin:0 0 10px 0;font-size:14px;font-weight:600;color:#065f46;">
           Comprobante / Boleta adjunta por el cliente
         </p>
         <a href="${escapeHtml(data.receiptUrl)}" target="_blank" style="display:inline-block;padding:10px 16px;background-color:#059669;color:#ffffff;text-decoration:none;border-radius:8px;font-size:13px;font-weight:600;">
           Ver boleta de pago
         </a>
       </div>`
    : `<div style="margin:20px 0;padding:16px;border-radius:10px;background-color:#fffbeb;border:1px solid #fde68a;">
         <p style="margin:0;font-size:14px;font-weight:600;color:#92400e;">
           Sin boleta adjunta: el cliente eligió coordinar el pago al ser contactado.
         </p>
       </div>`;

  return `
  <!DOCTYPE html>
  <html lang="es">
  <body style="margin:0;padding:24px;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <div style="max-width:600px;margin:0 auto;background-color:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e4e4e7;">
      <div style="background-color:#09090b;padding:22px 24px;color:#ffffff;">
        <p style="margin:0;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#60a5fa;font-weight:700;">
          adtechgt · Nueva Orden Recibida
        </p>
        <h1 style="margin:6px 0 0 0;font-size:22px;font-weight:700;">
          Pedido ${escapeHtml(data.orderCode)} — ${formatGTQ(data.total)}
        </h1>
      </div>

      <div style="padding:24px;">
        <h2 style="margin:0 0 12px 0;font-size:15px;color:#09090b;">Datos del cliente</h2>
        <table style="width:100%;border-collapse:collapse;margin-bottom:16px;font-size:14px;">
          <tr>
            <td style="padding:6px 0;color:#71717a;width:120px;">Nombre:</td>
            <td style="padding:6px 0;color:#18181b;font-weight:600;">${escapeHtml(data.customerName)}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#71717a;">Teléfono:</td>
            <td style="padding:6px 0;color:#18181b;font-weight:600;">${escapeHtml(data.customerPhone)}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#71717a;">Correo:</td>
            <td style="padding:6px 0;color:#18181b;">${escapeHtml(data.customerEmail)}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#71717a;vertical-align:top;">Dirección:</td>
            <td style="padding:6px 0;color:#18181b;">${escapeHtml(data.shippingAddress)}</td>
          </tr>
          ${
            data.shippingNotes
              ? `<tr>
                  <td style="padding:6px 0;color:#71717a;vertical-align:top;">Notas:</td>
                  <td style="padding:6px 0;color:#18181b;">${escapeHtml(data.shippingNotes)}</td>
                </tr>`
              : ""
          }
        </table>

        <div style="margin-bottom:20px;">
          <a href="${clientWaUrl}" target="_blank" style="display:inline-block;padding:10px 18px;background-color:#2563eb;color:#ffffff;text-decoration:none;border-radius:8px;font-size:13px;font-weight:600;">
            Contactar cliente por WhatsApp
          </a>
        </div>

        ${receiptBlock}

        <h2 style="margin:24px 0 10px 0;font-size:15px;color:#09090b;">Detalle de productos</h2>
        <table style="width:100%;border-collapse:collapse;border:1px solid #e4e4e7;border-radius:8px;">
          <thead>
            <tr style="background-color:#fafafa;">
              <th style="padding:10px 12px;text-align:left;font-size:12px;color:#71717a;text-transform:uppercase;">Producto</th>
              <th style="padding:10px 12px;text-align:center;font-size:12px;color:#71717a;text-transform:uppercase;">Cant.</th>
              <th style="padding:10px 12px;text-align:right;font-size:12px;color:#71717a;text-transform:uppercase;">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${renderItemsRows(data.items)}
          </tbody>
          <tfoot>
            <tr style="background-color:#fafafa;">
              <td colspan="2" style="padding:12px;font-size:15px;font-weight:700;color:#09090b;">Total</td>
              <td style="padding:12px;font-size:15px;font-weight:700;color:#2563eb;text-align:right;">
                ${formatGTQ(data.total)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  </body>
  </html>`;
}

/**
 * Correo de confirmación para el cliente
 */
export function buildCustomerOrderEmail(data: OrderEmailData): string {
  const storeWaText = encodeURIComponent(
    `Hola adtechgt, tengo una consulta sobre mi orden ${data.orderCode}.`
  );
  const storeWaUrl = data.storeWhatsapp
    ? `https://wa.me/${data.storeWhatsapp}?text=${storeWaText}`
    : "";

  const paymentStatusText = data.receiptUrl
    ? "Recibimos tu comprobante de pago. Lo verificaremos en breve y te contactaremos por WhatsApp para coordinar la entrega."
    : "Tu orden quedó registrada. Te contactaremos muy pronto por WhatsApp para coordinar tu transferencia o depósito y el envío.";

  return `
  <!DOCTYPE html>
  <html lang="es">
  <body style="margin:0;padding:24px;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <div style="max-width:600px;margin:0 auto;background-color:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e4e4e7;">
      <div style="background-color:#09090b;padding:24px;color:#ffffff;">
        <p style="margin:0;font-size:13px;font-weight:700;letter-spacing:1px;color:#60a5fa;">
          adtechgt
        </p>
        <h1 style="margin:8px 0 0 0;font-size:22px;font-weight:700;">
          ¡Gracias por tu pedido, ${escapeHtml(data.customerName)}!
        </h1>
        <p style="margin:6px 0 0 0;font-size:14px;color:#a1a1aa;">
          Número de orden: <strong style="color:#ffffff;">${escapeHtml(data.orderCode)}</strong>
        </p>
      </div>

      <div style="padding:24px;">
        <p style="margin:0 0 18px 0;font-size:14px;line-height:1.6;color:#3f3f46;">
          ${paymentStatusText}
        </p>

        <h2 style="margin:0 0 10px 0;font-size:15px;color:#09090b;">Resumen de tu orden</h2>
        <table style="width:100%;border-collapse:collapse;border:1px solid #e4e4e7;">
          <thead>
            <tr style="background-color:#fafafa;">
              <th style="padding:10px 12px;text-align:left;font-size:12px;color:#71717a;text-transform:uppercase;">Producto</th>
              <th style="padding:10px 12px;text-align:center;font-size:12px;color:#71717a;text-transform:uppercase;">Cant.</th>
              <th style="padding:10px 12px;text-align:right;font-size:12px;color:#71717a;text-transform:uppercase;">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${renderItemsRows(data.items)}
          </tbody>
          <tfoot>
            <tr style="background-color:#fafafa;">
              <td colspan="2" style="padding:12px;font-size:15px;font-weight:700;color:#09090b;">Total</td>
              <td style="padding:12px;font-size:15px;font-weight:700;color:#2563eb;text-align:right;">
                ${formatGTQ(data.total)}
              </td>
            </tr>
          </tfoot>
        </table>

        <div style="margin-top:20px;padding:14px;border-radius:10px;background-color:#fafafa;border:1px solid #e4e4e7;font-size:13px;color:#52525b;">
          <strong style="color:#18181b;">Dirección de entrega:</strong><br/>
          ${escapeHtml(data.shippingAddress)}
        </div>

        ${
          storeWaUrl
            ? `<div style="margin-top:22px;text-align:center;">
                 <a href="${storeWaUrl}" target="_blank" style="display:inline-block;padding:11px 20px;background-color:#16a34a;color:#ffffff;text-decoration:none;border-radius:999px;font-size:14px;font-weight:600;">
                   Escribir a adtechgt por WhatsApp
                 </a>
               </div>`
            : ""
        }
      </div>

      <div style="padding:16px 24px;background-color:#fafafa;border-top:1px solid #e4e4e7;text-align:center;font-size:12px;color:#71717a;">
        adtechgt · Tecnología en Guatemala
      </div>
    </div>
  </body>
  </html>`;
}