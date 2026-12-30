import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { sair } from "@/app/entrar/acoes";
import { Logo } from "@/components/porta";
import { atendeClientes, ehAdministrador, ehEscritorio, FUNCOES } from "@/lib/permissoes";
import { exigirPerfil } from "@/lib/sessao";
import { Menu } from "./menu";

export const metadata: Metadata = { title: { default: "Painel", template: "%s | Painel EAU" }, robots: { index: false, follow: false } };

export default async function PainelLayout({ children }: LayoutProps<"/painel">) {
  const { nome, funcao } = await exigirPerfil();
  const itens: [string, string][] = [
    ["/painel", "Início"],
    ...(atendeClientes(funcao) ? ([["/painel/contatos", "Contatos do site"]] as [string, string][]) : []),
    ["/painel/clientes", "Clientes"],
    ["/painel/projetos", "Projetos"],
    ["/painel/tarefas", "Tarefas"],
    ...(ehEscritorio(funcao) ? ([["/painel/propostas", "Propostas"], ["/painel/financeiro", "Financeiro"]] as [string, string][]) : []),
    ...(atendeClientes(funcao) ? ([["/painel/treinamentos", "Treinamentos"], ["/painel/site", "Conteúdo do site"]] as [string, string][]) : []),
    ["/painel/equipe", "Equipe"],
    ...(ehAdministrador(funcao) ? ([["/painel/configuracoes", "Configurações"]] as [string, string][]) : []),
    ["/painel/minha-conta", "Minha conta"],
  ];
  return (
    <div className="min-h-dvh bg-papel/35 lg:grid lg:grid-cols-[16rem_1fr]">
      <header className="border-t-4 border-b-2 border-t-laranja border-b-tinta bg-white lg:border-r-2 lg:border-b-0 lg:border-r-tinta">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 lg:sticky lg:top-0 lg:max-h-dvh lg:flex-col lg:items-stretch lg:overflow-y-auto lg:py-6">
          <Link href="/painel" aria-label="Início do painel" className="inline-flex min-h-11 items-center lg:border-b lg:border-linha lg:pb-4">
            <Logo altura={52} />
          </Link>
          <Menu itens={itens} />
          <div className="hidden border-t-2 border-tinta pt-4 text-sm lg:block">
            <p className="font-bold text-tinta">{nome}</p>
            <p className="text-grafite">{FUNCOES[funcao]}</p>
          </div>
          <form action={sair} className="max-lg:order-1">
            <button className="inline-flex min-h-11 cursor-pointer items-center border border-tinta bg-white px-3.5 text-sm font-semibold text-tinta transition-colors hover:bg-papel lg:w-full lg:justify-center">
              Sair
            </button>
          </form>
        </div>
      </header>
      <main className="w-full max-w-6xl min-w-0 px-5 py-8 lg:px-10">
        <Suspense fallback={<p className="text-grafite">Carregando…</p>}>{children}</Suspense>
      </main>
    </div>
  );
}
