/**
 * Funções e o que cada uma pode fazer, para montar menus e telas.
 * Isto NÃO protege os dados: a proteção são as regras (RLS) em supabase/migrations.
 * Ao mudar uma, mude a outra.
 */
export const FUNCOES = {
  administrador: "Administrador",
  responsavel_tecnico: "Responsável técnico",
  projetista: "Projetista",
  administrativo: "Administrativo",
} as const;

export type Funcao = keyof typeof FUNCOES;
export const LISTA_FUNCOES = Object.keys(FUNCOES) as [Funcao, ...Funcao[]];

export const AREAS = {
  clientes: "Clientes e contatos",
  projetos: "Projetos e tarefas",
  treinamentos: "Treinamentos",
  site: "Conteúdo do site",
  equipe: "Equipe",
  financeiro: "Propostas e financeiro",
} as const;

export type Area = keyof typeof AREAS;
export type Nivel = "nenhum" | "ver_seus" | "ver" | "sugerir" | "editar_seus" | "editar" | "total";

export const PERMISSOES: Record<Funcao, Record<Area, Nivel>> = {
  administrador: { clientes: "total", projetos: "total", treinamentos: "total", site: "total", equipe: "total", financeiro: "total" },
  responsavel_tecnico: { clientes: "editar", projetos: "editar_seus", treinamentos: "ver", site: "sugerir", equipe: "ver", financeiro: "nenhum" },
  projetista: { clientes: "ver_seus", projetos: "editar_seus", treinamentos: "nenhum", site: "nenhum", equipe: "ver", financeiro: "nenhum" },
  administrativo: { clientes: "editar", projetos: "ver", treinamentos: "editar", site: "editar", equipe: "ver", financeiro: "total" },
};

export const TEXTO_NIVEL: Record<Nivel, string> = {
  nenhum: "Sem acesso",
  ver_seus: "Vê os dos seus projetos",
  ver: "Vê",
  sugerir: "Sugere mudanças",
  editar_seus: "Edita nos seus projetos",
  editar: "Vê e edita",
  total: "Acesso total",
};

export const ehAdministrador = (f: Funcao) => f === "administrador";
/** Administrador e administrativo: propostas, financeiro, publicação do site e treinamentos. */
export const ehEscritorio = (f: Funcao) => f === "administrador" || f === "administrativo";
export const atendeClientes = (f: Funcao) => f !== "projetista";
export const criaProjetos = (f: Funcao) => f === "administrador" || f === "responsavel_tecnico";
export const editaProjeto = (eu: { id: string; funcao: Funcao }, p: { responsavel_id: string | null }) =>
  ehAdministrador(eu.funcao) || (eu.funcao === "responsavel_tecnico" && p.responsavel_id === eu.id);
export const podeGerenciarEquipe = ehAdministrador;
