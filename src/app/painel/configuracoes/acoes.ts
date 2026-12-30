"use server";

import { z } from "zod";
import { gravar } from "@/lib/banco";
import { exigirAdministrador } from "@/lib/sessao";
import { textoObrigatorio, type Estado } from "@/lib/validacao";

const tipo = z.object({
  nome: textoObrigatorio("Nome", 80),
  etapas: z
    .string()
    .transform((v) => v.split("\n").map((l) => l.trim()).filter(Boolean))
    .pipe(z.array(z.string().min(2, "Cada etapa precisa de um nome.").max(80, "Nome de etapa muito longo.")).max(20, "Use no máximo 20 etapas.")),
  ativo: z.enum(["sim", "nao"]).transform((v) => v === "sim"),
});

export async function salvarTipo(id: string | null, _: Estado, dados: FormData): Promise<Estado> {
  await exigirAdministrador();
  return gravar(
    tipo,
    dados,
    (db, v) => (id ? db.from("tipos_projeto").update(v).eq("id", id).select("id") : db.from("tipos_projeto").insert(v).select("id")),
    id ? "Tipo salvo." : "Tipo criado.",
  );
}
