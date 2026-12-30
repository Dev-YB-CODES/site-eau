import type { Metadata } from "next";
import Link from "next/link";
import { AreaTexto, Campo, Formulario, Selecao } from "@/components/formulario";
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
      <div className="mx-auto grid max-w-6xl gap-10 px-5 md:grid-cols-[3fr_2fr]">
        <div className="border-2 border-tinta bg-white p-6 sm:p-8">
          <Formulario acao={enviarContato} botao="Enviar mensagem" limpar>
            <Campo rotulo="Nome" name="nome" required maxLength={120} autoComplete="name" />
            <div className="grid gap-5 sm:grid-cols-2">
              <Campo rotulo="Telefone com DDD" name="telefone" type="tel" required autoComplete="tel-national" />
              <Campo rotulo="E-mail (opcional)" name="email" type="email" autoComplete="email" />
            </div>
            <Selecao rotulo="Assunto" name="assunto" opcoes={ASSUNTO} defaultValue={assunto in ASSUNTO ? assunto : "orcamento"} />
            <AreaTexto rotulo="Mensagem" name="mensagem" rows={6} required maxLength={3000} defaultValue={curso ? `Quero me inscrever no curso ${curso}.` : ""} />
            {/* Armadilha para robôs: pessoas não veem este campo. */}
            <div aria-hidden className="absolute -left-[9999px]">
              <label>Não preencha<input name="site" tabIndex={-1} autoComplete="off" /></label>
            </div>
            <p className="text-sm text-grafite">
              Usamos estes dados só para responder você. Veja a <Link href="/privacidade" className="inline-flex min-h-11 items-center font-semibold text-tinta underline underline-offset-4">política de privacidade</Link>.
            </p>
          </Formulario>
        </div>
        <aside className="self-start border-2 border-tinta bg-white p-1.5">
          <div className="space-y-6 border-[6px] border-laranja bg-papel p-6">
            <div className="border-b border-tinta pb-4">
              <h2 className="text-xl font-bold tracking-tight">WhatsApp</h2>
              {empresa.whatsapp.map((w) => (
                <a key={w.url} href={w.url} className="flex min-h-11 items-center text-lg font-semibold decoration-laranja decoration-2 underline-offset-4 hover:underline">{w.exibicao}</a>
              ))}
            </div>
            <div className="border-b border-tinta pb-4">
              <h2 className="text-xl font-bold tracking-tight">Instagram</h2>
              <a href={empresa.instagram.url} className="flex min-h-11 items-center text-lg font-semibold decoration-laranja decoration-2 underline-offset-4 hover:underline">{empresa.instagram.usuario}</a>
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">Endereço</h2>
              <address className="mt-2 text-lg leading-relaxed not-italic">{empresa.endereco}</address>
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(empresa.endereco)}`} className="mt-2 inline-flex min-h-11 items-center border border-tinta bg-white px-4 text-sm font-bold text-tinta transition-colors hover:bg-laranja">
                Abrir no mapa
              </a>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
