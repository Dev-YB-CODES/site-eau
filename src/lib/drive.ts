import "server-only";
import { createCipheriv, createDecipheriv, createPrivateKey, hkdfSync, randomBytes, sign } from "node:crypto";
import { cache } from "react";
import { z } from "zod";
import { supabaseAdmin } from "./supabase/servidor";

// Conexão com o Google Drive por conta de serviço, só leitura. A conta enxerga apenas o que a EAU compartilhou com ela.
// As funções daqui não conferem quem está logado: chame depois de exigirAdministrador() ou de ler o projeto pela sessão.

const ESCOPO = "https://www.googleapis.com/auth/drive.readonly";
// Endereços fixos: o que vier dentro do arquivo da chave não decide para onde o servidor se conecta.
const URL_TOKEN = "https://oauth2.googleapis.com/token";
const URL_DRIVE = "https://www.googleapis.com/drive/v3/files";
const PASTA = "application/vnd.google-apps.folder";
const ATALHO = "application/vnd.google-apps.shortcut";
export const PLANILHA_GOOGLE = "application/vnd.google-apps.spreadsheet";
const LIMITE_ITENS = 1000;
const LIMITE_PLANILHA = 3 * 1024 * 1024;

/** Erro com texto pronto para mostrar na tela. */
export class ErroDrive extends Error {}
class NaoAchado extends ErroDrive {}

// ---------- Chave: cifrada antes de ir para o banco, com um segredo que só o servidor tem.

function segredo() {
  const base = process.env.SUPABASE_SECRET_KEY;
  if (!base) throw new Error("Falta SUPABASE_SECRET_KEY no .env.local");
  return Buffer.from(hkdfSync("sha256", base, "eau-site", "google-drive", 32));
}
export function cifrar(texto: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", segredo(), iv);
  const corpo = Buffer.concat([c.update(texto, "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), corpo]).toString("base64");
}
export function decifrar(cifrado: string) {
  const b = Buffer.from(cifrado, "base64");
  try {
    const d = createDecipheriv("aes-256-gcm", segredo(), b.subarray(0, 12), { authTagLength: 16 });
    d.setAuthTag(b.subarray(12, 28));
    return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8");
  } catch {
    throw new ErroDrive("A chave guardada não pode mais ser lida. Envie o arquivo da chave de novo em Configurações.");
  }
}

const formatoChave = z.object({
  type: z.literal("service_account"),
  client_email: z.string().max(200).regex(/^[^@\s]+@[a-z0-9.-]+\.gserviceaccount\.com$/),
  private_key: z.string().max(8000),
  private_key_id: z.string().max(200),
});
type Chave = z.infer<typeof formatoChave>;

/** Confere o arquivo JSON que o Google gera para a conta de serviço. */
export function lerChave(texto: string): Chave {
  try {
    const chave = formatoChave.parse(JSON.parse(texto));
    if (createPrivateKey(chave.private_key).asymmetricKeyType !== "rsa") throw new Error();
    return chave;
  } catch {
    throw new ErroDrive("Este não é o arquivo de chave de uma conta de serviço do Google. Envie o arquivo .json sem alterar nada.");
  }
}

// ---------- Conversa com o Google

async function buscar(url: string, init?: RequestInit) {
  try {
    return await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(10_000) });
  } catch {
    throw new ErroDrive("O Google Drive não respondeu. Tente de novo em instantes.");
  }
}

const b64 = (v: unknown) => Buffer.from(JSON.stringify(v)).toString("base64url");
const tokens = new Map<string, { token: string; ate: number }>();

async function obterToken(chave: Chave) {
  const guardado = tokens.get(chave.private_key_id);
  if (guardado && guardado.ate > Date.now()) return guardado.token;
  const agora = Math.floor(Date.now() / 1000);
  const corpo = `${b64({ alg: "RS256", typ: "JWT", kid: chave.private_key_id })}.${b64({
    iss: chave.client_email, scope: ESCOPO, aud: URL_TOKEN, iat: agora, exp: agora + 3600,
  })}`;
  const assinatura = sign("RSA-SHA256", Buffer.from(corpo), chave.private_key).toString("base64url");
  const r = await buscar(URL_TOKEN, {
    method: "POST",
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${corpo}.${assinatura}` }),
  });
  if (!r.ok) {
    console.error("drive token", r.status);
    throw new ErroDrive(r.status < 500
      ? "O Google recusou a chave. Ela pode ter sido apagada ou desativada: crie outra e envie de novo."
      : "O Google Drive não respondeu. Tente de novo em instantes.");
  }
  const { access_token, expires_in } = z.object({ access_token: z.string(), expires_in: z.number() }).parse(await r.json());
  tokens.set(chave.private_key_id, { token: access_token, ate: Date.now() + (expires_in - 120) * 1000 });
  return access_token;
}

async function chamar(chave: Chave, caminho: string, parametros: Record<string, string>) {
  const r = await buscar(`${URL_DRIVE}${caminho}?${new URLSearchParams({ supportsAllDrives: "true", ...parametros })}`, {
    headers: { authorization: `Bearer ${await obterToken(chave)}` },
  });
  if (r.ok) return r;
  const motivo = await r.text().catch(() => "");
  console.error("drive", r.status, /"reason":\s*"(\w+)"/.exec(motivo)?.[1]);
  if (r.status === 401) tokens.delete(chave.private_key_id);
  if (r.status === 404) throw new NaoAchado("Pasta ou arquivo não encontrado. Confira se foi compartilhado com a conta de serviço.");
  if (/accessNotConfigured|SERVICE_DISABLED/.test(motivo)) throw new ErroDrive("Falta ativar a Google Drive API no projeto do Google Cloud em que a conta foi criada.");
  if (r.status === 429 || /rateLimit/i.test(motivo)) throw new ErroDrive("Muitos pedidos ao Google Drive em pouco tempo. Espere um minuto.");
  throw new ErroDrive("O Google Drive recusou o pedido. Confira a conexão em Configurações.");
}

// ---------- Conexão guardada

/** Dados da conexão para a tela, sem a chave. */
export const verConexao = cache(async () => {
  const { data, error } = await supabaseAdmin().from("drive_conexao").select("conta_email, pasta_id, pasta_nome, atualizado_em").maybeSingle();
  if (error) throw new Error(`Falha ao ler a conexão do Drive: ${error.message}`);
  return data;
});
const chaveGuardada = cache(async () => {
  const { data, error } = await supabaseAdmin().from("drive_conexao").select("chave_cifrada").maybeSingle();
  if (error) throw new Error(`Falha ao ler a conexão do Drive: ${error.message}`);
  if (!data) throw new ErroDrive("O Google Drive ainda não foi conectado. O administrador faz isso em Configurações.");
  return lerChave(decifrar(data.chave_cifrada));
});

const falhou = (operacao: string, erro: { message: string } | null) => {
  if (!erro) return;
  console.error("drive_conexao", operacao, erro.message);
  throw new ErroDrive("Não foi possível salvar. Tente de novo.");
};

/** Testa a chave no Google e só então guarda. Trocar de conta desfaz a escolha da pasta principal. */
export async function guardarChave(texto: string, autor: string) {
  const chave = lerChave(texto);
  tokens.delete(chave.private_key_id);
  await chamar(chave, "", { pageSize: "1", fields: "files(id)" });
  const atual = await verConexao();
  const mesma = atual?.conta_email === chave.client_email;
  const { error } = await supabaseAdmin().from("drive_conexao").upsert({
    id: 1, conta_email: chave.client_email, alterado_por: autor, atualizado_em: new Date().toISOString(),
    chave_cifrada: cifrar(JSON.stringify(formatoChave.parse(chave))),
    pasta_id: mesma ? atual.pasta_id : null, pasta_nome: mesma ? atual.pasta_nome : null,
  });
  falhou("guardar", error);
  return chave.client_email;
}
export async function guardarPasta(id: string, autor: string) {
  const pasta = await verItem(id);
  if (pasta.mimeType !== PASTA) throw new ErroDrive("Este link é de um arquivo. Cole o link da pasta.");
  const { data, error } = await supabaseAdmin().from("drive_conexao")
    .update({ pasta_id: id, pasta_nome: pasta.name.slice(0, 300), alterado_por: autor, atualizado_em: new Date().toISOString() }).eq("id", 1).select("id");
  falhou("pasta", error);
  if (!data?.length) throw new ErroDrive("Envie primeiro o arquivo da chave.");
  return pasta.name;
}
export async function desconectar(autor: string) {
  const db = supabaseAdmin();
  // Marca quem desconectou antes de apagar, para o histórico.
  falhou("autor", (await db.from("drive_conexao").update({ alterado_por: autor }).eq("id", 1)).error);
  falhou("apagar", (await db.from("drive_conexao").delete().eq("id", 1)).error);
  tokens.clear();
}

// ---------- Leitura

const campos = "id,name,mimeType,modifiedTime,webViewLink,parents,driveId,size";
const formatoItem = z.object({
  id: z.string(), name: z.string(), mimeType: z.string(), modifiedTime: z.string().optional(),
  webViewLink: z.string().optional(), parents: z.array(z.string()).optional(), driveId: z.string().optional(), size: z.string().optional(),
});
export type ItemDrive = z.infer<typeof formatoItem>;
export const ehPasta = (i: ItemDrive) => i.mimeType === PASTA;
/** Só devolve endereços do próprio Google. */
export const linkDoItem = (i: ItemDrive) => (i.webViewLink && /^https:\/\/(drive|docs)\.google\.com\//.test(i.webViewLink) ? i.webViewLink : null);

const ID = /^[A-Za-z0-9_-]{10,100}$/;
export const idValido = (v: string) => ID.test(v);

export const verItem = cache(async (id: string): Promise<ItemDrive> => {
  if (!idValido(id)) throw new ErroDrive("Pasta ou arquivo não encontrado.");
  return formatoItem.parse(await (await chamar(await chaveGuardada(), `/${id}`, { fields: campos })).json());
});

/** Caminho da pasta de cima até o item. Lança erro se o item não estiver dentro da raiz. */
export async function caminhoAte(raiz: string, id: string): Promise<ItemDrive[]> {
  const caminho: ItemDrive[] = [];
  for (let atual: string | undefined = id; atual && caminho.length < 30; atual = caminho[0].parents?.[0]) {
    try {
      caminho.unshift(await verItem(atual));
    } catch (e) {
      // Chegou a uma pasta de cima que não foi compartilhada, sem passar pela raiz.
      if (e instanceof NaoAchado && caminho.length > 0) break;
      throw e;
    }
    if (atual === raiz) return caminho;
  }
  throw new ErroDrive("Esta pasta fica fora da pasta ligada ao sistema.");
}

/** Conteúdo direto de uma pasta, com subpastas primeiro. Atalhos ficam de fora: podem apontar para outra pasta. */
export async function listar(pasta: ItemDrive, so?: "pastas") {
  const chave = await chaveGuardada();
  const itens: ItemDrive[] = [];
  let pagina = "";
  do {
    const r = z.object({ files: z.array(formatoItem), nextPageToken: z.string().optional() }).parse(await (await chamar(chave, "", {
      q: `'${pasta.id}' in parents and trashed = false and mimeType ${so ? "=" : "!="} '${so ? PASTA : ATALHO}'`,
      orderBy: "folder,name_natural", pageSize: "200", fields: `nextPageToken,files(${campos})`, includeItemsFromAllDrives: "true",
      ...(pasta.driveId && { corpora: "drive", driveId: pasta.driveId }), ...(pagina && { pageToken: pagina }),
    })).json());
    itens.push(...r.files);
    pagina = r.nextPageToken ?? "";
  } while (pagina && itens.length < LIMITE_ITENS);
  return { itens: itens.slice(0, LIMITE_ITENS), cortado: Boolean(pagina) || itens.length > LIMITE_ITENS };
}

export const ehPlanilha = (i: ItemDrive) => i.mimeType === PLANILHA_GOOGLE || i.mimeType === "text/csv" || /\.csv$/i.test(i.name);
/** Primeira aba de uma Planilha Google, ou o arquivo CSV inteiro. */
export async function baixarPlanilha(item: ItemDrive): Promise<ArrayBuffer> {
  if (!ehPlanilha(item)) throw new ErroDrive("Escolha uma Planilha Google ou um arquivo CSV. Arquivo do Excel: abra no Google e salve como Planilha Google.");
  if (Number(item.size ?? 0) > LIMITE_PLANILHA && item.mimeType !== PLANILHA_GOOGLE) throw new ErroDrive("A planilha passa de 3 MB. Divida em partes.");
  const chave = await chaveGuardada();
  const r = item.mimeType === PLANILHA_GOOGLE
    ? await chamar(chave, `/${item.id}/export`, { mimeType: "text/csv" })
    : await chamar(chave, `/${item.id}`, { alt: "media" });
  const bytes = await r.arrayBuffer();
  if (bytes.byteLength > LIMITE_PLANILHA) throw new ErroDrive("A planilha passa de 3 MB. Divida em partes.");
  return bytes;
}

/** Roda uma leitura do Drive e devolve o erro como texto, para a tela continuar abrindo. */
export async function tentar<T>(f: () => Promise<T>): Promise<{ dado: T; erro?: undefined } | { dado?: undefined; erro: string }> {
  try {
    return { dado: await f() };
  } catch (e) {
    if (e instanceof ErroDrive) return { erro: e.message };
    throw e;
  }
}
