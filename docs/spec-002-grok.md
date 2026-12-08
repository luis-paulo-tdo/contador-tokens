# Spec 002 — Modelos da xAI (Grok) na simulação

| Campo | Valor |
|---|---|
| Status | Em implementação |
| Depende de | Spec 001 (MVP) |
| Última atualização | 2026-12-08 |

## Contexto
A spec 001 deixou o Grok para depois. Como o app não usa API (só estimativa), incluir o Grok é
acrescentar seus modelos e preços à tabela e permitir escolher o provedor.

## Objetivo
Simular tokens e custo de conversas com os modelos da xAI (Grok) com as mesmas regras da spec 001.

## Histórias de usuário
- **H1.** Como usuário, quero escolher um modelo do Grok e ver tokens e custo simulados da conversa.
- **H2.** Como usuário, quero comparar o custo da mesma conversa entre um modelo do Claude e um do Grok
  trocando o modelo no seletor.

## Regras de negócio
- **R1.** Valem todas as regras da spec 001 (estimativa, entrada com histórico, custo, faixas,
  comparativo, privacidade, rede local).
- **R2. Tabela:** cada modelo em `precos.json` passa a ter `provedor` (Anthropic, xAI) e o nome do
  assistente (Claude, Grok). Fonte e data de conferência por provedor. Valores iniciais (US$ por 1M,
  preços globais da xAI, conferidos em 2026-12-08):

  | Modelo | Janela | Entrada | Saída |
  |---|---|---|---|
  | `grok-4.7` | 500k | 2,00 (4,00 ≥ 200k) | 6,00 (12,00 ≥ 200k) |
  | `grok-4.3` | 1M | 1,25 (2,50 ≥ 200k) | 2,50 (5,00 ≥ 200k) |

- **R3. Faixa da xAI:** prompt com **200 mil tokens ou mais** paga a faixa mais cara em todos os tokens
  do turno (na tabela: faixa base até 199.999).
- **R4. Interface:** o seletor agrupa os modelos por provedor; o rótulo do campo de resposta e os textos
  usam o nome do assistente do modelo escolhido (Claude ou Grok).
- **R5. Registro:** a data de conferência e a observação sobre preços globais (o endpoint dos EUA da xAI
  cobra um adicional regional) ficam em `precos.json`, sem exibição na tela.

## Critérios de aceite
- **CA-002-01** — Dado o seletor, então aparecem os grupos "Anthropic" e "xAI" com seus modelos.
- **CA-002-02** — Dado `grok-4.7`, uma entrada de 199.999 tokens usa US$ 2/6 e uma de 200.000 usa
  US$ 4/12 em todo o turno (teste unitário).
- **CA-002-03** — Ao escolher um modelo do Grok, o campo de resposta passa a se chamar "Grok" e todos
  os números se recalculam na hora.
- **CA-002-04** — Uma conversa salva com um modelo do Grok é restaurada ao recarregar a página.
- **CA-002-05** — `npm test` passa.

## Fora de escopo
- API da xAI (`tokenize-text`) e tokenizador real do Grok: a estimativa é a mesma da spec 001.
- Preço de entrada em cache e adicional regional dos EUA.
- Modelos de imagem, voz e vídeo.

## Histórico
| Data | Mudança |
|---|---|
| 2026-12-08 | Criada e aprovada a pedido do usuário; Status → Em implementação |
| 2026-12-08 | R5: sem rodapé na tela; data e observação só em `precos.json` |
