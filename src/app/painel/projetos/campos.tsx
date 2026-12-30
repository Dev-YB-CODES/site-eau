import { AreaTexto, Campo, Selecao } from "@/components/formulario";
import type { Linha } from "@/lib/supabase/tipos";
import { SITUACAO_PROJETO } from "@/lib/textos";

export function CamposProjeto({ p, clientes, tipos, tecnicos, cliente }: {
  p?: Linha<"projetos">;
  clientes?: Record<string, string>;
  tipos?: Record<string, string>;
  /** Só o administrador escolhe o responsável. */
  tecnicos?: Record<string, string>;
  cliente?: string;
}) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2"><Campo rotulo="Nome do projeto" name="nome" required maxLength={160} defaultValue={p?.nome} /></div>
      {clientes && <Selecao rotulo="Cliente" name="cliente_id" required opcoes={clientes} defaultValue={cliente} />}
      {tipos && <Selecao rotulo="Tipo" name="tipo_id" required opcoes={tipos} />}
      {p && <Selecao rotulo="Situação" name="situacao" opcoes={SITUACAO_PROJETO} defaultValue={p.situacao} />}
      {tecnicos ? (
        <Selecao rotulo="Responsável técnico" name="responsavel_id" opcoes={tecnicos} defaultValue={p?.responsavel_id ?? ""} />
      ) : (
        <input type="hidden" name="responsavel_id" value={p?.responsavel_id ?? ""} />
      )}
      <Campo rotulo="Início" name="inicio" type="date" defaultValue={p?.inicio ?? ""} />
      <Campo rotulo="Prazo de entrega" name="prazo" type="date" defaultValue={p?.prazo ?? ""} />
      <Campo rotulo="ART ou RRT" name="art_rrt" maxLength={60} defaultValue={p?.art_rrt ?? ""} />
      <Campo rotulo="Ano" name="ano" inputMode="numeric" maxLength={4} defaultValue={p?.ano ?? ""} />
      <div className="sm:col-span-2"><Campo rotulo="Endereço da obra" name="endereco_obra" maxLength={300} defaultValue={p?.endereco_obra ?? ""} /></div>
      <div className="sm:col-span-2"><Campo rotulo="Onde está o arquivo em papel" name="local_arquivo" maxLength={300} defaultValue={p?.local_arquivo ?? ""} ajuda="Exemplo: armário 2, caixa 14." /></div>
      <div className="sm:col-span-2"><AreaTexto rotulo="Observações internas" name="observacoes" maxLength={4000} defaultValue={p?.observacoes ?? ""} ajuda="O cliente não vê este texto." /></div>
    </div>
  );
}
