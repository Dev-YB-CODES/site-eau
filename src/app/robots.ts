import type { MetadataRoute } from "next";
import { enderecoSite, sitePublicado } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // Antes da publicação, o buscador precisa conseguir abrir a página para ler o "noindex"
  // (next.config.ts e layout.tsx). Com "disallow", o endereço ainda poderia aparecer na busca.
  if (!sitePublicado()) return { rules: { userAgent: "*", allow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/painel", "/cliente", "/entrar", "/convite"] },
    sitemap: `${enderecoSite()}/sitemap.xml`,
  };
}
