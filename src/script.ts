interface SessaoLeitura {
  readonly id: number;
  data: string;
  paginas: number;
  observacao?: string;
}

const metaPorSessao = 30;
let sessoes: SessaoLeitura[] = [
  { id: 1, data: "30/11/2026", paginas: 10 },
  { id: 2, data: "02/12/2026", paginas: 10 },
  { id: 2, data: "05/12/2026", paginas: 20 },
  { id: 2, data: "10/12/2026", paginas: 30 },
  { id: 2, data: "11/12/2026", paginas: 15 },
  { id: 2, data: "13/12/2026", paginas: 0 },
];

const metaGeral = metaPorSessao * sessoes.length;
const paginasLidas = sessoes.map(sessao => sessao.paginas);

function calcularPaginasFaltantes(totalLido: number, metaTotal: number): number {
  const diferenca = metaTotal - totalLido;
  return Math.max(0, diferenca);
}



function calcularTotalPaginas(listadeSessoes: SessaoLeitura[]): number {
  let soma = 0;
  if (!listadeSessoes || listadeSessoes.length === 0) {
    return soma;
  }
  for (let i = 0; i < listadeSessoes.length; i++) {
    soma += listadeSessoes[i].paginas;
  }
  return soma;
}

function calcularMediaPaginas(total: number, quantidade: number): number {
  if (!total || !quantidade || quantidade === 0) {
    return 0;
  }
  else {
    let media = total / quantidade;
    return media;
  }
}

type ClassificaRitmo =
  | "Nenhuma classificação"
  | "Leitura intensa"
  | "Bom ritmo"
  | "Ritmo inicial"
  | "Abaixo da meta";

function calcularClassificacao(): ClassificaRitmo {
  const media = calcularMediaPaginas(calcularTotalPaginas(sessoes), sessoes.length);

  if (!media || isNaN(media) || media === 0) {
    return "Nenhuma classificação";
  }
  else if (media >= metaPorSessao * 0.75) {
    return "Leitura intensa"
  }

  else if (media >= metaPorSessao * 0.5) {
    return "Bom ritmo"
  }

  else if (media >= metaPorSessao * 0.25) {
    return "Ritmo inicial"
  }
  else {
    return "Abaixo da meta";
  }
}

type SituacaoSessao =
  | "Atingiu a meta"
  | "Abaixo da meta"
  | "Nenhuma leitura realizada";


function verificarMeta(paginas: number, meta: number): SituacaoSessao {
  if (paginas == 0 || paginas == null || paginas == undefined) {
    return "Nenhuma leitura realizada";
  }

  else if (paginas >= meta) {
    return "Atingiu a meta";
  }
  else {
    return "Abaixo da meta";
  }
}

function contarSessoesAtingiramMeta(listadeSessoes: SessaoLeitura[], meta: number): number {
  let contador = 0;
  if (!listadeSessoes || listadeSessoes.length === 0) {
    return contador;
  }
  for (let i = 0; i < listadeSessoes.length; i++) {
    if (listadeSessoes[i].paginas >= meta) {
      contador++;
    }
  }
  return contador;
}

const containerCards = document.getElementById("cards-sessoes");
const totalPaginas = document.getElementById("total-paginas");
const mediaPaginas = document.getElementById("media-paginas");
const classificacao = document.getElementById("classificacao");
const metaSessao = document.getElementById("sessoes-atingiram-meta");

function validarElementosResultados(elemento: HTMLElement | null): elemento is HTMLElement {
  if (!elemento) {
    console.error("Elementos não encontrados");
    return false;
  }
  return true;
}

function criarResultados(): void {

  const total = calcularTotalPaginas(sessoes);
  const mediaTotal = calcularMediaPaginas(total, sessoes.length);
  const metaAtingidaSessao = contarSessoesAtingiramMeta(sessoes, metaPorSessao);

  if (validarElementosResultados(totalPaginas)) {
    totalPaginas.textContent = total.toString();
  }
  if (validarElementosResultados(mediaPaginas)) {
    mediaPaginas.textContent = mediaTotal.toFixed(0);
  }
  if (validarElementosResultados(classificacao)) {
    classificacao.textContent = calcularClassificacao();
  }
  if (validarElementosResultados(metaSessao)) {
    metaSessao.textContent = `${metaAtingidaSessao}/${sessoes.length}`;
  }
}

criarResultados();

function criarCardsSessoes(listadeSessoes: SessaoLeitura[]) {
  if (!containerCards) return;

  containerCards.replaceChildren();

  if (!listadeSessoes || listadeSessoes.length === 0) {

    let semResultado = document.createElement("p");
    semResultado.className = "col-span-full text-slate-500 text-center";
    semResultado.textContent = "Nenhuma sessão registrada";
    containerCards.appendChild(semResultado);
    return;
  }

  listadeSessoes.forEach(sessao => {

    const article = document.createElement("article");
    article.className = "bg-white rounded-md border border-slate-200 shadow-sm p-5 hover:shadow-md hover:-translate-y-1 transition-all duration-200";

    const titulo = document.createElement("h3");
    titulo.className = "text-xl font-bold border-b border-primaria pb-2 mb-4";
    titulo.textContent= `Sessão ${sessao.id}`;

    const data = document.createElement("p");
    data.textContent = `Data: ${sessao.data}`;

    const paginasLidas = document.createElement("p");

    const spanPaginas = document.createElement("span");
    spanPaginas.className = "font-semibold text-xl text-primaria";
    sessao.paginas.toString();
    paginasLidas.append("Páginas lidas: ", spanPaginas);

    const status = document.createElement("p");
    const spanStatus = document.createElement("span");
    spanStatus.className = "font-semibold text-primaria";
    spanStatus.textContent = verificarMeta(sessao.paginas, metaPorSessao);
    status.append("Status: ", spanStatus);

    article.append(titulo, data, paginasLidas, status);
    containerCards.appendChild(article);
  });
}

criarCardsSessoes(sessoes);
const total = calcularTotalPaginas(sessoes);
const faltantes = calcularPaginasFaltantes(total, metaGeral);

console.group('Saída das funções');
console.log(`Total de páginas lidas: ${calcularTotalPaginas(sessoes)}`);
console.log(`Média de páginas lidas: ${calcularMediaPaginas(calcularTotalPaginas(sessoes), sessoes.length).toFixed(0)}`);
console.log(`Classificação: ${calcularClassificacao()}`);
console.log(`Sessões que atingiram a meta: ${contarSessoesAtingiramMeta(sessoes, metaPorSessao)}/${sessoes.length}`);
console.log(`Faltam ${faltantes} páginas para a meta geral.`);
console.groupEnd();