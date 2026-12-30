// Cópia de segurança semanal: todas as tabelas em JSON e os arquivos enviados.
// Uso: npm run backup -- "D:\\Copias EAU"      (sem pasta, grava em ./backups)
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SECRET_KEY: chave } = process.env;
if (!url || !chave) throw new Error("Falta NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SECRET_KEY no .env.local");
const db = createClient(url, chave, { auth: { persistSession: false } });

// drive_conexao fica de fora: guarda uma credencial. Depois de restaurar, conecte o Drive de novo.
const TABELAS = [
  "perfis", "clientes", "acessos_cliente", "contatos_site", "tipos_projeto", "projetos", "projeto_equipe", "etapas", "tarefas", "visitas",
  "pendencias", "arquivos", "servicos", "portfolio", "portfolio_imagens", "cursos", "turmas", "inscricoes", "propostas",
  "proposta_itens", "parcelas", "despesas", "historico",
];
const destino = path.resolve(process.argv[2] ?? "backups", new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-"));
await mkdir(destino, { recursive: true });

const guardado = {};
for (const t of TABELAS) {
  const linhas = [];
  for (let de = 0; ; de += 1000) {
    const { data, error } = await db.from(t).select("*").order("id").range(de, de + 999);
    if (error) throw new Error(`${t}: ${error.message}`);
    linhas.push(...data);
    if (data.length < 1000) break;
  }
  guardado[t] = linhas;
  await writeFile(path.join(destino, `${t}.json`), JSON.stringify(linhas, null, 1));
}

let faltas = 0;
const arquivos = [
  ...guardado.arquivos.filter((a) => a.caminho && a.pronto).map((a) => ["arquivos", a.caminho]),
  ...guardado.portfolio_imagens.map((i) => ["portfolio", i.caminho]),
];
for (const [balde, caminho] of arquivos) {
  const { data, error } = await db.storage.from(balde).download(caminho);
  if (error) {
    faltas++;
    console.error(`Não baixou: ${balde}/${caminho}`);
    continue;
  }
  const alvo = path.join(destino, balde, ...caminho.split("/"));
  await mkdir(path.dirname(alvo), { recursive: true });
  await writeFile(alvo, Buffer.from(await data.arrayBuffer()));
}
console.log(`Cópia em ${destino}: ${Object.values(guardado).flat().length} registros, ${arquivos.length - faltas} arquivos.`);
console.log("Guarde esta pasta em lugar seguro: ela tem dados pessoais e valores.");
if (faltas) process.exitCode = 1;
