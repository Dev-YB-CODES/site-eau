import type { Metadata } from "next";
import { empresa } from "@/lib/empresa";
import { Chamada, Topo } from "../blocos";

export const metadata: Metadata = { title: "Sobre", description: `Escritório de arquitetura e engenharia em Barreiras, Bahia, desde ${empresa.desde}.` };

export default function Sobre() {
  return (
    <>
      <Topo etiqueta="História e cadastro" titulo={`Um escritório de Barreiras, no trabalho desde ${empresa.desde}.`} />
      <div className="mx-auto grid max-w-6xl gap-10 px-5 md:grid-cols-2">
        <div className="max-w-prose space-y-5 text-lg leading-relaxed">
          <p>A EAU reúne arquitetura, engenharia e treinamentos no mesmo lugar. Foi fundada em {empresa.desde} e, desde então, já fez milhares de projetos.</p>
          <p>Quem procura o escritório resolve com a mesma equipe o projeto, os desenhos técnicos e o acompanhamento da obra.</p>
        </div>
        <div className="self-start border-x-2 border-b-2 border-t-4 border-tinta border-t-laranja bg-papel p-6">
          <h2 className="mb-4 border-b-2 border-tinta pb-2.5 text-lg font-bold tracking-tight">Dados do escritório</h2>
          <dl className="divide-y divide-linha">
            {[["Fundação", String(empresa.desde)], ["Razão social", empresa.razaoSocial], ["CNPJ", empresa.cnpj], ["Endereço", empresa.endereco]].map(([k, v]) => (
              <div key={k} className="grid gap-1 py-3.5 sm:grid-cols-[8.5rem_1fr]">
                <dt className="text-sm text-grafite">{k}</dt>
                <dd className="font-semibold text-tinta">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <Chamada titulo="Venha conversar sobre a sua obra." />
    </>
  );
}
