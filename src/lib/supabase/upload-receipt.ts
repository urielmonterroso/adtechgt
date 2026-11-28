import { supabase } from "@/lib/supabase/client";

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateReceiptFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return "Formato no permitido. Sube una imagen (JPG, PNG, WEBP) o un PDF.";
  }

  if (file.size > MAX_SIZE_BYTES) {
    return "El archivo supera el límite de 5 MB.";
  }

  return null;
}

export async function uploadPaymentReceipt(file: File): Promise<string> {
  const validationError = validateReceiptFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const filePath = `boletas/receipt-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("payment-receipts")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    throw new Error(`No se pudo subir la boleta: ${uploadError.message}`);
  }

  const { data } = supabase.storage
    .from("payment-receipts")
    .getPublicUrl(filePath);

  return data.publicUrl;
}