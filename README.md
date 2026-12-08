# Contador de Tokens

Simulador de tokens e custo de conversas com IA (Claude e Grok). Cole uma conversa feita no chat e veja
quanto ela custaria via API, e por que conversas longas custam mais.

Tudo roda no navegador: sem API, sem chaves e sem enviar texto a lugar nenhum.

## O que ele mostra

- **Custo da Conversa:** soma do custo de todos os turnos.
- **Perguntas / Conversa:** quanto custaria se cada pergunta fosse feita numa conversa nova,
  e quanto isso economiza.
- **Tokens de Entrada e de Saída:** totais da conversa.
- **Tabela por turno:** entrada, saída, custo e custo acumulado.
- **Preços do modelo escolhido:** entrada e saída por 1 milhão de tokens, incluindo a faixa mais cara
  para prompts longos, quando existe.

## Como funciona

**Por que conversas longas custam mais:** o modelo não guarda memória entre as mensagens. A cada
pergunta, todo o histórico é enviado de novo como entrada:

```
entrada do turno n = system prompt + todos os turnos anteriores + pergunta do turno n
saída do turno n   = resposta do turno n
custo do turno n   = entrada × preço de entrada + saída × preço de saída
```

Assim, os tokens de entrada crescem a cada turno, e você paga por eles todas as vezes.

**Estimativa de tokens:** `tokens ≈ caracteres ÷ 4`. É uma aproximação. A contagem real depende do
tokenizador de cada modelo, e o custo real pode variar: tokens de raciocínio não aparecem no chat, e o
cache de prompt barateia entradas repetidas.

**Faixas de preço:** alguns modelos cobram mais quando o prompt é longo. Nesse caso, todos os tokens do
turno pagam a faixa mais cara.

## Modelos

Preços em US$ por 1 milhão de tokens, conferidos em 08/12/2026:

| Modelo | Entrada | Saída | Faixa mais cara |
|---|---|---|---|
| Claude Opus 5.5 | 4,00 | 20,00 | — |
| Claude Sonnet 5.5 | 2,00 | 10,00 | — |
| Claude Haiku 5.5 | 0,10 | 0,50 | acima de 100 mil tokens: 0,50 / 2,50 |
| Grok 4.7 | 2,00 | 6,00 | a partir de 200 mil tokens: 4,00 / 12,00 |
| Grok 4.3 | 1,25 | 2,50 | a partir de 200 mil tokens: 2,50 / 5,00 |

Os preços ficam em [`src/dominio/precos.json`](src/dominio/precos.json). Para incluir um modelo ou
atualizar um valor, basta editar esse arquivo, sem mexer no código.

## Rodar

Requer [Node.js](https://nodejs.org/) 24 ou mais recente.

```powershell
npm install
npm run dev
```

Abra `http://localhost:5173`. O app também fica disponível para outros aparelhos da mesma rede (celular,
notebook) em `http://<IP-do-computador>:5173`. O endereço aparece na linha "Network" do terminal.

**Na rede de casa:** com o [Portal Local](../portal-local) instalado, o app abre em
**http://contadortokens.local**, em qualquer aparelho do Wi-Fi. O portal serve a pasta `dist/`; depois de
mudar o app, gere o build de novo:

```powershell
npm run build
```

Se outro aparelho não conseguir abrir no Windows, libere a porta no firewall só para redes privadas.
Rode no PowerShell **como administrador**:

```powershell
New-NetFirewallRule -DisplayName "contador-tokens (5173)" -Direction Inbound -Protocol TCP -LocalPort 5173 -Action Allow -Profile Private
```

## Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento na rede local (porta 5173) |
| `npm test` | Testes das regras de cálculo (Vitest) |
| `npm run build` | Checagem de tipos e build de produção em `dist/` |
| `npm run preview` | Serve o build de produção na rede local |

## Estrutura

```
src/
  dominio/     regras de cálculo (estimativa, custo, faixas, comparativo), preços e testes
  estado.ts    conversa atual, salva no localStorage
  App.tsx      página única
docs/          especificações (spec 001: simulador; spec 002: modelos do Grok)
```

## Tecnologias

React, TypeScript e Vite. Testes com Vitest.

## Próximos passos

- Gráfico do crescimento dos tokens de entrada turno a turno.
- Janela de contexto e simulação de "esquecimento" das mensagens antigas.
- Reordenar turnos, conversão para R$, exportar e importar a conversa em JSON.
