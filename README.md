# VibeSales ⚡

Seu copiloto de vendas para SaaS. Feito para devs que preferem programar a vender:
cadastre seu produto, escolha um vendedor de IA e venda copiando e colando mensagens.

**100% local** — sem backend. Produtos, vendedores, conversas e configurações ficam
no `localStorage` do navegador.

## Como funciona

1. **Produtos** — cadastre seu SaaS/micro-SaaS com um contexto rico para a IA
   (o que faz, para quem, planos, diferenciais).
2. **Vendedores** — crie personas com estilos diferentes (profissional, despojada,
   direta). Qualquer vendedor pode vender qualquer produto.
3. **Conversas** — descreva o cliente ("restaurante em frente à praia…"), gere a
   abordagem inicial com IA, copie e envie no canal (WhatsApp, Instagram…).
   Cole a resposta do cliente e gere a próxima mensagem do vendedor. Mensagens
   manuais também são possíveis, tanto do cliente quanto do vendedor.
4. **Dashboard** — vendas por produto, desempenho e conversão por vendedor,
   receita registrada.

## Geração de mensagens

- **IA do Chrome (Gemini Nano)** — gratuita e local, requer Google Chrome desktop 128+.
- **OpenRouter** — informe sua chave de API e o modelo (ex.: `anthropic/claude-haiku-4.5`)
  em Configurações.

## Rodando

```sh
npm install
npm run dev       # desenvolvimento
npm run build     # produção (dist/)
npm run preview   # serve o build
```

Stack: Vue 3 (Composition API + TypeScript), Pinia, Vue Router, Vite.
