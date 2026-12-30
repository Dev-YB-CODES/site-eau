import type { Metadata } from "next";
import { Campo, Formulario, Selecao } from "@/components/formulario";
import { FUNCOES, podeGerenciarEquipe } from "@/lib/permissoes";
import { exigirPerfil } from "@/lib/sessao";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import type { Perfil } from "@/lib/supabase/tipos";
import { formatarTelefone } from "@/lib/validacao";
import { alterarAcesso, convidar, gerarLink, removerDuasEtapas, salvarFuncao } from "./acoes";

export const metadata: Metadata = { title: "Equipe" };

export default async function Equipe() {
  const eu = await exigirPerfil();
  const supabase = await supabaseDaSessao();
  const { data: equipe, error } = await supabase
    .from("perfis")
    .select("*")
    .order("ativo", { ascending: false })
    .order("nome");
  if (error) throw new Error(`Falha ao ler a equipe: ${error.message}`);
  const gerencia = podeGerenciarEquipe(eu.funcao);

  return (
    <div className="grid gap-10 xl:grid-cols-[1fr_22rem]">
      <section>
        <h1 className="text-3xl font-bold">Equipe</h1>
        <ul className="mt-6 border-t border-linha">
          {equipe.map((p) => (
            <li key={p.id} className="border-b border-linha py-4">
              <Pessoa p={p} />
              {gerencia && <Gerenciar p={p} souEu={p.id === eu.id} />}
            </li>
          ))}
        </ul>
      </section>
      {gerencia && (
        <section aria-labelledby="convidar" className="self-start border-t-4 border-laranja bg-papel p-6">
          <h2 id="convidar" className="mb-5 text-xl font-bold">
            Convidar pessoa
          </h2>
          <Formulario acao={convidar} botao="Criar convite">
            <Campo rotulo="Nome completo" name="nome" id="novo-nome" required maxLength={120} autoComplete="off" />
            <Campo rotulo="E-mail" name="email" id="novo-email" type="email" required autoComplete="off" />
            <Campo rotulo="Telefone com DDD" name="telefone" id="novo-telefone" type="tel" autoComplete="off" />
            <Selecao rotulo="Função" name="funcao" id="nova-funcao" opcoes={FUNCOES} defaultValue="projetista" />
            <Campo rotulo="CREA ou CAU" name="registro_profissional" id="novo-registro" maxLength={40} ajuda="Só para quem assina projetos." />
          </Formulario>
        </section>
      )}
    </div>
  );
}

function Pessoa({ p }: { p: Perfil }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
      <div className="min-w-0">
        <p className="text-lg font-semibold">{p.nome}</p>
        <p className="text-sm break-words text-grafite">
          {[p.email, formatarTelefone(p.telefone), p.registro_profissional].filter(Boolean).join(" · ")}
        </p>
      </div>
      <p className="font-medium">
        {FUNCOES[p.funcao]}
        {!p.ativo && <span className="ml-2 bg-tinta px-2 py-0.5 text-sm text-white">Sem acesso</span>}
      </p>
    </div>
  );
}

function Gerenciar({ p, souEu }: { p: Perfil; souEu: boolean }) {
  return (
    <details className="mt-2">
      <summary className="inline-block cursor-pointer py-2 text-sm font-semibold underline underline-offset-4">
        Gerenciar <span className="sr-only">{p.nome}</span>
      </summary>
      <div className="mt-3 grid gap-8 bg-papel p-5 sm:grid-cols-2">
        <Formulario acao={salvarFuncao.bind(null, p.id)} botao="Salvar função" tipoBotao="secundario">
          <Selecao rotulo="Função" name="funcao" id={`funcao-${p.id}`} opcoes={FUNCOES} defaultValue={p.funcao} />
          <Campo
            rotulo="CREA ou CAU"
            name="registro_profissional"
            id={`registro-${p.id}`}
            maxLength={40}
            defaultValue={p.registro_profissional ?? ""}
          />
        </Formulario>
        <div className="space-y-6">
          {p.ativo && !souEu && (
            <Formulario acao={gerarLink.bind(null, p.id)} botao="Gerar link de senha" tipoBotao="secundario">
              <p className="text-sm">Para quem perdeu o convite ou esqueceu a senha.</p>
            </Formulario>
          )}
          {p.ativo && !souEu && (
            <Formulario acao={removerDuasEtapas.bind(null, p.id)} botao="Remover duas etapas" tipoBotao="secundario">
              <p className="text-sm">Para quem perdeu o celular que gera o código.</p>
            </Formulario>
          )}
          {!souEu && (
            <Formulario
              acao={alterarAcesso.bind(null, p.id, !p.ativo)}
              botao={p.ativo ? "Desativar acesso" : "Reativar acesso"}
              tipoBotao="secundario"
            >
              <p className="text-sm">
                {p.ativo ? "A pessoa sai do painel na hora. O histórico dela fica guardado." : "A pessoa volta a entrar com a mesma senha."}
              </p>
            </Formulario>
          )}
        </div>
      </div>
    </details>
  );
}
