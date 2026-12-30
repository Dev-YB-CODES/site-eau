import "server-only";
import { supabaseAdmin } from "./supabase/servidor";

export const LIMITE_ARQUIVO = 25 * 1024 * 1024;
export const LIMITE_IMAGEM = 5 * 1024 * 1024;
type Balde = "arquivos" | "portfolio";

// Todas usam a chave secreta: chame só depois de conferir, pela sessão, que a pessoa pode mexer no registro.

/** Endereço temporário para o navegador enviar o arquivo direto ao Supabase, sem passar pelo site. */
export async function assinarEnvio(balde: Balde, caminho: string) {
  const { data, error } = await supabaseAdmin().storage.from(balde).createSignedUploadUrl(caminho);
  if (error) console.error("assinarEnvio", error.message);
  return data?.signedUrl;
}
export async function conferirEnvio(balde: Balde, caminho: string) {
  const { data } = await supabaseAdmin().storage.from(balde).info(caminho);
  return Boolean(data);
}
/** Link de um minuto que baixa o arquivo com o nome original. */
export async function assinarDownload(caminho: string, nome: string) {
  const { data, error } = await supabaseAdmin().storage.from("arquivos").createSignedUrl(caminho, 60, { download: nome });
  if (error) console.error("assinarDownload", error.message);
  return data?.signedUrl;
}
export const apagarImagem = (caminho: string) => supabaseAdmin().storage.from("portfolio").remove([caminho]);
