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
      <div className="mx-auto max-w-6xl px-5">
        <div className="divide-y divide-linha border-2 border-tinta bg-white text-lg">
          {PARTES.map(([t, p], i) => (
            <section key={t} className="grid gap-3 p-6 sm:p-8 md:grid-cols-[5rem_1fr] md:items-baseline">
              <span className="inline-block border-l-4 border-laranja pl-2 text-sm font-bold tabular-nums text-grafite">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="max-w-prose">
                <h2 className="text-xl font-bold tracking-tight">{t}</h2>
                <p className="mt-2 leading-relaxed text-grafite">{p}</p>
              </div>
            </section>
          ))}
          <section className="grid gap-3 bg-papel p-6 sm:p-8 md:grid-cols-[5rem_1fr] md:items-baseline">
            <span className="inline-block border-l-4 border-laranja pl-2 text-sm font-bold tabular-nums text-grafite">
              {String(PARTES.length + 1).padStart(2, "0")}
            </span>
            <div className="max-w-prose">
              <h2 className="text-xl font-bold tracking-tight">Como pedir</h2>
              <p className="mt-2 leading-relaxed text-grafite">
                Fale com {empresa.razaoSocial}, CNPJ {empresa.cnpj}, pelo WhatsApp{" "}
                <a href={empresa.whatsapp[0].url} className="font-semibold text-tinta underline underline-offset-4">{empresa.whatsapp[0].exibicao}</a> ou no endereço {empresa.endereco}.
              </p>
            </div>
          </section>
        </div>
      </div>
      <Chamada titulo="Dúvidas sobre seus dados? Fale com o escritório." />
    </>
  );
}
