import type { Metadata } from "next";
import { empresa } from "@/lib/empresa";
import { Topo } from "../blocos";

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
      <Topo titulo="Política de privacidade" />
      <div className="mx-auto max-w-6xl space-y-8 px-5 text-lg">
        {PARTES.map(([t, p]) => (
          <section key={t} className="max-w-prose">
            <h2 className="text-xl font-bold">{t}</h2>
            <p className="mt-2">{p}</p>
          </section>
        ))}
        <section className="max-w-prose">
          <h2 className="text-xl font-bold">Como pedir</h2>
          <p className="mt-2">
            Fale com {empresa.razaoSocial}, CNPJ {empresa.cnpj}, pelo WhatsApp{" "}
            <a href={empresa.whatsapp[0].url} className="underline">{empresa.whatsapp[0].exibicao}</a> ou no endereço {empresa.endereco}.
          </p>
        </section>
      </div>
    </>
  );
}
