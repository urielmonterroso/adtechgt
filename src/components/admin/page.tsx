import type { Metadata } from "next";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { AdminLogin } from "@/components/admin/admin-login";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import type { Order, Product } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Administración | adtechgt",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();

  if (!authenticated) {
    return <AdminLogin />;
  }

  const [productsRes, ordersRes] = await Promise.all([
    supabaseAdmin
      .from("products")
      .select("*")
      .order("created_at", { ascending: false }),
    supabaseAdmin
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  const products: Product[] = productsRes.data ?? [];
  const orders: Order[] = ordersRes.data ?? [];

  return (
    <AdminDashboard initialProducts={products} initialOrders={orders} />
  );
}