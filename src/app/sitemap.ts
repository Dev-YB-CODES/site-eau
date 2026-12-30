import type { MetadataRoute } from "next";
import { enderecoSite, lerPortfolio, lerServicos } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [servicos, projetos] = await Promise.all([lerServicos(), lerPortfolio()]);
  const base = enderecoSite();
  return [
    ...["", "/servicos", "/projetos", "/treinamentos", "/sobre", "/contato", "/privacidade"].map((p) => ({ url: base + p })),
    ...servicos.map((s) => ({ url: `${base}/servicos/${s.slug}` })),
    ...projetos.map((p) => ({ url: `${base}/projetos/${p.slug}`, lastModified: p.atualizado_em })),
  ];
}
