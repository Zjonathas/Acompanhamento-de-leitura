# Acompanhamento de Leitura

Aplicação web desenvolvida para monitorar o progresso de sessões de leitura do desafio *Dom Quixote*. Calcula o total de páginas lidas, a média por sessão, quantas sessões atingiram a meta de referência (30 páginas), a classificação do ritmo de leitura e permite cadastrar novas sessões com validação, persistência em `localStorage` e feedbacks acessíveis.

---

## Funcionalidades

- **Painel de acompanhamento (`src/index.html`):**
  - Apresentação do desafio, meta de referência (30 páginas por sessão), meta geral de referência (180 páginas no total) e benefícios da leitura diária.
  - Renderização dinâmica dos cards de cada sessão com data, páginas lidas, status da meta e observação opcional.
  - Cálculo automático dos indicadores de desempenho final: **Total lido**, **Média de páginas**, **Classificação**, **Metas atingidas** e **Meta geral** (páginas faltantes).
- **Cadastro de novas sessões (`src/cadastro.html`):**
  - Formulário para registrar data, quantidade de páginas lidas e observação opcional.
  - Validação completa via `validarNovaSessao()` rejeitando campos vazios, valores não numéricos (`NaN`), números menores ou iguais a zero (`<= 0`) e números não inteiros.
  - Persistência das sessões no navegador com `localStorage` (chave `sessoes-leitura`), mantendo os dados sincronizados entre `cadastro.html` e `index.html`.
  - **Acessibilidade:** feedbacks em região viva (`aria-live="polite"` / `aria-live="assertive"` com `role="status"` / `role="alert"` e `aria-atomic="true"`), marcação de campos inválidos com `aria-invalid="true"` e redirecionamento automático de foco.

---

## Tecnologias Utilizadas

- **HTML5** semântico e acessível
- **Tailwind CSS v4** (`@tailwindcss/cli`)
- **TypeScript** (`strict: true`, compilado para ES2022)
- **LocalStorage API** para persistência no cliente
- **Docker & Docker Compose** (com Nginx para servir a aplicação localmente)

---

## Estrutura do Projeto

```text
├── src/
│   ├── index.html       # Página principal (sobre, cards das sessões e desempenho final)
│   ├── cadastro.html    # Página com formulário acessível de cadastro de sessões
│   ├── script.ts        # Lógica de domínio, validação, DOM, acessibilidade e localStorage
│   ├── input.css        # Configuração de tema e diretivas do Tailwind CSS v4
│   └── output.css       # CSS compilado pelo Tailwind
├── dist/
│   └── script.js        # JavaScript compilado a partir de src/script.ts (ignorado no Git)
├── package.json         # Scripts de build, dev e checagem de tipos
├── tsconfig.json        # Configuração do compilador TypeScript
├── Dockerfile           # Imagem de desenvolvimento
└── compose.yaml         # Orquestração dos serviços dev + web (Nginx na porta 8080)
```

---

## Como Executar

### 1. Executando localmente (Node.js)

Instale as dependências:

```bash
npm install
```

Scripts disponíveis no `package.json`:

| Comando | Descrição |
| :--- | :--- |
| `npm run dev` | Executa em paralelo o watch do Tailwind CSS (`dev:css`) e do TypeScript (`dev:ts`). |
| `npm run dev:css` | Observa `src/input.css` e gera `src/output.css` continuamente. |
| `npm run dev:ts` | Compila `src/script.ts` para `dist/script.js` em modo watch. |
| `npm run build` | Gera o CSS minificado e compila o TypeScript para produção. |
| `npm run check` | Verifica apenas a tipagem do TypeScript (`tsc --noEmit`). |

Após compilar (`npm run build` ou `npm run dev`), abra `src/index.html` com um servidor local (ex.: Live Server) ou utilize o Docker Compose abaixo.

### 2. Executando com Docker Compose

```bash
docker compose up --build
```

Acesse a aplicação em `http://localhost:8080`.

---

## Modelagem de Dados (`src/script.ts`)

```ts
interface SessaoLeitura {
  readonly id: number;
  data: string;
  paginas: number;
  observacao?: string;
}
```

Tipos auxiliares utilizados no projeto:

- `ClassificaRitmo`: `"Nenhuma classificação" | "Leitura intensa" | "Bom ritmo" | "Ritmo inicial" | "Abaixo da meta"`
- `SituacaoSessao`: `"Atingiu a meta" | "Abaixo da meta" | "Nenhuma leitura realizada"`
- `ResultadoValidacao`: união discriminada que retorna `{ valido: true; paginasNumero: number }` ou `{ valido: false; mensagem: string; campo?: "data" | "paginas" }`
- `TipoFeedback`: `"erro" | "sucesso"`

---

## Tabelas de Saídas Lógicas das Condicionais (`src/script.ts`)

Abaixo estão detalhadas as saídas lógicas das principais estruturas condicionais (`if`, `else if`, `else`) implementadas na aplicação.

### A. Validação da Lista — `calcularTotalPaginas(listadeSessoes)`

**Expressão no código:**
```ts
if (!listadeSessoes || listadeSessoes.length === 0) {
  return soma; // 0
}
```

| Cenário de Entrada (`listadeSessoes`) | `!listadeSessoes` | `listadeSessoes.length === 0` | Avaliação Geral (`\|\|`) | Saída / Retorno Lógico |
| :--- | :---: | :---: | :---: | :--- |
| `[]` *(array vazio)* | `false` | `true` | **`true`** | Retorna `0` |
| `[{ id: 1, ..., paginas: 10 }, { id: 2, ..., paginas: 20 }]` | `false` | `false` | **`false`** | Percorre a lista com `for` e retorna a soma (`30`) |

---

### B. Classificação de Desempenho — `calcularClassificacao()`

Com base na meta de referência `metaPorSessao = 30`:
- **75% da meta:** `30 * 0.75 = 22.5`
- **50% da meta:** `30 * 0.50 = 15.0`
- **25% da meta:** `30 * 0.25 = 7.5`

| Estrutura Condicional | Expressão Avaliada | Faixa da Média (`media`) | Condição Booleana | Saída / Retorno Lógico |
| :--- | :--- | :--- | :---: | :--- |
| `if` | `!media \|\| isNaN(media) \|\| media === 0` | `media === 0` ou `NaN` | `true` | `"Nenhuma classificação"` |
| `else if` | `media >= metaPorSessao * 0.75` | `media >= 22.5` | `true` | `"Leitura intensa"` |
| `else if` | `media >= metaPorSessao * 0.5` | `15.0 <= media < 22.5` | `true` | `"Bom ritmo"` |
| `else if` | `media >= metaPorSessao * 0.25` | `7.5 <= media < 15.0` | `true` | `"Ritmo inicial"` |
| `else` | *(demais casos válidos)* | `0 < media < 7.5` | `true` | `"Abaixo da meta"` |

---

### C. Situação Individual da Sessão — `verificarMeta(paginas, meta)`

| Estrutura Condicional | Expressão Avaliada | Condição | Saída / Retorno Lógico |
| :--- | :--- | :--- | :--- |
| `if` | `paginas == 0 \|\| paginas == null \|\| paginas == undefined` | Nenhuma página lida | `"Nenhuma leitura realizada"` |
| `else if` | `paginas >= meta` | `paginas >= 30` | `"Atingiu a meta"` |
| `else` | *(demais valores)* | `0 < paginas < 30` | `"Abaixo da meta"` |

---

### D. Validação do Formulário — `validarNovaSessao(dataTexto, paginasTexto)`

| Regra Verificada | Expressão Avaliada | Exemplo de Entrada Inválida | Retorno (`ResultadoValidacao`) |
| :--- | :--- | :--- | :--- |
| Data vazia | `!dataTexto \|\| dataTexto.trim() === ""` | `""` ou `"   "` | `{ valido: false, mensagem: "Informe a data da sessão de leitura.", campo: "data" }` |
| Páginas vazias | `!paginasTexto \|\| paginasTexto.trim() === ""` | `""` ou `"   "` | `{ valido: false, mensagem: "Informe a quantidade de páginas lidas.", campo: "paginas" }` |
| Não numérico ou `<= 0` | `Number.isNaN(paginasNumero) \|\| paginasNumero <= 0` | `"0"`, `"-5"`, `"abc"` | `{ valido: false, mensagem: "A quantidade de páginas deve ser maior que zero.", campo: "paginas" }` |
| Número não inteiro | `!Number.isInteger(paginasNumero)` | `"12.5"` | `{ valido: false, mensagem: "Informe um número inteiro de páginas.", campo: "paginas" }` |
| Dados válidos | *(todas as validações passaram)* | `data = "2026-12-08"`, `paginas = "30"` | `{ valido: true, paginasNumero: 30 }` |

---

## Tabela de Testes

| | Cenário Testado | Entrada / Ação | Resultado Esperado | Status |
| :--- | :--- | :--- | :--- | :---: |
|  | Carga inicial da página (`index.html`) | Acessar com `localStorage` limpo (6 sessões iniciais: 10, 10, 20, 30, 15, 0) | Exibe 6 cards; Total `85`, Média `14`, Classificação `Ritmo inicial`, Metas `1/6` e Meta geral `Faltam 95 págs`. | Aprovado |
|  | Cadastro de sessão válida com observação | Data `2026-12-14`, Páginas `30`, Observação `"Capítulo 10"` | Salva no `localStorage`, exibe feedback de sucesso, renderiza Sessão 7 com observação, Total sobe para `115` e Meta geral atualiza para `Faltam 65 págs`. | Aprovado |
|  | Rejeição de páginas `<= 0` | Data válida e Páginas `0` ou `-5` | Bloqueia envio, marca `aria-invalid="true"`, move o foco e exibe erro `"A quantidade de páginas deve ser maior que zero."`. | Aprovado |
|  | Campos vazios ou decimais | Data vazia, Páginas vazias ou `12.5` | Bloqueia envio com mensagens específicas (`Informe a data...`, `Informe a quantidade...` ou `Informe um número inteiro...`), sem alterar a lista. | Aprovado |
|  | Conclusão da meta geral (`180` págs) | Registrar sessões até atingir `total >= 180` | Cálculo usa `Math.max(0, 180 - total)`, evitando números negativos, e exibe `"Meta atingida!"`. | Aprovado |
|  | Estado vazio da coleção | Executar `criarCardsSessoes([])` ou limpar lista em memória | Exibe a mensagem `"Nenhuma sessão registrada"` no container de cards. | Aprovado |
|  | Acessibilidade, tipagem e Docker | Navegar por `Tab`/`Enter`, rodar `npm run check` e `docker compose up` | Foco visível em links/botões, `tsc --noEmit` passa com 0 erros e aplicação servida na porta `8080`. | Aprovado |

---

## Paleta de Cores

| Cor | Código Hexadecimal | Variável CSS |
| :--- | :---: | :--- |
| Primária | `#2F39A9` | `--color-primaria` |
| Secundária | `#2E6FA0` | `--color-secundaria` |
| Terciária | `#49A4BB` | `--color-terciaria` |
| Quartenária | `#3730A3` | `--color-quartenaria` |
| Destaque | `#15D8B3` | `--color-destaque` |

---

## Integrantes

- **Jonathas Emanuel**
- **André Luís**

Turma de TSI • 2026
