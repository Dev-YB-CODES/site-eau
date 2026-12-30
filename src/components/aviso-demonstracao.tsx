import { sitePublicado } from "@/lib/site";

/** Faixa no topo de todas as páginas até SITE_PUBLICADO=sim. Não aparece em `npm run dev`. */
export function AvisoDemonstracao() {
  if (sitePublicado() || process.env.NODE_ENV !== "production") return null;
  return (
    <p role="note" className="bg-black px-5 py-2 text-center text-sm font-medium text-white print:hidden">
      Versão de demonstração, em avaliação pela EAU. Não envie dados reais.
    </p>
  );
}
