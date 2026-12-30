export type LinhaAntiga = { codigo: string; cliente: string; tipo: string; ano: number | null; local_arquivo: string };
export const LIMITE_LINHAS = 5000;

/** Lê CSV com aspas, separado por vírgula ou ponto e vírgula. */
export function lerCsv(texto: string): string[][] {
  const t = texto.replace(/^\uFEFF/, "");
  const cabecalho = t.slice(0, t.search(/\r?\n|$/));
  const sep = cabecalho.split(";").length > cabecalho.split(",").length ? ";" : ",";
  const linhas: string[][] = [];
  let linha: string[] = [], campo = "", aspas = false;
  for (let i = 0; i <= t.length; i++) {
    const c = t[i];
    if (aspas && c !== undefined) {
      if (c === '"' && t[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') aspas = false;
      else campo += c;
    } else if (c === '"' && campo === "") aspas = true;
    else if (c === sep) { linha.push(campo); campo = ""; }
    else if (c === "\n" || c === undefined) {
      linha.push(campo.replace(/\r$/, ""));
      if (linha.some((x) => x.trim())) linhas.push(linha);
      linha = []; campo = "";
    } else campo += c;
  }
  return linhas;
}

/** O Excel em português costuma salvar em Windows-1252; os outros programas, em UTF-8. */
export function decodificar(bytes: ArrayBuffer) {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

const simples = (v: string) => v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
export const COLUNAS = { codigo: ["codigo", "numero", "cod"], cliente: ["cliente", "nome"], tipo: ["tipo"], ano: ["ano"], local_arquivo: ["local", "local do arquivo", "arquivo", "caixa"] };

export type Posicoes = Record<keyof typeof COLUNAS, number>;
const posicoes = (cab: string[]) => {
  const nomes = cab.map(simples);
  return Object.fromEntries(Object.entries(COLUNAS).map(([k, v]) => [k, nomes.findIndex((n) => v.includes(n))])) as Posicoes;
};
/** Títulos da primeira linha e o palpite de qual coluna é qual (-1: não achou). */
export function lerTitulos(texto: string) {
  const cab = lerCsv(texto)[0] ?? [];
  return { titulos: cab.map((t) => t.trim()), palpite: posicoes(cab) };
}

/** Confere a planilha inteira. Com qualquer erro, nada é importado. */
export function lerAntigos(texto: string, escolhidas?: Posicoes): { linhas: LinhaAntiga[]; erros: string[] } {
  const [cab, ...corpo] = lerCsv(texto);
  if (!cab || corpo.length === 0) return { linhas: [], erros: ["A planilha está vazia."] };
  const pos = escolhidas ?? posicoes(cab);
  const faltam = (["codigo", "cliente", "tipo"] as const).filter((k) => pos[k] < 0);
  if (faltam.length) return { linhas: [], erros: [`Faltam as colunas: ${faltam.join(", ")}.`] };
  if (corpo.length > LIMITE_LINHAS) return { linhas: [], erros: [`Envie no máximo ${LIMITE_LINHAS} linhas por vez.`] };

  const erros: string[] = [];
  const vistos = new Set<string>();
  const linhas = corpo.map((l, i) => {
    const v = (k: keyof typeof COLUNAS) => (pos[k] < 0 ? "" : (l[pos[k]] ?? "").trim());
    const erro = (t: string) => erros.push(`Linha ${i + 2}: ${t}`);
    const codigo = v("codigo"), cliente = v("cliente"), tipo = v("tipo");
    if (!codigo || codigo.length > 40) erro("código vazio ou com mais de 40 letras.");
    else if (vistos.has(codigo)) erro(`código ${codigo} repetido.`);
    vistos.add(codigo);
    if (cliente.length < 2 || cliente.length > 160) erro("cliente vazio ou muito longo.");
    if (tipo.length < 2 || tipo.length > 80) erro("tipo vazio ou muito longo.");
    const ano = v("ano") ? Number(v("ano")) : null;
    if (ano !== null && !(Number.isInteger(ano) && ano >= 1900 && ano <= 2200)) erro(`ano "${v("ano")}" inválido.`);
    if (v("local_arquivo").length > 300) erro("local muito longo.");
    return { codigo, cliente, tipo, ano, local_arquivo: v("local_arquivo") };
  });
  return { linhas, erros };
}
