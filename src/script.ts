interface SessaoLeitura {
  readonly id: number;
  data: string;
  paginas: number;
  observacao?: string;
}

const CHAVE_STORAGE = "sessoes-leitura";

function carregarSessoes(padrao: SessaoLeitura[]): SessaoLeitura[] {
  const salvo = localStorage.getItem(CHAVE_STORAGE);
  if (!salvo) return padrao;
  try {
    return JSON.parse(salvo) as SessaoLeitura[];
  } catch {
    return padrao;
  }
}

function salvarSessoes(lista: SessaoLeitura[]): void {
  localStorage.setItem(CHAVE_STORAGE, JSON.stringify(lista));
}

const metaPorSessao = 30;
const sessoesIniciais: SessaoLeitura[] = [
  { id: 1, data: "30/11/2026", paginas: 10 },
  { id: 2, data: "02/12/2026", paginas: 10 },
  { id: 3, data: "05/12/2026", paginas: 20 },
  { id: 4, data: "10/12/2026", paginas: 30 },
  { id: 5, data: "11/12/2026", paginas: 15 },
  { id: 6, data: "13/12/2026", paginas: 0 },
];

let sessoes: SessaoLeitura[] = carregarSessoes(sessoesIniciais);

const metaGeral: number = 180;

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
const elementometaGeral = document.getElementById("meta-geral");

function validarElementosResultados(elemento: HTMLElement | null): elemento is HTMLElement {
  if (!elemento) {
    console.error("Elementos não encontrados");
    return false;
  }
  return true;
}

function criarResultados(): void {
  if (!totalPaginas && !mediaPaginas && !classificacao && !metaSessao && !elementometaGeral) return;

  const total = calcularTotalPaginas(sessoes);
  const mediaTotal = calcularMediaPaginas(total, sessoes.length);
  const metaAtingidaSessao = contarSessoesAtingiramMeta(sessoes, metaPorSessao);
  const faltantes = calcularPaginasFaltantes(total, metaGeral);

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
  if (validarElementosResultados(elementometaGeral)) {
    elementometaGeral.textContent = faltantes === 0 ? "Meta atingida!" : `Faltam ${faltantes} págs`;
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
    spanPaginas.textContent = sessao.paginas.toString();
    paginasLidas.append("Páginas lidas: ", spanPaginas);

    const status = document.createElement("p");
    const spanStatus = document.createElement("span");
    spanStatus.className = "font-semibold text-primaria";
    spanStatus.textContent = verificarMeta(sessao.paginas, metaPorSessao);
    status.append("Status: ", spanStatus);

    article.append(titulo, data, paginasLidas, status);

    if (sessao.observacao) {
      const obs = document.createElement("p");
      obs.className = "text-sm text-slate-600 mt-2";
      obs.textContent = `Observação: ${sessao.observacao}`;
      article.append(obs);
    }

    containerCards.appendChild(article);
  });
}
criarCardsSessoes(sessoes);
const total = calcularTotalPaginas(sessoes);
const faltantes = calcularPaginasFaltantes(total, metaGeral);

const formSessao = document.getElementById("form-sessao");
const inputData = document.getElementById("data");
const inputPaginas = document.getElementById("paginas");
const inputObservacao = document.getElementById("observacao");
const feedbackFormulario = document.getElementById("feedback-formulario");

type ResultadoValidacao =
  | { valido: true; paginasNumero: number }
  | { valido: false; mensagem: string; campo?: "data" | "paginas" };

function validarNovaSessao(dataTexto: string, paginasTexto: string): ResultadoValidacao {
  if (!dataTexto || dataTexto.trim() === "") {
    return {
      valido: false,
      mensagem: "Informe a data da sessão de leitura.",
      campo: "data",
    };
  }

  if (!paginasTexto || paginasTexto.trim() === "") {
    return {
      valido: false,
      mensagem: "Informe a quantidade de páginas lidas.",
      campo: "paginas",
    };
  }

  const paginasNumero = Number(paginasTexto);

  if (Number.isNaN(paginasNumero) || paginasNumero <= 0) {
    return {
      valido: false,
      mensagem: "A quantidade de páginas deve ser maior que zero.",
      campo: "paginas",
    };
  }

  if (!Number.isInteger(paginasNumero)) {
    return {
      valido: false,
      mensagem: "Informe um número inteiro de páginas.",
      campo: "paginas",
    };
  }

  return { valido: true, paginasNumero };
}

type TipoFeedback = "erro" | "sucesso";

function exibirFeedback(mensagem: string, tipo: TipoFeedback): void {
  if (!feedbackFormulario) return;

  if (tipo === "erro") {
    feedbackFormulario.setAttribute("role", "alert");
    feedbackFormulario.setAttribute("aria-live", "assertive");
    feedbackFormulario.className = "text-sm font-medium text-red-600 min-h-5";
  } else {
    feedbackFormulario.setAttribute("role", "status");
    feedbackFormulario.setAttribute("aria-live", "polite");
    feedbackFormulario.className = "text-sm font-medium text-emerald-700 min-h-5";
  }

  feedbackFormulario.textContent = "";
  requestAnimationFrame(() => {
    feedbackFormulario.textContent = mensagem;
  });
}

function formatarDataBR(dataIso: string): string {
  const [ano, mes, dia] = dataIso.split("-");
  return `${dia}/${mes}/${ano}`;
}

function gerarProximoId(lista: SessaoLeitura[]): number {
  if (lista.length === 0) return 1;
  return Math.max(...lista.map(sessao => sessao.id)) + 1;
}

function adicionarSessao(dataIso: string, paginas: number, observacaoTexto: string): SessaoLeitura {
  const observacaoLimpa = observacaoTexto.trim();

  const novaSessao: SessaoLeitura = {
    id: gerarProximoId(sessoes),
    data: formatarDataBR(dataIso),
    paginas,
    ...(observacaoLimpa !== "" ? { observacao: observacaoLimpa } : {}),
  };

  sessoes.push(novaSessao);
  salvarSessoes(sessoes);

  // Re-renderiza cards e indicadores com os dados atualizados
  criarCardsSessoes(sessoes);
  criarResultados();

  return novaSessao;
}

if (
  formSessao instanceof HTMLFormElement &&
  inputData instanceof HTMLInputElement &&
  inputPaginas instanceof HTMLInputElement &&
  inputObservacao instanceof HTMLTextAreaElement
) {
  formSessao.addEventListener("submit", (event: SubmitEvent) => {
    // 1. Impede o recarregamento padrão da página
    event.preventDefault();

    // 2. Limpa estados anteriores de erro nos inputs
    inputData.removeAttribute("aria-invalid");
    inputPaginas.removeAttribute("aria-invalid");

    // 3. Valida os valores atuais
    const resultado = validarNovaSessao(inputData.value, inputPaginas.value);

    if (!resultado.valido) {
      exibirFeedback(resultado.mensagem, "erro");

      // Marca o campo inválido e move o foco para ele
      if (resultado.campo === "data") {
        inputData.setAttribute("aria-invalid", "true");
        inputData.focus();
      } else if (resultado.campo === "paginas") {
        inputPaginas.setAttribute("aria-invalid", "true");
        inputPaginas.focus();
      }
      return;
    }

    // 4. Adiciona a sessão e atualiza a interface
    const criada = adicionarSessao(
      inputData.value,
      resultado.paginasNumero,
      inputObservacao.value
    );

    // 5. Reseta o formulário e anuncia o sucesso
    formSessao.reset();
    exibirFeedback(
      `Sessão ${criada.id} adicionada com sucesso (${criada.paginas} páginas em ${criada.data}).`,
      "sucesso"
    );
    inputData.focus();
  });
}

console.group('Saída das funções');
console.log(`Total de páginas lidas: ${calcularTotalPaginas(sessoes)}`);
console.log(`Média de páginas lidas: ${calcularMediaPaginas(calcularTotalPaginas(sessoes), sessoes.length).toFixed(0)}`);
console.log(`Classificação: ${calcularClassificacao()}`);
console.log(`Sessões que atingiram a meta: ${contarSessoesAtingiramMeta(sessoes, metaPorSessao)}/${sessoes.length}`);
console.log(`Faltam ${faltantes} páginas para a meta geral.`);
console.groupEnd();