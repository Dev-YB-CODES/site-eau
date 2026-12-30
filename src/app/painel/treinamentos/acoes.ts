"use server";

import { z } from "zod";
import { atualizarSite, gravar } from "@/lib/banco";
import { ehEscritorio } from "@/lib/permissoes";
import { exigirFuncao } from "@/lib/sessao";
import { chaves, PUBLICACAO, SITUACAO_TURMA, slug } from "@/lib/textos";
import { dataObrigatoria, emailOpcional, inteiro, nome, opcional, telefone, textoObrigatorio, textoOpcional, type Estado } from "@/lib/validacao";

const comSite = (e: Estado) => {
  if (e.ok) atualizarSite();
  return e;
};

const curso = z.object({
  titulo: textoObrigatorio("Título", 120),
  resumo: textoObrigatorio("Resumo", 240, 5),
  descricao: textoOpcional(6000),
  carga_horaria: inteiro("Carga horária", 1, 1000),
  situacao: z.enum(chaves(PUBLICACAO)),
});
export async function salvarCurso(id: string | null, _: Estado, dados: FormData): Promise<Estado> {
  await exigirFuncao(ehEscritorio);
  return comSite(
    await gravar(curso, dados, (db, v) => (id ? db.from("cursos").update(v).eq("id", id).select("id") : db.from("cursos").insert({ ...v, slug: slug(v.titulo) }).select("id")), id ? "Curso salvo." : "Curso criado."),
  );
}

const turma = z
  .object({
    inicio: dataObrigatoria,
    fim: dataObrigatoria,
    horario: textoOpcional(120),
    local: textoOpcional(200),
    instrutor: textoOpcional(120),
    vagas: opcional(z.string().regex(/^[1-9]\d{0,2}$/, "Vagas: use um número de 1 a 999.")).transform((v) => (v ? Number(v) : null)),
    situacao: z.enum(chaves(SITUACAO_TURMA)),
  })
  .refine((t) => t.fim >= t.inicio, "O fim não pode ser antes do início.");
export async function salvarTurma(id: string | null, curso_id: string, _: Estado, dados: FormData): Promise<Estado> {
  await exigirFuncao(ehEscritorio);
  return comSite(
    await gravar(turma, dados, (db, v) => (id ? db.from("turmas").update(v).eq("id", id).select("id") : db.from("turmas").insert({ ...v, curso_id }).select("id")), id ? "Turma salva." : "Turma criada."),
  );
}

export async function inscrever(turma_id: string, _: Estado, dados: FormData): Promise<Estado> {
  await exigirFuncao(ehEscritorio);
  return gravar(z.object({ nome, telefone, email: emailOpcional }), dados, (db, v) => db.from("inscricoes").insert({ turma_id, ...v }).select("id"), "Inscrição feita.");
}
export async function salvarInscricao(id: string, _: Estado, dados: FormData): Promise<Estado> {
  await exigirFuncao(ehEscritorio);
  return gravar(
    z.object({ nome, presenca: opcional(z.string().regex(/^(\d{1,2}|100)$/, "Presença: use de 0 a 100.")).transform((v) => (v === null ? null : Number(v))), cancelada: z.literal("sim").optional().transform(Boolean) }),
    dados,
    (db, v) => db.from("inscricoes").update(v).eq("id", id).select("id"),
    "Inscrição salva.",
  );
}
