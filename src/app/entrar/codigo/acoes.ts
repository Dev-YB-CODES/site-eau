"use server";

import { redirect } from "next/navigation";
import { supabaseDaSessao } from "@/lib/supabase/servidor";
import type { Estado } from "@/lib/validacao";

export async function conferirCodigo(_: Estado, dados: FormData): Promise<Estado> {
  const code = String(dados.get("codigo") ?? "").replace(/\D/g, "");
  if (code.length !== 6) return { erro: "Digite os 6 números." };
  const { mfa } = (await supabaseDaSessao()).auth;
  const { data } = await mfa.listFactors();
  const fator = data?.totp[0];
  if (!fator) redirect("/painel");
  const { error } = await mfa.challengeAndVerify({ factorId: fator.id, code });
  if (error) return { erro: "Código incorreto ou vencido. Tente o próximo que aparecer." };
  redirect("/painel");
}
