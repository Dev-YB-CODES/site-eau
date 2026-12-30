import { AreaTexto, Campo, Selecao } from "@/components/formulario";
import type { Linha } from "@/lib/supabase/tipos";
import { documento, TIPO_PESSOA } from "@/lib/textos";
import { formatarTelefone } from "@/lib/validacao";

export function CamposCliente({ c }: { c?: Linha<"clientes"> }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Campo rotulo="Nome ou razão social" name="nome" required maxLength={160} defaultValue={c?.nome} />
      <Selecao rotulo="Tipo" name="tipo" opcoes={TIPO_PESSOA} defaultValue={c?.tipo ?? "fisica"} />
      <Campo rotulo="CPF ou CNPJ" name="documento" maxLength={20} defaultValue={documento(c?.documento ?? null)} />
      <Campo rotulo="Pessoa de contato" name="contato" maxLength={120} defaultValue={c?.contato ?? ""} />
      <Campo rotulo="Telefone com DDD" name="telefone" type="tel" defaultValue={formatarTelefone(c?.telefone ?? null)} />
      <Campo rotulo="E-mail" name="email" type="email" defaultValue={c?.email ?? ""} />
      <div className="sm:col-span-2"><Campo rotulo="Endereço" name="endereco" maxLength={300} defaultValue={c?.endereco ?? ""} /></div>
      <div className="sm:col-span-2"><AreaTexto rotulo="Observações internas" name="observacoes" maxLength={4000} defaultValue={c?.observacoes ?? ""} ajuda="O cliente não vê este texto." /></div>
    </div>
  );
}
