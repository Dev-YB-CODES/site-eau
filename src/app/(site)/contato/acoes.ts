"use server";

import { createHmac } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/servidor";
import { ASSUNTO, chaves, hoje } from "@/lib/textos";
import { emailOpcional, nome, primeiroErro, textoObrigatorio, type Estado } from "@/lib/validacao";

const mensagem = z.object({
  nome,
  telefone: z.string().transform((v) => v.replace(/\D/g, "")).pipe(z.string().regex(/^\d{10,11}$/, "Informe o telefone com DDD.")),
  email: emailOpcional,
  assunto: z.enum(chaves(ASSUNTO), "Escolha o assunto."),
  mensagem: textoObrigatorio("Mensagem", 3000, 5),
});

const FALHA: Estado = { erro: "Não foi possível enviar agora. Fale com a gente pelo WhatsApp." };
const POR_ORIGEM = 5;
const NO_TOTAL = 60;

export async function enviarContato(_: Estado, dados: FormData): Promise<Estado> {
  const ok: Estado = { ok: "Mensagem enviada. O escritório vai entrar em contato pelo telefone informado." };
  if (dados.get("site")) return ok;
  const lido = mensagem.safeParse(Object.fromEntries(dados));
  if (!lido.success) return { erro: primeiroErro(lido.error) };

  const h = await headers();
  const ip = h.get("x-nf-client-connection-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "";
  // O dia entra no resumo para que ele não sirva para acompanhar a pessoa.
  const origem_hash = createHmac("sha256", process.env.SUPABASE_SECRET_KEY ?? "").update(`${hoje()}|${ip}`).digest("hex");

  const db = supabaseAdmin();
  const desde = new Date(Date.now() - 3_600_000).toISOString();
  const contar = () => db.from("contatos_site").select("id", { count: "exact", head: true }).gte("criado_em", desde);
  const [daOrigem, total] = await Promise.all([contar().eq("origem_hash", origem_hash), contar()]);
  if (daOrigem.error || total.error) return FALHA;
  if ((daOrigem.count ?? 0) >= POR_ORIGEM || (total.count ?? 0) >= NO_TOTAL)
    return { erro: "Recebemos muitas mensagens em pouco tempo. Fale com a gente pelo WhatsApp." };

  const { error } = await db.from("contatos_site").insert({ ...lido.data, origem_hash });
  if (error) {
    console.error("contato", error.code, error.message);
    return FALHA;
  }
  revalidatePath("/painel", "layout");
  return ok;
}
