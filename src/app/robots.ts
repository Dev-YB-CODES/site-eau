import type { MetadataRoute } from "next";
import { enderecoSite, sitePublicado } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  if (!sitePublicado()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/painel", "/cliente", "/entrar", "/convite"] },
    sitemap: `${enderecoSite()}/sitemap.xml`,
  };
}
