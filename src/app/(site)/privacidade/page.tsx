import type { Metadata } from "next";
import { empresa } from "@/lib/empresa";
import { Chamada, Topo } from "../blocos";

export const metadata: Metadata = { title: "Privacidade" };

const PARTES: [string, string][] = [
  ["Quais dados recebemos", "No formulário de contato: nome, telefone, e-mail (se você informar), assunto e mensagem. Guardamos também um código calculado a partir do endereço de internet, só para barrar envios em massa. Ele não permite saber quem você é."],
  ["Para que usamos", "Para responder o seu pedido e, se você contratar o escritório, para fazer o projeto, a obra ou o treinamento."],
  ["Quem tem acesso", "A equipe do escritório. Os dados ficam em serviços de hospedagem contratados para manter o site e o sistema no ar. Não vendemos nem cedemos dados para propaganda."],
  ["Cookies", "As páginas públicas não usam cookies de propaganda nem de medição. A área restrita usa apenas os cookies necessários para manter a pessoa conectada."],
  ["Seus direitos", "Você pode pedir para ver, corrigir ou apagar os seus dados. Dados de contratos e projetos podem precisar ser guardados pelo prazo que a lei exige."],
];

export default function Privacidade() {
  return (
    <>
      <Topo etiqueta="LGPD" titulo="Política de privacidade" />
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="divide-y divide-linha border-y border-linha">
          {PARTES.map(([t, p], i) => (
            <section key={t} className="grid gap-3 py-8 md:grid-cols-[4rem_1fr] md:items-baseline">
              <span className="text-xs font-semibold tabular-nums text-grafite">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="max-w-prose">
                <h2 className="text-xl font-semibold tracking-[-0.015em] text-tinta">{t}</h2>
                <p className="mt-2.5 text-[17px] leading-[1.7] text-grafite">{p}</p>
              </div>
            </section>
          ))}
          <section className="grid gap-3 bg-papel/45 px-5 py-8 sm:px-8 md:grid-cols-[4rem_1fr] md:items-baseline">
            <span className="text-xs font-semibold tabular-nums text-grafite">
              {String(PARTES.length + 1).padStart(2, "0")}
            </span>
            <div className="max-w-prose">
              <h2 className="text-xl font-semibold tracking-[-0.015em] text-tinta">Como pedir</h2>
              <p className="mt-2.5 text-[17px] leading-[1.7] text-grafite">
                Fale com {empresa.razaoSocial}, CNPJ {empresa.cnpj}, pelo WhatsApp{" "}
                <a href={empresa.whatsapp[0].url} className="font-semibold text-tinta underline decoration-laranja decoration-2 underline-offset-4">{empresa.whatsapp[0].exibicao}</a> ou no endereço {empresa.endereco}.
              </p>
            </div>
          </section>
        </div>
      </div>
      <Chamada titulo="Dúvidas sobre seus dados? Fale com o escritório." />
    </>
  );
}
