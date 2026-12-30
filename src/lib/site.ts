import "server-only";
import { cache } from "react";
import { ler } from "./banco";
import { urlSupabase } from "./supabase/config";
import { supabasePublico } from "./supabase/servidor";
import { hoje } from "./textos";

/** Leituras do site público: só conteúdo publicado (a regra está no banco). */
export const lerServicos = cache(async () => ler(await supabasePublico().from("servicos").select("*").order("ordem").order("titulo")));

const CAMPOS = "id, slug, titulo, tipo, local, area_m2, ano, descricao, link_3d, destaque, atualizado_em, portfolio_imagens(id, caminho, descricao, em_3d, ordem)";
export const lerPortfolio = cache(async () =>
  ler(
    await supabasePublico()
      .from("portfolio")
      .select(CAMPOS)
      .order("destaque", { ascending: false })
      .order("ano", { ascending: false, nullsFirst: false })
      .order("titulo")
      .order("ordem", { referencedTable: "portfolio_imagens" })
      .limit(300),
  ),
);
export type ProjetoPublico = Awaited<ReturnType<typeof lerPortfolio>>[number];

export const lerCursos = cache(async () => {
  const cursos = ler(
    await supabasePublico().from("cursos").select("*, turmas(id, inicio, fim, horario, local, instrutor, vagas)").order("titulo").order("inicio", { referencedTable: "turmas" }),
  );
  return cursos.map((c) => ({ ...c, turmas: c.turmas.filter((t) => t.inicio >= hoje()) }));
});

export const urlImagem = (caminho: string) => `${urlSupabase()}/storage/v1/object/public/portfolio/${caminho}`;
export const enderecoSite = () => process.env.SITE_URL ?? "http://localhost:3000";
/** O site só aparece no Google quando SITE_PUBLICADO=sim. */
export const sitePublicado = () => process.env.SITE_PUBLICADO === "sim";
