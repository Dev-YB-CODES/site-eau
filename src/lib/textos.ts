import type { Enum } from "./supabase/tipos";

/** Nomes das situações, como aparecem na tela. */
export const SITUACAO_PROJETO: Record<Enum<"situacao_projeto">, string> = {
  em_andamento: "Em andamento", pausado: "Pausado", concluido: "Concluído", cancelado: "Cancelado",
};
export const SITUACAO_ETAPA: Record<Enum<"situacao_etapa">, string> = {
  pendente: "Pendente", em_andamento: "Em andamento", concluida: "Concluída",
};
export const SITUACAO_TAREFA: Record<Enum<"situacao_tarefa">, string> = { a_fazer: "A fazer", fazendo: "Fazendo", feita: "Feita" };
export const SITUACAO_CONTATO: Record<Enum<"situacao_contato">, string> = {
  novo: "Novo", em_atendimento: "Em atendimento", convertido: "Virou cliente", arquivado: "Arquivado",
};
export const ASSUNTO: Record<Enum<"assunto_contato">, string> = { orcamento: "Projeto ou obra", treinamento: "Treinamento", outro: "Outro assunto" };
export const TIPO_PESSOA: Record<Enum<"tipo_pessoa">, string> = { fisica: "Pessoa física", juridica: "Empresa ou órgão" };
export const CATEGORIA: Record<Enum<"categoria_arquivo">, string> = { planta: "Planta", contrato: "Contrato", imagem: "Imagem", documento: "Documento" };
export const PUBLICACAO: Record<Enum<"situacao_publicacao">, string> = { rascunho: "Rascunho", publicado: "Publicado" };
export const SITUACAO_PROPOSTA: Record<Enum<"situacao_proposta">, string> = {
  rascunho: "Rascunho", enviada: "Enviada", aceita: "Aceita", recusada: "Recusada",
};
export const SITUACAO_TURMA: Record<Enum<"situacao_turma">, string> = { aberta: "Aberta", concluida: "Concluída", cancelada: "Cancelada" };

export const chaves = <T extends string>(o: Record<T, string>) => Object.keys(o) as [T, ...T[]];

/** Data de hoje em Barreiras, no formato do banco (AAAA-MM-DD). */
export const hoje = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Bahia" }).format(new Date());

/** Mostra uma data do banco (dia ou instante) no formato brasileiro. */
export function data(v: string | null) {
  if (!v) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v.split("-").reverse().join("/");
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Bahia", dateStyle: "short" }).format(new Date(v));
}

export const moeda = (centavos: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(centavos / 100);

export function documento(v: string | null) {
  if (!v) return "";
  return v.length === 11
    ? v.replace(/^(.{3})(.{3})(.{3})(.{2})$/, "$1.$2.$3-$4")
    : v.replace(/^(.{2})(.{3})(.{3})(.{4})(.{2})$/, "$1.$2.$3/$4-$5");
}

export const slug = (v: string) =>
  v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
