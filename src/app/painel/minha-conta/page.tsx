import type { Metadata } from "next";
import { Campo, Formulario } from "@/components/formulario";
import { Cabecalho } from "@/components/tela";
import { AREAS, FUNCOES, PERMISSOES, TEXTO_NIVEL, type Area } from "@/lib/permissoes";
import { exigirPerfil } from "@/lib/sessao";
import { formatarTelefone } from "@/lib/validacao";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import { AtivarDuasEtapas } from "./duas-etapas";
import { salvarContato, trocarSenha } from "./acoes";

export const metadata: Metadata = { title: "Minha conta" };

export default async function MinhaConta({ searchParams }: PageProps<"/painel/minha-conta">) {
  const [perfil, { senha }] = await Promise.all([exigirPerfil(), searchParams]);
  const { data: fatores } = await (await supabaseDaSessao()).auth.mfa.listFactors();
  return (
    <div className="space-y-8">
      <Cabecalho titulo="Minha conta" />
      {senha === "recusada" && (
        <p className="border border-linha border-l-[3px] border-l-erro bg-papel/60 px-4 py-3 text-sm font-medium text-erro">
          A senha escolhida não foi aceita. Crie outra abaixo antes de sair.
        </p>
      )}
      <div className="grid max-w-4xl gap-6 md:grid-cols-2">
        <section className="border border-linha border-t-2 border-t-tinta/30 bg-white p-6">
          <h2 className="mb-5 border-b border-linha pb-3 text-lg font-semibold tracking-[-0.015em] text-tinta">Contato</h2>
          <Formulario acao={salvarContato} botao="Salvar contato">
            <Campo rotulo="Nome completo" name="nome" defaultValue={perfil.nome} required maxLength={120} autoComplete="name" />
            <Campo rotulo="Telefone com DDD" name="telefone" type="tel" defaultValue={formatarTelefone(perfil.telefone)} autoComplete="tel-national" />
          </Formulario>
        </section>
        <section className="border border-linha border-t-2 border-t-tinta/30 bg-white p-6">
          <h2 className="mb-5 border-b border-linha pb-3 text-lg font-semibold tracking-[-0.015em] text-tinta">Senha</h2>
          <Formulario acao={trocarSenha} botao="Trocar senha">
            <Campo rotulo="Nova senha" name="senha" type="password" required minLength={10} autoComplete="new-password" ajuda="Pelo menos 10 caracteres. Outros aparelhos serão desconectados." />
            <Campo rotulo="Repita a senha" name="confirmacao" type="password" required autoComplete="new-password" />
          </Formulario>
        </section>
        <section className="border border-linha border-t-2 border-t-laranja bg-white p-6">
          <h2 className="mb-5 border-b border-linha pb-3 text-lg font-semibold tracking-[-0.015em] text-tinta">Verificação em duas etapas</h2>
          {fatores?.totp.length ? (
            <p className="text-sm leading-relaxed text-grafite">Ativa. O painel pede o código do celular a cada novo login. Se trocar de aparelho, peça a um administrador para remover e ative de novo.</p>
          ) : (
            <AtivarDuasEtapas />
          )}
        </section>
        <section className="border border-linha border-t-2 border-t-tinta/30 bg-white p-6">
          <h2 className="mb-5 border-b border-linha pb-3 text-lg font-semibold tracking-[-0.015em] text-tinta">Seu acesso como {FUNCOES[perfil.funcao].toLowerCase()}</h2>
          <dl className="divide-y divide-linha border-t border-linha">
            {(Object.keys(AREAS) as Area[]).map((area) => (
              <div key={area} className="flex justify-between gap-6 py-3 text-sm">
                <dt className="font-semibold text-tinta">{AREAS[area]}</dt>
                <dd className="text-grafite">{TEXTO_NIVEL[PERMISSOES[perfil.funcao][area]]}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
