import { z } from "zod";
import { LISTA_FUNCOES } from "./permissoes";

export const opcional = (s: z.ZodType<string, string>) =>
  z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .pipe(s.nullable());

export const nome = z.string().trim().min(2, "Informe o nome.").max(120, "Nome muito longo.");
export const telefone = z
  .string()
  .transform((v) => v.replace(/\D/g, "") || null)
  .pipe(z.string().regex(/^\d{10,11}$/, "Informe o telefone com DDD.").nullable());
export const senha = z
  .string()
  .min(10, "Use pelo menos 10 caracteres.")
  // O bcrypt, usado pelo Supabase, aceita no máximo 72 bytes.
  .refine((v) => new TextEncoder().encode(v).length <= 72, "Senha muito longa.");

/** Texto opcional: vazio vira null. */
export const textoOpcional = (max: number) => opcional(z.string().max(max, "Texto muito longo."));
export const textoObrigatorio = (rotulo: string, max: number, min = 2) =>
  z.string().trim().min(min, `Preencha: ${rotulo}.`).max(max, `${rotulo}: texto muito longo.`);
export const emailOpcional = opcional(z.string().toLowerCase().pipe(z.email("E-mail inválido.")));
export const dataObrigatoria = z.iso.date("Informe a data.");
export const dataOpcional = opcional(z.iso.date("Data inválida."));
export const idOpcional = opcional(z.uuid("Escolha uma opção."));
export const anoOpcional = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : Number(v)))
  .pipe(z.number("Ano inválido.").int("Ano inválido.").min(1900, "Ano inválido.").max(2200, "Ano inválido.").nullable());
export const inteiro = (rotulo: string, min: number, max: number) =>
  z.string().trim().min(1, `Preencha: ${rotulo}.`).transform(Number).pipe(z.number(`${rotulo}: número inválido.`)
    .int(`${rotulo}: use um número inteiro.`).min(min, `${rotulo}: mínimo ${min}.`).max(max, `${rotulo}: máximo ${max}.`));

/** "1.234,56" ou "1234,5" vira centavos. */
export const dinheiro = z
  .string()
  .trim()
  .transform((v) => v.replace(/^R\$\s*/, ""))
  .pipe(z.string().regex(/^(\d{1,3}(\.\d{3})+|\d{1,9})(,\d{1,2})?$/, "Valor inválido. Exemplo: 1.500,00"))
  .transform((v) => {
    const [reais, centavos = ""] = v.replaceAll(".", "").split(",");
    return Number(reais) * 100 + Number(centavos.padEnd(2, "0"));
  })
  .pipe(z.number().positive("Informe um valor maior que zero."));

function digitoCpfCnpj(base: string, pesos: number[]) {
  const soma = [...base].reduce((t, c, i) => t + (c.charCodeAt(0) - 48) * pesos[i], 0);
  return soma % 11 < 2 ? 0 : 11 - (soma % 11);
}
/** Confere os dígitos do CPF e do CNPJ, inclusive o CNPJ com letras. */
export function documentoValido(v: string) {
  if (/^(.)\1+$/.test(v)) return false;
  const pesos = (n: number, max: number) => Array.from({ length: n }, (_, i) => ((n - 1 - i) % (max - 1)) + 2);
  const [tamanho, max] = v.length === 11 ? [9, 99] : [12, 9];
  if (!(v.length === 11 ? /^\d{11}$/ : /^[0-9A-Z]{12}\d{2}$/).test(v)) return false;
  const d1 = digitoCpfCnpj(v.slice(0, tamanho), pesos(tamanho, max));
  const d2 = digitoCpfCnpj(v.slice(0, tamanho) + d1, pesos(tamanho + 1, max));
  return v.endsWith(`${d1}${d2}`);
}
export const documentoOpcional = z
  .string()
  .transform((v) => v.toUpperCase().replace(/[^0-9A-Z]/g, "") || null)
  .pipe(z.string().refine(documentoValido, "CPF ou CNPJ inválido.").nullable());

export const dadosAcesso = z.object({
  funcao: z.enum(LISTA_FUNCOES, "Escolha uma função."),
  registro_profissional: opcional(z.string().max(40, "Registro muito longo.")),
});
export const convite = dadosAcesso.extend({
  nome,
  telefone,
  email: z.string().trim().toLowerCase().pipe(z.email("E-mail inválido.")),
});
export const contato = z.object({ nome, telefone });
export const novaSenha = z
  .object({ senha, confirmacao: z.string() })
  .refine((v) => v.senha === v.confirmacao, { path: ["confirmacao"], message: "As senhas não são iguais." });

export type Estado = { ok?: string; erro?: string; link?: string };

export const primeiroErro = (e: z.ZodError) => e.issues[0]?.message ?? "Confira os dados.";

export function formatarTelefone(t: string | null) {
  return t ? t.replace(/^(\d{2})(\d{4,5})(\d{4})$/, "($1) $2-$3") : "";
}
