import tabela from './precos.json';

/** Preços em US$ por 1 milhão de tokens. `ateTokens` = limite (inclusivo) de entrada da faixa; null = sem limite. */
export interface Faixa {
  ateTokens: number | null;
  entrada: number;
  saida: number;
}

export interface Provedor {
  nome: string;
  /** Nome do assistente exibido na interface (Claude, Grok). */
  assistente: string;
  conferidoEm: string;
  fonte: string;
  nota: string;
}

export interface Modelo {
  id: string;
  provedor: string;
  rotulo: string;
  janela: number;
  faixas: Faixa[];
}

export interface Turno {
  id: string;
  usuario: string;
  assistente: string;
}

export interface Conversa {
  system: string;
  turnos: Turno[];
}

export interface ResultadoTurno {
  entrada: number;
  saida: number;
  custo: number;
  acumulado: number;
  faixaElevada: boolean;
}

export interface Resultado {
  turnos: ResultadoTurno[];
  totalEntrada: number;
  totalSaida: number;
  custoTotal: number;
  /** R6: custo se cada pergunta fosse uma conversa nova (sem histórico). */
  custoSemHistorico: number;
}

export const PROVEDORES: Provedor[] = tabela.provedores;
export const MODELOS: Modelo[] = tabela.modelos;

export function provedorDe(modelo: Modelo): Provedor {
  return PROVEDORES.find((p) => p.nome === modelo.provedor) ?? PROVEDORES[0];
}

export const RAZAO_PADRAO = 4;
export const RAZAO_MIN = 2;
export const RAZAO_MAX = 6;

/** R1: tokens ≈ ceil(caracteres / razão). Caracteres = pontos de código Unicode. */
export function estimarTokens(texto: string, razao: number = RAZAO_PADRAO): number {
  const r = Math.min(RAZAO_MAX, Math.max(RAZAO_MIN, razao));
  const caracteres = Array.from(texto).length;
  return caracteres === 0 ? 0 : Math.ceil(caracteres / r);
}

/** R4: a faixa é escolhida pela entrada do turno e vale para todos os tokens do turno. */
export function faixaPara(modelo: Modelo, entrada: number): Faixa {
  return modelo.faixas.find((f) => f.ateTokens === null || entrada <= f.ateTokens) ?? modelo.faixas[modelo.faixas.length - 1];
}

/** R3: custo em US$ de um turno. */
export function custoTurno(modelo: Modelo, entrada: number, saida: number): number {
  const f = faixaPara(modelo, entrada);
  return (entrada * f.entrada + saida * f.saida) / 1_000_000;
}

/** R2, R3, R6: calcula tokens e custo por turno, acumulado e o comparativo sem histórico. */
export function calcular(conversa: Conversa, modelo: Modelo, razao: number = RAZAO_PADRAO): Resultado {
  const tSystem = estimarTokens(conversa.system, razao);
  let historico = 0;
  let acumulado = 0;
  let totalEntrada = 0;
  let totalSaida = 0;
  let custoSemHistorico = 0;

  const turnos = conversa.turnos.map((t) => {
    const u = estimarTokens(t.usuario, razao);
    const a = estimarTokens(t.assistente, razao);
    const entrada = tSystem + historico + u;
    const custo = custoTurno(modelo, entrada, a);
    acumulado += custo;
    totalEntrada += entrada;
    totalSaida += a;
    custoSemHistorico += custoTurno(modelo, tSystem + u, a);
    historico += u + a;
    return { entrada, saida: a, custo, acumulado, faixaElevada: faixaPara(modelo, entrada) !== modelo.faixas[0] };
  });

  return { turnos, totalEntrada, totalSaida, custoTotal: acumulado, custoSemHistorico };
}
