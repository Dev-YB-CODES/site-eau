import type { Metadata } from "next";
import Link from "next/link";
import { AreaTexto, Campo, Formulario, Selecao } from "@/components/formulario";
import { IconeInstagram, IconeMapa, IconeWhatsapp, SetaDiagonal } from "@/components/icones";
import { parametro } from "@/components/tela";
import { empresa } from "@/lib/empresa";
import { ASSUNTO } from "@/lib/textos";
import { Topo } from "../blocos";
import { enviarContato } from "./acoes";

export const metadata: Metadata = { title: "Contato", description: "Fale com a EAU em Barreiras, Bahia: WhatsApp, Instagram, endereço e formulário." };

export default async function Contato({ searchParams }: PageProps<"/contato">) {
  const p = await searchParams;
  const assunto = parametro(p.assunto);
  const curso = parametro(p.curso);
  return (
    <>
      <Topo etiqueta="Atendimento direto" titulo="Contato" texto="Pelo WhatsApp a conversa começa mais rápido. Se preferir, escreva por aqui." />
      <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 md:grid-cols-[1.4fr_1fr] lg:gap-12">
        <div className="border border-linha bg-white p-6 sm:p-10">
          <Formulario acao={enviarContato} botao="Enviar mensagem" limpar>
            <Campo rotulo="Nome" name="nome" required maxLength={120} autoComplete="name" />
            <div className="grid gap-5 sm:grid-cols-2">
              <Campo rotulo="Telefone com DDD" name="telefone" type="tel" required autoComplete="tel-national" />
              <Campo rotulo="E-mail (opcional)" name="email" type="email" autoComplete="email" />
            </div>
            <Selecao rotulo="Assunto" name="assunto" opcoes={ASSUNTO} defaultValue={assunto in ASSUNTO ? assunto : "orcamento"} />
            <AreaTexto rotulo="Mensagem" name="mensagem" rows={6} required maxLength={3000} defaultValue={curso ? `Quero me inscrever no curso ${curso}.` : ""} />
            {/* Armadilha para robôs: pessoas não veem este campo. */}
            <div aria-hidden="true" className="absolute -left-[9999px]">
              <label>Não preencha<input name="site" tabIndex={-1} autoComplete="off" /></label>
            </div>
            <p className="text-sm leading-relaxed text-grafite">
              Usamos estes dados só para responder você. Veja a{" "}
              <Link href="/privacidade" className="-my-3 inline-block py-3 font-semibold text-tinta underline decoration-laranja decoration-2 underline-offset-4">
                política de privacidade
              </Link>.
            </p>
          </Formulario>
        </div>
        <aside className="space-y-7 self-start border-2 border-laranja bg-papel/50 p-7 sm:p-9">
          <div className="border-b border-linha pb-6">
            <h2 className="mb-2 flex items-center gap-2 text-lg font-semibold tracking-[-0.015em] text-tinta">
              <IconeWhatsapp className="size-4 text-grafite" />
              WhatsApp
            </h2>
            {empresa.whatsapp.map((w) => (
              <a key={w.url} href={w.url} className="flex min-h-11 items-center text-[17px] font-semibold text-tinta decoration-laranja decoration-2 underline-offset-4 hover:underline">
                {w.exibicao}
              </a>
            ))}
          </div>
          <div className="border-b border-linha pb-6">
            <h2 className="mb-2 flex items-center gap-2 text-lg font-semibold tracking-[-0.015em] text-tinta">
              <IconeInstagram className="size-4 text-grafite" />
              Instagram
            </h2>
            <a href={empresa.instagram.url} className="flex min-h-11 items-center text-[17px] font-semibold text-tinta decoration-laranja decoration-2 underline-offset-4 hover:underline">
              {empresa.instagram.usuario}
            </a>
          </div>
          <div>
            <h2 className="mb-2 flex items-center gap-2 text-lg font-semibold tracking-[-0.015em] text-tinta">
              <IconeMapa className="size-4 text-grafite" />
              Endereço
            </h2>
            <address className="mt-2 text-[15px] leading-relaxed not-italic text-tinta/90">{empresa.endereco}</address>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(empresa.endereco)}`}
              className="mt-5 inline-flex h-11 items-center gap-2 border border-cinza bg-white px-4 text-sm font-semibold text-tinta transition-colors duration-150 hover:border-tinta hover:bg-tinta hover:text-white"
            >
              Abrir no mapa
              <SetaDiagonal className="size-4" />
            </a>
          </div>
        </aside>
      </div>
    </>
  );
}
