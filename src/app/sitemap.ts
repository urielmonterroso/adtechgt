import type { MetadataRoute } from "next";
import { supabase } from "@/lib/supabase/client";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
  ];

  try {
    const { data: products } = await supabase
      .from("products")
      .select("slug, created_at");

    const productRoutes: MetadataRoute.Sitemap = (products ?? []).map(
      (product) => ({
        url: `${siteUrl}/producto/${product.slug}`,
        lastModified: new Date(product.created_at),
        changeFrequency: "weekly",
        priority: 0.8,
      })
    );

    return [...staticRoutes, ...productRoutes];
  } catch {
    return staticRoutes;
  }
}