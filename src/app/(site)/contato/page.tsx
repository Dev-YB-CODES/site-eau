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
      <Topo titulo="Contato" texto="Pelo WhatsApp a conversa começa mais rápido. Se preferir, escreva por aqui." />
      <div className="mx-auto grid max-w-6xl gap-12 px-5 md:grid-cols-[3fr_2fr]">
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
            Usamos estes dados só para responder você. Veja a <Link href="/privacidade" className="underline">política de privacidade</Link>.
          </p>
        </Formulario>
        <div className="space-y-8 self-start border-l-[10px] border-laranja pl-6">
          <div>
            <h2 className="text-xl font-bold">WhatsApp</h2>
            {empresa.whatsapp.map((w) => (
              <a key={w.url} href={w.url} className="flex min-h-11 items-center text-lg underline underline-offset-4">{w.exibicao}</a>
            ))}
          </div>
          <div>
            <h2 className="text-xl font-bold">Instagram</h2>
            <a href={empresa.instagram.url} className="flex min-h-11 items-center text-lg underline underline-offset-4">{empresa.instagram.usuario}</a>
          </div>
          <div>
            <h2 className="text-xl font-bold">Endereço</h2>
            <address className="mt-2 text-lg not-italic">{empresa.endereco}</address>
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(empresa.endereco)}`} className="flex min-h-11 items-center underline underline-offset-4">Abrir no mapa</a>
          </div>
        </div>
      </div>
    </>
  );
}
