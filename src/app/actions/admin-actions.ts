"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/admin";
import {
  clearAdminSession,
  createAdminSession,
  isAdminAuthenticated,
  verifyAdminPassword,
} from "@/lib/admin-auth";
import type { OrderStatus } from "@/types/database";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const VALID_ORDER_STATUSES: OrderStatus[] = [
  "pendiente",
  "verificado",
  "enviado",
  "completado",
  "cancelado",
];

function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function loginAdmin(password: string) {
  if (!process.env.ADMIN_PASSWORD) {
    return {
      success: false,
      error: "Falta configurar ADMIN_PASSWORD en las variables de entorno.",
    };
  }

  if (!verifyAdminPassword(password.trim())) {
    return { success: false, error: "Contraseña incorrecta." };
  }

  await createAdminSession();
  revalidatePath("/admin");
  return { success: true };
}

export async function logoutAdmin() {
  await clearAdminSession();
  revalidatePath("/admin");
  return { success: true };
}

export async function saveProduct(formData: FormData) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return { success: false, error: "Sesión expirada. Vuelve a iniciar sesión." };
  }

  const productId = String(formData.get("id") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const brand = String(formData.get("brand") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const price = Number(formData.get("price"));
  const rawCompareAt = String(formData.get("compare_at_price") ?? "").trim();
  const compareAtPrice =
    rawCompareAt && Number(rawCompareAt) > price ? Number(rawCompareAt) : null;
  const stock = Math.max(0, Math.floor(Number(formData.get("stock") ?? 0)));
  const inStock = formData.get("in_stock") === "true" && stock > 0;
  const isFeatured = formData.get("is_featured") === "true";

  if (!name || !brand || !category || Number.isNaN(price) || price <= 0) {
    return {
      success: false,
      error: "Completa nombre, marca, categoría y un precio válido mayor a 0.",
    };
  }

  // Parsear especificaciones técnicas (JSON)
  let specs: Record<string, string> = {};
  const rawSpecs = String(formData.get("specs") ?? "{}");
  try {
    const parsed = JSON.parse(rawSpecs);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      specs = parsed;
    }
  } catch {
    return { success: false, error: "Formato de especificaciones inválido." };
  }

  // Imagen: archivo subido o URL existente
  let imageUrl = String(formData.get("image_url") ?? "").trim();
  const imageFile = formData.get("image_file");

  if (imageFile instanceof File && imageFile.size > 0) {
    if (!ALLOWED_IMAGE_TYPES.includes(imageFile.type)) {
      return {
        success: false,
        error: "La imagen debe ser JPG, PNG o WEBP.",
      };
    }

    if (imageFile.size > MAX_IMAGE_SIZE_BYTES) {
      return {
        success: false,
        error: "La imagen supera el límite de 5 MB.",
      };
    }

    const ext = imageFile.name.split(".").pop()?.toLowerCase() || "jpg";
    const filePath = `productos/${slugify(name) || "producto"}-${Date.now()}.${ext}`;
    const arrayBuffer = await imageFile.arrayBuffer();

    const { error: uploadError } = await supabaseAdmin.storage
      .from("product-images")
      .upload(filePath, Buffer.from(arrayBuffer), {
        contentType: imageFile.type,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      return {
        success: false,
        error: `No se pudo subir la imagen: ${uploadError.message}`,
      };
    }

    const { data: publicData } = supabaseAdmin.storage
      .from("product-images")
      .getPublicUrl(filePath);

    imageUrl = publicData.publicUrl;
  }

  if (!imageUrl) {
    return {
      success: false,
      error: "Sube una imagen del producto o pega una URL válida.",
    };
  }

  if (productId) {
    // Actualizar producto existente
    const { data, error } = await supabaseAdmin
      .from("products")
      .update({
        name,
        brand,
        category,
        description,
        price,
        compare_at_price: compareAtPrice,
        image_url: imageUrl,
        specs,
        stock,
        in_stock: inStock,
        is_featured: isFeatured,
      })
      .eq("id", productId)
      .select("*")
      .single();

    if (error || !data) {
      return {
        success: false,
        error: `Error al actualizar el producto: ${error?.message ?? "desconocido"}`,
      };
    }

    revalidatePath("/");
    revalidatePath(`/producto/${data.slug}`);
    revalidatePath("/admin");

    return { success: true, product: data };
  }

  // Crear producto nuevo con slug único
  const baseSlug = slugify(name) || `producto-${Date.now()}`;
  const uniqueSlug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;

  const { data, error } = await supabaseAdmin
    .from("products")
    .insert({
      name,
      slug: uniqueSlug,
      brand,
      category,
      description,
      price,
      compare_at_price: compareAtPrice,
      image_url: imageUrl,
      specs,
      stock,
      in_stock: inStock,
      is_featured: isFeatured,
    })
    .select("*")
    .single();

  if (error || !data) {
    return {
      success: false,
      error: `Error al crear el producto: ${error?.message ?? "desconocido"}`,
    };
  }

  revalidatePath("/");
  revalidatePath("/admin");

  return { success: true, product: data };
}

export async function toggleProductStock(productId: string, inStock: boolean) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return { success: false, error: "No autorizado." };
  }

  const { data, error } = await supabaseAdmin
    .from("products")
    .update({ in_stock: inStock })
    .eq("id", productId)
    .select("slug")
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/");
  if (data?.slug) revalidatePath(`/producto/${data.slug}`);
  revalidatePath("/admin");

  return { success: true };
}

export async function deleteProduct(productId: string) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return { success: false, error: "No autorizado." };
  }

  const { error } = await supabaseAdmin
    .from("products")
    .delete()
    .eq("id", productId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/admin");

  return { success: true };
}

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return { success: false, error: "No autorizado." };
  }

  if (!VALID_ORDER_STATUSES.includes(status)) {
    return { success: false, error: "Estado de orden inválido." };
  }

  const { error } = await supabaseAdmin
    .from("orders")
    .update({ status })
    .eq("id", orderId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin");
  return { success: true };
}