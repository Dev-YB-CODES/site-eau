import type { Metadata } from "next";
import { BotaoLink } from "@/components/tela";
import { empresa } from "@/lib/empresa";
import { lerPortfolio } from "@/lib/site";
import { Chamada, GradeProjetos, Topo } from "../blocos";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Projetos", description: "Projetos de arquitetura e engenharia da EAU, em Barreiras, Bahia." };

export default async function Projetos() {
  const projetos = await lerPortfolio();
  return (
    <>
      <Topo titulo="Projetos" texto={projetos.length ? "Alguns dos trabalhos do escritório." : undefined} />
      <div className="mx-auto max-w-6xl px-5">
        {projetos.length ? (
          <GradeProjetos projetos={projetos} />
        ) : (
          <div className="max-w-prose space-y-5 text-lg">
            <p>Estamos preparando esta página com fotos e imagens em 3D dos trabalhos do escritório. Enquanto isso, você pode acompanhar a EAU pelo Instagram.</p>
            <BotaoLink href={empresa.instagram.url} tipo="secundario" externo>Abrir o Instagram {empresa.instagram.usuario}</BotaoLink>
          </div>
        )}
      </div>
      <Chamada titulo="Tem uma obra em mente? Fale com o escritório." />
    </>
  );
}
