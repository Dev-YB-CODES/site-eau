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
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]">
      <header className="border-b-4 border-laranja lg:border-r-4 lg:border-b-0">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 lg:sticky lg:top-0 lg:max-h-dvh lg:flex-col lg:items-stretch lg:overflow-y-auto lg:py-6">
          <Link href="/painel" aria-label="Início do painel">
            <Logo altura={56} />
          </Link>
          <Menu itens={itens} />
          <div className="hidden border-t border-linha pt-4 text-sm lg:block">
            <p className="font-semibold">{nome}</p>
            <p className="text-grafite">{FUNCOES[funcao]}</p>
          </div>
          <form action={sair} className="max-lg:order-1">
            <button className="min-h-11 text-sm font-semibold underline underline-offset-4">Sair</button>
          </form>
        </div>
      </header>
      <main className="w-full max-w-6xl min-w-0 px-5 py-8 lg:px-10">
        <Suspense fallback={<p className="text-grafite">Carregando…</p>}>{children}</Suspense>
      </main>
    </div>
  );
}
