# VibeSales — Plano de Execução

**Data:** 2026-08-11
**Status:** ✅ Executado e verificado
**Origem:** reconstruído a partir do roteiro de tarefas usado durante a implementação (o trabalho foi conduzido direto a partir do `/goal`, sem plano em arquivo prévio).

---

## 1. Objetivo

Aplicativo IA-first que ajuda desenvolvedores — geralmente introvertidos — a vender seus
sistemas, SaaS e micro-SaaS. O usuário gera mensagens de venda com IA, **copia e cola**
manualmente no canal do cliente (WhatsApp, Instagram, etc.), cola de volta a resposta do
cliente, e o "vendedor" de IA escreve a próxima mensagem sempre focando em conquistar a venda.

### Restrições dadas
- Stack **Vue 3**.
- **100% local**, sem backend.
- Tema **moderno, profissional e leve** — sem cara de Bootstrap nem de "app gerado por IA".
- Decisões de arquitetura e design delegadas ao agente.

---

## 2. Decisões de arquitetura

| Decisão | Escolha | Justificativa |
|---|---|---|
| Framework | Vue 3 + Composition API + `<script setup lang="ts">` | Exigido; TS dá contratos explícitos entre componentes |
| Estado | Pinia (setup stores) | Estado compartilhado entre rotas (produtos, vendedores, conversas, config) |
| Rotas | Vue Router com **hash history** | Build estático funciona em qualquer hospedagem, sem regra de rewrite no servidor |
| Build | Vite, `base: './'` | Caminhos relativos: `dist/` roda de qualquer subpasta |
| Persistência | `localStorage` via wrapper `services/storage.ts` | Requisito 100% local; wrapper isola JSON.parse/quota e degrada para memória |
| Estilo | CSS próprio com design tokens em `assets/main.css` + `<style scoped>` | Requisito de não parecer Bootstrap; sem dependência de framework CSS |
| Ícones / fonte | `lucide-vue-next` + `@fontsource-variable/inter` (empacotada) | Traço fino e neutro; fonte local mantém o app offline-first |

### Nomenclatura: "systemPrompt" é o termo correto?

Parcialmente — decisão registrada porque afeta a UI:

- **Vendedor** → é de fato um *system prompt* (instruções de comportamento). Rotulado como
  **"Persona (instruções para a IA)"**.
- **Produto** → é *contexto* / conhecimento factual, não instrução. Rotulado como
  **"Contexto para a IA"**.

Os dois são **compostos em um único system prompt** em tempo de geração, junto com canal,
contexto do cliente e regras fixas de venda (ver §4).

---

## 3. Modelo de dados (`src/types.ts`)

```
Product       id, name, tagline, context, price, url, createdAt
Seller        id, name, emoji, color, persona, createdAt
Conversation  id, productId, sellerId, channel, clientName, clientContext,
              status: 'active'|'won'|'lost', saleValue, messages[], createdAt, updatedAt
Message       id, author: 'seller'|'client', content, aiGenerated, createdAt
AppSettings   provider: 'chrome'|'openrouter', openRouterApiKey, openRouterModel
```

Relação chave: **vendedores atuam em qualquer produto** — a conversa é quem amarra o par
(`productId` + `sellerId`), permitindo comparar desempenho de personas por produto.

---

## 4. Camada de IA (`src/services/ai/`)

Dois provedores atrás de **uma interface única de streaming**, para que a UI não conheça o backend:

```
generateStream(request, settings, options) → AsyncGenerator<string>
```

| Arquivo | Responsabilidade |
|---|---|
| `prompts.ts` | Monta o system prompt e o histórico; sem I/O |
| `chromeAi.ts` | Gemini Nano via Prompt API (`LanguageModel`, fallback `window.ai`) |
| `openrouter.ts` | `POST /chat/completions` com `stream: true`, parsing de SSE |
| `errors.ts` | `AiError` — erros já em linguagem amigável, prontos para a UI |
| `index.ts` | Roteia por `settings.provider`; expõe `testProvider()` |

### Composição do system prompt
1. Identidade: "Você é {vendedor}, uma pessoa real vendendo em {canal}."
2. Persona do vendedor.
3. Contexto do produto (nome, resumo, descrição, preço, link).
4. Contexto do cliente (nome + descrição livre).
5. **Regras fixas:** mensagem curta no tom do canal; PT-BR; avançar a venda sem ser
   insistente; **nunca inventar preços/prazos/recursos fora da descrição**; sem markdown;
   responder só com a mensagem, sem aspas nem assinatura.

Histórico convertido para turnos `assistant` (vendedor) / `user` (cliente), com mensagens
consecutivas do mesmo autor mescladas.

### Tratamento de erros exigido pelo goal
- **Chrome:** detecta ausência da API e informa que a IA integrada só existe no Chrome
  desktop 128+; cobre também `downloadable`/`downloading` com progresso de download.
- **OpenRouter:** mensagens específicas para 401 (chave inválida), 402 (sem créditos),
  404 (modelo inexistente), 429 (rate limit) e falha de rede.

---

## 5. Etapas de execução

| # | Etapa | Entrega |
|---|---|---|
| 1 | Scaffold | `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html` |
| 2 | Base de dados | `types.ts`, `utils/` (id, format, channels, stats), `services/storage.ts`, 4 stores Pinia |
| 3 | Camada de IA | `services/ai/*`, `composables/useAiGeneration.ts`, `useClipboard.ts` |
| 4 | Design system + shell | `assets/main.css` (tokens + botões/forms/cards/badges), `App.vue`, `AppSidebar.vue`, componentes `ui/` |
| 5 | Produtos e Vendedores | CRUD completo com modais, cards e confirmação de exclusão |
| 6 | Conversas + Chat | Lista com filtros, criação, e a tela de chat (núcleo do produto) |
| 7 | Dashboard + Configurações | Métricas, vendas por produto, desempenho por vendedor, seleção de provedor |
| 8 | Verificação | Typecheck, build e teste do fluxo real no navegador |

---

## 6. Telas

### Dashboard (`/`)
KPIs (conversas, vendas fechadas, taxa de conversão, receita), vendas por produto com
barras comparativas e tabela de desempenho por vendedor. Empty state de boas-vindas.

### Conversas (`/conversas`) e Chat (`/conversas/:id`)
O chat é o núcleo. Fluxo implementado:

1. **Primeira mensagem** — painel com duas abas: **Gerar com IA** (usa persona + contexto
   do cliente, com campo de orientação extra opcional) ou **Escrever manualmente**.
2. **Copiar** — botão com feedback "Copiado!" em toda mensagem do vendedor.
3. **Colar resposta do cliente** — textarea com botão de colar da área de transferência.
4. **Gerar resposta** — o botão muda de rótulo conforme o contexto: *"Gerar resposta do
   vendedor"* quando o cliente respondeu, *"Gerar follow-up"* quando não respondeu.
5. **Entrada manual** — alternador Cliente/Vendedor permite registrar respostas simples
   sem gastar IA (requisito explícito do goal).
6. **Extras:** streaming com botão Parar, regerar última mensagem, editar/excluir mensagem,
   orientação opcional para a IA por mensagem.
7. **Status:** Em andamento / Venda fechada (com valor em R$) / Perdida — o modal de valor
   confirma antes de gravar, e o `<select>` só muda depois da confirmação.

Tag de canal (WhatsApp, Instagram, Facebook, LinkedIn, E-mail, Telegram, Outro) definida na
criação e exibida como badge colorido na lista e no cabeçalho do chat.

### Produtos (`/produtos`, `/produtos/:id`)
CRUD; a página de detalhe traz KPIs do produto, **desempenho dos vendedores naquele
produto** e a lista de conversas — atendendo ao "acessar um produto e ver como os vendedores
estão se saindo".

### Vendedores (`/vendedores`)
CRUD com avatar (emoji + cor), persona e três modelos prontos (Profissional, Despojado,
Direto ao ponto). Semeado na primeira execução com **Helena 🎯** (consultiva) e
**Rafa 🤙** (despojado), ambos editáveis.

### Configurações (`/config`)
Seleção do provedor com status de disponibilidade da IA do Chrome verificado em tempo real;
campos de chave (mascarada) e modelo do OpenRouter com sugestões; botão **Testar geração**.

---

## 7. Design

- Paleta quente: fundo `#f6f6f4`, tinta `#1b1917`, ação primária preto-quente, acento
  verde-esmeralda; semânticas discretas para status.
- Tipografia Inter Variable, escala compacta (13–15px), *letter-spacing* negativo nos títulos.
- Raios 8–14px, sombras sutis, sem gradientes nem cores saturadas.
- Ações destrutivas e de edição aparecem no hover dos cards, mantendo a interface calma.
- **Responsivo:** sidebar em desktop; `BottomNav` em telas ≤768px.

---

## 8. Verificação realizada

- `npm run typecheck` (vue-tsc) — sem erros.
- `npm run build` — sem erros.
- **Fluxo real no navegador (Chrome DevTools MCP):** cadastro de produto → criação de
  conversa com contexto de cliente → geração da abordagem inicial com streaming → objeção de
  preço colada como cliente → geração da resposta do vendedor → venda fechada em R$ 79 →
  números conferidos no dashboard. Console sem erros; `localStorage` limpo ao final.
- Caminhos de erro exercitados: Gemini Nano indisponível (mensagem orientando
  `chrome://flags` ou OpenRouter) e OpenRouter sem chave configurada.

**Observação de ambiente:** neste Chrome a API `LanguageModel` existe mas o modelo retorna
`unavailable`; o streaming foi validado com um stub da API, e o caminho real do OpenRouter
depende apenas de o usuário informar sua chave.

---

## 9. Fora do escopo desta entrega

Envio automático de mensagens (o copiar-e-colar manual é intencional e evita bloqueio nas
plataformas), múltiplos usuários, sincronização em nuvem, importação/exportação de dados e
testes automatizados.
