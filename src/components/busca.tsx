import { Botao, Campo, Selecao } from "./formulario";
import { IconeBusca } from "./icones";

type Filtro = { nome: string; rotulo: string; valor: string; opcoes: Record<string, string> };

/** Busca e filtros pela URL (funciona sem JavaScript e dá para guardar o endereço). */
export function Busca({ q, rotulo, filtros = [] }: { q?: string; rotulo?: string; filtros?: Filtro[] }) {
  return (
    <form className="mb-6 flex flex-wrap items-end gap-3 border border-linha bg-white p-4 sm:p-5">
      {rotulo && (
        <div className="min-w-0 flex-1 basis-64">
          <Campo rotulo={rotulo} name="q" type="search" defaultValue={q} maxLength={100} />
        </div>
      )}
      {filtros.map((f) => (
        <div key={f.nome} className="basis-44">
          <Selecao rotulo={f.rotulo} name={f.nome} defaultValue={f.valor} opcoes={f.opcoes} />
        </div>
      ))}
      <Botao type="submit" tipo="secundario">
        <IconeBusca className="size-4" />
        Buscar
      </Botao>
    </form>
  );
}
