// Converte páginas do planalto.gov.br em Markdown limpo (sem texto revogado/riscado).
const fs = require("fs");
const path = require("path");
const OUT = "C:/Users/Elielton/Documents/Concursos/MINISTERIO-SAUDE/leis";
fs.mkdirSync(OUT, { recursive: true });

const LEIS = [
  { arq: "l8080", id: "l8080", ordem: 1, titulo: "Lei nº 8.080/1990 — Lei Orgânica da Saúde", ementa: "Condições para a promoção, proteção e recuperação da saúde e organização do SUS", url: "https://www.planalto.gov.br/ccivil_03/leis/l8080.htm" },
  { arq: "l8142", id: "l8142", ordem: 2, titulo: "Lei nº 8.142/1990 — Participação da comunidade e transferências no SUS", ementa: "Conferências e Conselhos de Saúde; transferências intergovernamentais", url: "https://www.planalto.gov.br/ccivil_03/leis/l8142.htm" },
  { arq: "d7508", id: "d7508", ordem: 3, titulo: "Decreto nº 7.508/2011", ementa: "Regulamenta a Lei nº 8.080/1990: organização do SUS, planejamento, assistência e articulação interfederativa", url: "https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/decreto/d7508.htm" },
  { arq: "d1232", id: "d1232", ordem: 4, titulo: "Decreto nº 1.232/1994", ementa: "Repasse regular e automático de recursos do Fundo Nacional de Saúde aos fundos estaduais, municipais e do DF", url: "https://www.planalto.gov.br/ccivil_03/decreto/1990-1994/d1232.htm" },
  { arq: "lcp141", id: "lcp141", ordem: 5, titulo: "Lei Complementar nº 141/2012", ementa: "Valores mínimos a aplicar em ações e serviços públicos de saúde", url: "https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp141.htm" },
  { arq: "l13460", id: "l13460", ordem: 6, titulo: "Lei nº 13.460/2017 — Código de Defesa do Usuário do Serviço Público", ementa: "Participação, proteção e defesa dos direitos do usuário dos serviços públicos", url: "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2017/lei/l13460.htm" },
  { arq: "d9094", id: "d9094", ordem: 7, titulo: "Decreto nº 9.094/2017", ementa: "Simplificação do atendimento prestado aos usuários dos serviços públicos", url: "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2017/decreto/d9094.htm" },
  { arq: "l8745", id: "l8745", ordem: 8, titulo: "Lei nº 8.745/1993 — Contratação temporária", ementa: "Contratação por tempo determinado para necessidade temporária de excepcional interesse público", url: "https://www.planalto.gov.br/ccivil_03/leis/l8745cons.htm" },
  { arq: "l8112", id: "l8112", ordem: 9, titulo: "Lei nº 8.112/1990 — Regime Jurídico dos Servidores Federais", ementa: "Regime jurídico dos servidores públicos civis da União, autarquias e fundações públicas federais", url: "https://www.planalto.gov.br/ccivil_03/leis/l8112cons.htm" },
  { arq: "l14133", id: "l14133", ordem: 10, titulo: "Lei nº 14.133/2021 — Licitações e Contratos", ementa: "Lei de Licitações e Contratos Administrativos", url: "https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/lei/l14133.htm" },
];

const ENT = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', ordm: "º", ordf: "ª", sect: "§", deg: "°", ndash: "–", mdash: "—", ldquo: "“", rdquo: "”", lsquo: "‘", rsquo: "’", hellip: "…" };
function decodeEnt(s) {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => (n in ENT ? ENT[n] : (n.toLowerCase() in ENT ? ENT[n.toLowerCase()] : m)));
}
const NOTA = /\((?:Redação dada|Incluíd[oa]|Vide|Vigência|Revogad[oa]|Promulgação|Produção de efeitos?|Renumerad[oa]|Regulamento|Regulamentação|Acrescid[oa]|Mensagem de veto|Vetad[oa])[^()]*(?:\([^()]*\)[^()]*)*\)/g;

for (const L of LEIS) {
  let h = new TextDecoder("windows-1252").decode(fs.readFileSync(path.join(process.argv[2] || __dirname, L.arq + ".htm")));
  h = h.replace(/<head[\s\S]*?<\/head>/i, "").replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "");
  // remove texto revogado (riscado)
  let prev;
  do { prev = h; h = h.replace(/<strike\b[^>]*>(?:(?!<strike\b)[\s\S])*?<\/strike>/gi, ""); } while (h !== prev);
  h = h.replace(/<(s|del)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
  h = h.replace(/<br\s*\/?>/gi, " — ");
  const blocos = h.split(/<p\b[^>]*>|<\/p>|<blockquote\b[^>]*>|<\/blockquote>|<div\b[^>]*>|<\/div>|<td\b[^>]*>|<\/td>/i)
    .map(b => decodeEnt(b.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").replace(/\s+([,.;:])/g, "$1").replace(/\(\s+/g, "(").replace(/\s+\)/g, ")").trim())
    .filter(Boolean);

  let ini = blocos.findIndex(b => /^(O|A) (PRESIDENTE|VICE-PRESIDENTE|PRESIDENTA)/.test(b));
  if (ini < 0) ini = blocos.findIndex(b => /^Art\. 1/.test(b)) - 1;
  let fim = blocos.findIndex((b, i) => i > ini && /^Brasília\s*,/.test(b));
  if (fim < 0) fim = blocos.length;
  const bruto = blocos.slice(ini, fim);
  // junta "CAPÍTULO I" + "DISPOSIÇÕES PRELIMINARES" quando vêm em blocos separados
  const ehCab = b => /^(T[ÍI]TULO|CAP[ÍI]TULO|Seção|Subseção)\b/i.test(b);
  const corpo = [];
  for (let i = 0; i < bruto.length; i++) {
    let b = bruto[i];
    const prox = bruto[i + 1];
    if (ehCab(b) && b.split(" ").length <= 3 && prox && !ehCab(prox) && !/^(Art\.|§|Parágrafo)/.test(prox) && prox.length < 140) { b += " — " + prox; i++; }
    corpo.push(b);
  }

  const temTitulo = corpo.some(b => /^T[ÍI]TULO\b/.test(b));
  const linhas = [];
  for (let b of corpo) {
    b = b.replace(/^—\s*|\s*—$/g, "").replace(/\s+—\s+—\s+/g, " — ");
    if (!b || /^—+$/.test(b)) continue;
    b = b.replace(/^(Art\. ?\d+|§ ?\d+) o\b/, "$1º");
    if (/Vigência encerrada/i.test(b)) continue; // texto de MP que perdeu a vigência
    b = b.replace(/s+Vigências*$/, "").replace(/^Art. (d+) (d+)./, "Art. $1$2.");
    b = b.replace(/([*_`\[\]])/g, "\\$1");
    b = b.replace(NOTA, m => `<small class="nota">${m}</small>`);
    if (/^T[ÍI]TULO\b/.test(b)) { linhas.push(`## ${b} {-}`); continue; }
    if (/^CAP[ÍI]TULO\b/.test(b)) { linhas.push(`${temTitulo ? "###" : "##"} ${b}${temTitulo ? "" : " {-}"}`); continue; }
    if (/^Subseção\b/i.test(b)) { linhas.push(`#### ${b}`); continue; }
    if (/^Seção\b/i.test(b)) { linhas.push(`${temTitulo ? "####" : "###"} ${b}`); continue; }
    b = b.replace(/^(Art\. ?\d+[ºo°]?(?:-[A-Z])?\.?|§ ?\d+[ºo°]?(?:-[A-Z])?\.?|Parágrafo único\.?)/, "**$1**");
    if (/^\d+\.\s/.test(b)) b = b.replace(/^(\d+)\./, "$1\\.");
    linhas.push(b);
  }

  const md = `---
tipo: lei
capitulo: ${L.id}
ordem: ${L.ordem}
titulo: ${L.titulo}
edital: Texto oficial compilado · Fonte: planalto.gov.br · obtido em 03/12/2026
lead: ${L.ementa}. Texto revogado foi retirado; as notas de alteração aparecem em cinza.
fonte: ${L.url}
---

${linhas.join("\n\n")}
`;
  fs.writeFileSync(path.join(OUT, L.id + ".md"), md, "utf8");
  console.log(L.id, "linhas:", linhas.length, "artigos:", linhas.filter(l => /^\*\*Art\./.test(l)).length);
}
