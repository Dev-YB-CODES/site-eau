// Google de mentira para os testes no navegador: responde no lugar do Drive e nunca acessa a internet.
// O playwright.config.ts carrega este arquivo no servidor de teste. O site publicado não o usa.
const original = globalThis.fetch;
const PASTA = "application/vnd.google-apps.folder";
const PLANILHA = "application/vnd.google-apps.spreadsheet";
const id = (n) => `teste-${n}`.padEnd(16, "0");
const item = (n, name, mimeType, pai) => ({ id: id(n), name, mimeType, parents: [pai], modifiedTime: "2026-05-10T12:00:00Z", webViewLink: `https://drive.google.com/drive/folders/${id(n)}` });
const itens = [
  item("raiz", "Projetos EAU", PASTA, "fora-do-alcance"),
  item("maria", "2024-015 - Maria Exemplo - Casa de praia", PASTA, id("raiz")),
  item("galpao", "2023-007 - Empresa Exemplo - Galpão", PASTA, id("raiz")),
  item("lista", "Lista de projetos", PLANILHA, id("raiz")),
  item("plantas", "Plantas", PASTA, id("maria")),
  item("planta", "planta-baixa.pdf", "application/pdf", id("plantas")),
  item("pessoal", "Pessoal", PASTA, "fora-do-alcance"),
];

globalThis.fetch = async (alvo, init) => {
  const url = new URL(alvo instanceof Request ? alvo.url : alvo);
  if (url.host === "oauth2.googleapis.com") return Response.json({ access_token: "ficticio", expires_in: 3600 });
  if (url.host !== "www.googleapis.com") return original(alvo, init);
  const [, , , , codigo, acao] = url.pathname.split("/");
  if (acao === "export") return new Response(`Nº;Contratante;Serviço\n${globalThis.process.pid}-1;Cliente da Planilha;Arquitetura`);
  if (codigo) {
    const i = itens.find((x) => x.id === codigo);
    return i ? Response.json(i) : Response.json({ error: {} }, { status: 404 });
  }
  const q = url.searchParams.get("q") ?? "";
  const pai = /^'([^']+)' in parents/.exec(q)?.[1];
  return Response.json({ files: itens.filter((i) => i.parents[0] === pai && (!q.includes(`mimeType = '${PASTA}'`) || i.mimeType === PASTA)) });
};
