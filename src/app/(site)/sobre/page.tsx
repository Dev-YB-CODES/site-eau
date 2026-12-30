import type { Metadata } from "next";
import { empresa } from "@/lib/empresa";
import { Chamada, Topo } from "../blocos";

export const metadata: Metadata = { title: "Sobre", description: `Escritório de arquitetura e engenharia em Barreiras, Bahia, desde ${empresa.desde}.` };

export default function Sobre() {
  return (
    <>
      <Topo titulo={`Um escritório de Barreiras, no trabalho desde ${empresa.desde}.`} />
      <div className="mx-auto grid max-w-6xl gap-10 px-5 md:grid-cols-2">
        <div className="max-w-prose space-y-4 text-lg">
          <p>A EAU reúne arquitetura, engenharia e treinamentos no mesmo lugar. Foi fundada em {empresa.desde} e, desde então, já fez milhares de projetos.</p>
          <p>Quem procura o escritório resolve com a mesma equipe o projeto, os desenhos técnicos e o acompanhamento da obra.</p>
        </div>
        <dl className="border-t border-tinta">
          {[["Fundação", String(empresa.desde)], ["Razão social", empresa.razaoSocial], ["CNPJ", empresa.cnpj], ["Endereço", empresa.endereco]].map(([k, v]) => (
            <div key={k} className="grid gap-1 border-b border-linha py-4 sm:grid-cols-[9rem_1fr]">
              <dt className="text-grafite">{k}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <Chamada titulo="Venha conversar sobre a sua obra." />
    </>
  );
}
