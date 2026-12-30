import type { Metadata } from "next";
import { empresa } from "@/lib/empresa";
import { Chamada, Topo } from "../blocos";

export const metadata: Metadata = { title: "Sobre", description: `Escritório de arquitetura e engenharia em Barreiras, Bahia, desde ${empresa.desde}.` };

export default function Sobre() {
  return (
    <>
      <Topo etiqueta="História e cadastro" titulo={`Um escritório de Barreiras, no trabalho desde ${empresa.desde}.`} />
      <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 md:grid-cols-2">
        <div className="max-w-prose space-y-5 text-[17px] leading-[1.7] text-tinta/90">
          <p>A EAU reúne arquitetura, engenharia e treinamentos no mesmo lugar. Foi fundada em {empresa.desde} e, desde então, já fez milhares de projetos.</p>
          <p>Quem procura o escritório resolve com a mesma equipe o projeto, os desenhos técnicos e o acompanhamento da obra.</p>
        </div>
        <div className="self-start border border-linha border-t-[3px] border-t-laranja bg-papel/45 p-7 sm:p-8">
          <h2 className="mb-4 border-b border-linha pb-3 text-lg font-semibold tracking-[-0.015em] text-tinta">Dados do escritório</h2>
          <dl className="divide-y divide-linha">
            {[["Fundação", String(empresa.desde)], ["Razão social", empresa.razaoSocial], ["CNPJ", empresa.cnpj], ["Endereço", empresa.endereco]].map(([k, v]) => (
              <div key={k} className="grid gap-1 py-4 sm:grid-cols-[8.5rem_1fr]">
                <dt className="text-sm text-grafite">{k}</dt>
                <dd className="text-[15px] font-semibold text-tinta">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <Chamada titulo="Venha conversar sobre a sua obra." />
    </>
  );
}
