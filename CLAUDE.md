# CLAUDE.md — contador-tokens

Simulador web local, gratuito e de uso pessoal: o usuário cola uma conversa feita no chat e o app
estima os tokens e o custo que ela teria via API do Claude, com um painel didático sobre o custo de
conversas longas e a janela de contexto. Modelos do Claude (spec 001) e do Grok (spec 002).

## Regras
- **Spec leve:** a fonte da verdade são as specs em `docs/` (`spec.md` = 001, `spec-002-grok.md`). Sem spec aprovada (Status "Aprovada" e perguntas
  em aberto resolvidas), sem código. Mudança de escopo → atualizar a spec e o Histórico antes.
- **Sem API e sem servidor:** tudo roda no navegador, contagem só por estimativa. Nenhuma requisição
  externa, nenhuma API Key. Mudar isso exige nova spec aprovada.
- Preços em `precos.json` com data da conferência; ao atualizar, conferir nas páginas oficiais.
- Textos da interface e documentação em pt-BR. Ambiente Windows/PowerShell.

## Comandos
- `npm install` — dependências.
- `npm run dev` — servidor de desenvolvimento na rede local, porta 5173 (R12).
- `npm test` — testes unitários (Vitest) das regras de cálculo em `src/dominio/`.
- `npm run build` — checagem de tipos + build de produção em `dist/`; `npm run preview` serve o build na rede.

## Estrutura
- `src/dominio/` — funções puras (estimativa, custo, faixas, comparativo) + `precos.json` + testes.
- `src/estado.ts` — estado da conversa e persistência no `localStorage` (R11).
- `src/App.tsx`, `src/app.css` — página única.
