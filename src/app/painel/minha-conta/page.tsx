import type { Metadata } from "next";
import { Campo, Formulario } from "@/components/formulario";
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
      <h1 className="text-3xl font-bold">Minha conta</h1>
      {senha === "recusada" && (
        <p className="border-l-4 border-erro pl-3 font-medium text-erro">
          A senha escolhida não foi aceita. Crie outra abaixo antes de sair.
        </p>
      )}
      <div className="grid max-w-4xl gap-10 md:grid-cols-2">
        <section>
          <h2 className="mb-5 text-xl font-bold">Contato</h2>
          <Formulario acao={salvarContato} botao="Salvar contato">
            <Campo rotulo="Nome completo" name="nome" defaultValue={perfil.nome} required maxLength={120} autoComplete="name" />
            <Campo rotulo="Telefone com DDD" name="telefone" type="tel" defaultValue={formatarTelefone(perfil.telefone)} autoComplete="tel-national" />
          </Formulario>
        </section>
        <section>
          <h2 className="mb-5 text-xl font-bold">Senha</h2>
          <Formulario acao={trocarSenha} botao="Trocar senha">
            <Campo rotulo="Nova senha" name="senha" type="password" required minLength={10} autoComplete="new-password" ajuda="Pelo menos 10 caracteres. Outros aparelhos serão desconectados." />
            <Campo rotulo="Repita a senha" name="confirmacao" type="password" required autoComplete="new-password" />
          </Formulario>
        </section>
        <section>
          <h2 className="mb-5 text-xl font-bold">Verificação em duas etapas</h2>
          {fatores?.totp.length ? (
            <p>Ativa. O painel pede o código do celular a cada novo login. Se trocar de aparelho, peça a um administrador para remover e ative de novo.</p>
          ) : (
            <AtivarDuasEtapas />
          )}
        </section>
        <section>
          <h2 className="mb-5 text-xl font-bold">Seu acesso como {FUNCOES[perfil.funcao].toLowerCase()}</h2>
          <dl className="border-t border-linha">
            {(Object.keys(AREAS) as Area[]).map((area) => (
              <div key={area} className="flex justify-between gap-6 border-b border-linha py-2.5">
                <dt className="font-semibold">{AREAS[area]}</dt>
                <dd>{TEXTO_NIVEL[PERMISSOES[perfil.funcao][area]]}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
