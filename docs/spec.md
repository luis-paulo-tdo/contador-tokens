# Spec 001 — Simulador de tokens e custo de conversas (Claude)

| Campo | Valor |
|---|---|
| Status | Em implementação (MVP) |
| Depende de | — |
| Última atualização | 2026-12-08 |

## Contexto
Quem usa IA pelo chat (claude.ai, grok.com) não vê tokens nem custo. O app torna isso visível de forma
didática: o usuário cola uma conversa feita no chat e o app **simula** quantos tokens ela teria
consumido via API, quanto custaria e por que conversas longas ficam mais caras e "esquecem" coisas.

Viabilidade verificada em 2026-12-08:
- A contagem exata do Claude (`POST /v1/messages/count_tokens`) é gratuita, mas **exige saldo de
  créditos na conta** (spike: conta sem créditos recebe 400 "credit balance is too low").
- **Decisão:** o app não usa nenhuma API. Toda contagem é **estimada** a partir dos textos trocados.
  Sem servidor, sem API Key, custo zero.

## Objetivo
App web local, pequeno e elegante, gratuito e de uso pessoal, que estima os tokens de uma conversa com
o Claude, calcula o custo simulado por turno e acumulado, e ilustra o crescimento do custo e o limite da
janela de contexto.

## Histórias de usuário
- **H1.** Como usuário, quero colar os turnos de uma conversa (usuário/assistente) e escolher o modelo
  do Claude, para ver uma estimativa de tokens por turno.
- **H2.** Como usuário, quero ver o custo simulado de cada turno e o custo acumulado da conversa.
- **H3.** Como usuário, quero ver num gráfico que cada turno reenvia o histórico inteiro, para entender
  por que conversas longas custam mais.
- **H4.** Como usuário, quero comparar "uma conversa longa" com "uma conversa nova por pergunta".
- **H5.** Como usuário, quero ver quanto da janela de contexto foi usado e, num modo de simulação com
  janela pequena, quais mensagens antigas "caem" da memória do modelo.
- **H6.** Como usuário, quero exportar e importar a conversa em JSON para reaproveitar exemplos.

## Regras de negócio
- **R1. Estimativa de tokens** de um texto = `ceil(caracteres / razão)`, com `razão` **fixa em 4**
  caracteres por token (não ajustável na tela). Caracteres contados como pontos de código
  Unicode (acentos contam 1). Texto vazio = 0.
- **R2. Tokens de entrada do turno n** = system prompt (se houver) + todos os turnos anteriores
  (usuário e assistente) + mensagem do usuário do turno n. **Tokens de saída do turno n** = resposta do
  assistente do turno n.
- **R3. Custo do turno** = entrada × preço de entrada + saída × preço de saída (por 1 milhão de tokens).
  **Custo acumulado** = soma dos turnos.
- **R4. Faixas de preço por tamanho:** quando o modelo tem preço por faixa (Claude Haiku 5.5 acima de
  100 mil tokens de prompt), a faixa é escolhida pela entrada do turno e vale para **todos** os tokens
  daquele turno.
- **R5. Tabela de modelos** em `precos.json` (modelo, rótulo, janela de contexto, preços por faixa, data
  da conferência), editável sem mexer no código. A data aparece na tela. Valores iniciais (US$ por 1M):

  | Modelo | Janela | Entrada | Saída |
  |---|---|---|---|
  | `claude-opus-5-5` | 1M | 4,00 | 20,00 |
  | `claude-sonnet-5-5` | 1M | 2,00 | 10,00 |
  | `claude-haiku-5-5` | 1M | 0,10 (0,50 > 100k) | 0,50 (2,50 > 100k) |

- **R6. Comparativo (H4):** custo "conversa nova por pergunta" = soma, por turno, de
  (system prompt + usuário n como entrada + assistente n como saída), sem histórico.
- **R7. Janela de contexto (H5):** barra mostra entrada do último turno ÷ janela do modelo. No modo
  simulação o usuário define uma janela pequena (padrão 2.000 tokens); turnos inteiros mais antigos são
  descartados até caber (o system prompt nunca sai) e aparecem riscados como "fora da janela".
- **R8. Transparência:** o custo da conversa exibe o selo "estimativa" (com dica "caracteres ÷ 4").
  Sem notas de rodapé nem textos explicativos na tela do MVP.
- **R9. Moeda:** valores em US$; conversão opcional para R$ com cotação informada manualmente.
- **R10. Textos didáticos curtos** (pt-BR) junto aos gráficos explicam: reenvio do histórico, janela de
  contexto, efeito "perdido no meio", e que o custo real via API pode ser maior (tokens de raciocínio
  não aparecem no chat) ou menor (cache de prompt).
- **R11. Privacidade:** tudo roda no navegador; nenhum texto sai do aparelho de quem usa. A conversa atual fica no
  `localStorage` para sobreviver a um recarregamento, com botão "Limpar".

- **R12. Rede local:** na rede de casa o app é aberto em `http://contadortokens.local`, servido pelo
  `portal-local` a partir da pasta `dist/` (build de produção). O `npm run dev`/`preview` continua na
  rede pela porta 5173, para desenvolvimento. Uso só em rede doméstica confiável; nada é exposto à
  internet.

## Entregas
1. **MVP (primeira entrega):** H1 e H2 — system prompt opcional, um campo por mensagem (adicionar e
   remover turnos), seleção de modelo, tabela de tokens e custo por turno, total acumulado e o
   comparativo de R6 como card ("Perguntas / Conversa", com o % a menos); R11 (localStorage) e R12. Critérios: 01, 02, 03, 04, 07,
   09, 10, 11, 12.
2. **Entrega 2:** H3–H6 — gráficos, janela de contexto e simulação de esquecimento, reordenar turnos,
   conversão para R$, exportar/importar, textos didáticos (R10). Critérios restantes.

## Critérios de aceite
- **CA-001-01** — Dado o projeto clonado no Windows, quando executo `npm install` e `npm run dev`, então
  o app abre em `http://localhost:5173` em português.
- **CA-001-02** — Dado o texto "abcdefghij" (10 caracteres), então a estimativa é 3 tokens (R1, teste
  unitário).
- **CA-001-03** — Dada uma conversa de 3 turnos e o modelo `claude-sonnet-5-5`, então vejo entrada,
  saída e custo por turno e o acumulado, conforme R2–R3 (teste unitário com números fixos).
- **CA-001-04** — Dado `claude-haiku-5-5` e um turno com entrada acima de 100 mil tokens, então todo o
  turno usa a faixa mais cara (R4, teste unitário).
- **CA-001-05** — Dada uma conversa de N turnos, então o gráfico mostra a entrada por turno crescendo e
  o comparativo de R6, com a diferença em US$ e em %.
- **CA-001-06** — Dado o modo simulação com janela de 2.000 tokens, quando a conversa passa disso, então
  os turnos mais antigos aparecem riscados como "fora da janela" e o system prompt permanece (R7).
- **CA-001-07** — Quando mudo o modelo ou edito uma mensagem, então todos os números e
  gráficos se atualizam na hora.
- **CA-001-08** — Quando exporto a conversa e importo o arquivo, então os turnos e o modelo são restaurados
  (H6).
- **CA-001-09** — Quando recarrego a página, a conversa continua lá; quando clico em "Limpar", ela some
  (R11).
- **CA-001-10** — Quando inspeciono o tráfego de rede do navegador, então nenhuma requisição externa é
  feita (R11).
- **CA-001-11** — Quando executo `npm test`, então os testes passam.
- **CA-001-12** — Com o `portal-local` rodando e o build gerado, quando abro `http://contadortokens.local`
  em outro aparelho da mesma rede, então o app carrega e funciona (R12).

## Fora de escopo
- Qualquer chamada a API (contagem exata ou geração de texto). Pode virar spec futura se a conta tiver
  créditos: contagem exata via `count_tokens` para calibrar a razão de R1.
- **Grok (xAI): spec 002**, depois desta concluída. Sem API, resume-se a novas linhas em `precos.json`
  (grok-4.7: US$ 2/6 por 1M, janela 500k; faixa ≥ 200k a 4/12) e à seleção do provedor.
- Servidor, hospedagem na internet, contas de usuário, banco de dados, Docker.
- Imagens e PDFs.

## Perguntas em aberto
- [x] **Q1.** `count_tokens` funciona sem créditos? → **Não** (spike 2026-12-08). Decisão: só
  estimativa, sem API.
- [x] **Q2.** Stack? → **Vite + React + TypeScript**, só frontend (página estática), gráficos com
  **Recharts**, testes com **Vitest**.
- [x] **Q3.** Entrada da conversa? → **Um campo por mensagem** (usuário/assistente), com botões para
  adicionar, remover e reordenar turnos, e um campo opcional de system prompt.

## Notas de implementação
Esboço (a confirmar no plano):
- `src/dominio/`: funções puras — estimativa (R1), custo e faixas (R2–R4), comparativo (R6), janela
  (R7) — cobertas por testes unitários.
- `src/precos.json`: tabela de modelos (R5).
- `src/ui/`: página única com três áreas — Conversa, Custo por turno, Painel didático (gráficos).

## Histórico
| Data | Mudança |
|---|---|
| 2026-12-08 | Criada a partir do estudo de viabilidade |
| 2026-12-08 | Escopo reduzido ao Claude; Grok vai para a spec 002 |
| 2026-12-08 | Spike Q1: `count_tokens` exige saldo de créditos |
| 2026-12-08 | Decisão: só estimativa, sem API nem servidor; spec reescrita como simulador |
| 2026-12-08 | Q2 (Vite + React + TS, Recharts, Vitest) e Q3 (um campo por mensagem) resolvidas; Status → Aprovada |
| 2026-12-08 | Entregas divididas (MVP + entrega 2); R12 e CA-001-12: acesso pela rede local; Status → Em implementação |
| 2026-12-08 | R6 inclui o system prompt em cada conversa nova |
| 2026-12-08 | Pedido do usuário: razão fixa em 4 (R1), sem notas explicativas na tela (R8), comparativo como card |
| 2026-12-08 | Pedido do usuário: título "Contador de Tokens", sem subtítulo; seletor só com o nome do modelo e preços numa legenda abaixo |
| 2026-12-08 | R12/CA-001-12: acesso na rede pelo `portal-local` em `http://contadortokens.local` |
