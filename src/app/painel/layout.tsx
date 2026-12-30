import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { sair } from "@/app/entrar/acoes";
import { IconeSair } from "@/components/icones";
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
    <div className="min-h-dvh bg-papel/45 lg:grid lg:grid-cols-[16.5rem_1fr]">
      <header className="border-t-[3px] border-b border-t-laranja border-b-linha bg-white lg:border-r lg:border-b-0 lg:border-r-linha">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 lg:sticky lg:top-0 lg:max-h-dvh lg:flex-col lg:items-stretch lg:overflow-y-auto lg:px-4 lg:py-6">
          <Link href="/painel" aria-label="Início do painel" className="inline-flex min-h-11 items-center transition-opacity hover:opacity-80 lg:border-b lg:border-linha lg:px-2 lg:pb-5">
            <Logo altura={44} />
          </Link>
          <Menu itens={itens} />
          <div className="hidden items-center gap-3 border-t border-linha px-2 pt-5 text-sm lg:mt-auto lg:flex">
            <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center bg-tinta text-xs font-semibold text-white">
              {nome.trim().charAt(0)}
            </span>
            <div className="min-w-0">
              <p className="truncate font-semibold text-tinta">{nome}</p>
              <p className="truncate text-xs text-grafite">{FUNCOES[funcao]}</p>
            </div>
          </div>
          <form action={sair} className="max-lg:order-1 lg:px-2">
            <button className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 border border-linha bg-white px-3.5 text-sm font-medium text-tinta transition-colors duration-150 hover:border-tinta hover:bg-papel lg:w-full">
              <IconeSair className="size-4" />
              Sair
            </button>
          </form>
        </div>
      </header>
      <main className="w-full max-w-6xl min-w-0 px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
        <Suspense fallback={<p className="text-sm text-grafite">Carregando…</p>}>{children}</Suspense>
      </main>
    </div>
  );
}
