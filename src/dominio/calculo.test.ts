import { describe, expect, it } from 'vitest';
import { calcular, custoTurno, estimarTokens, MODELOS, PROVEDORES, provedorDe, type Conversa, type Modelo } from './calculo';

const modelo = (id: string): Modelo => MODELOS.find((m) => m.id === id)!;

describe('estimarTokens (R1)', () => {
  it('CA-001-02: 10 caracteres → 3 tokens com razão 4 e 5 tokens com razão 2', () => {
    expect(estimarTokens('abcdefghij', 4)).toBe(3);
    expect(estimarTokens('abcdefghij', 2)).toBe(5);
  });

  it('texto vazio vale 0 e acentos contam 1 caractere', () => {
    expect(estimarTokens('', 4)).toBe(0);
    expect(estimarTokens('ação', 4)).toBe(1);
    expect(estimarTokens('olá👋', 1)).toBe(2); // razão limitada a 2; 4 pontos de código
  });
});

describe('calcular (R2, R3, R6) — CA-001-03', () => {
  // Razão 1 é limitada a 2; usamos razão 2 e textos de tamanho par para números exatos.
  const conversa: Conversa = {
    system: 'x'.repeat(20), // 10 tokens
    turnos: [
      { id: '1', usuario: 'u'.repeat(40), assistente: 'a'.repeat(200) }, // 20 / 100
      { id: '2', usuario: 'u'.repeat(60), assistente: 'a'.repeat(400) }, // 30 / 200
      { id: '3', usuario: 'u'.repeat(20), assistente: 'a'.repeat(100) }, // 10 / 50
    ],
  };
  const sonnet = modelo('claude-sonnet-5-5'); // US$ 2 / 10 por 1M
  const r = calcular(conversa, sonnet, 2);

  it('entrada inclui system + histórico + pergunta atual', () => {
    expect(r.turnos.map((t) => t.entrada)).toEqual([30, 160, 370]);
    expect(r.turnos.map((t) => t.saida)).toEqual([100, 200, 50]);
  });

  it('custo por turno, acumulado e totais', () => {
    const esperado = [30 * 2 + 100 * 10, 160 * 2 + 200 * 10, 370 * 2 + 50 * 10].map((v) => v / 1e6);
    r.turnos.forEach((t, i) => expect(t.custo).toBeCloseTo(esperado[i], 12));
    expect(r.turnos[2].acumulado).toBeCloseTo(esperado.reduce((a, b) => a + b), 12);
    expect(r.custoTotal).toBeCloseTo(r.turnos[2].acumulado, 12);
    expect(r.totalEntrada).toBe(560);
    expect(r.totalSaida).toBe(350);
  });

  it('R6: sem histórico, cada turno envia só system + pergunta', () => {
    const esperado = ((30 + 40 + 20) * 2 + 350 * 10) / 1e6;
    expect(r.custoSemHistorico).toBeCloseTo(esperado, 12);
    expect(r.custoSemHistorico).toBeLessThan(r.custoTotal);
  });
});

describe('faixas de preço (R4) — CA-001-04', () => {
  const haiku = modelo('claude-haiku-5-5');

  it('até 100 mil tokens de entrada usa a faixa base', () => {
    expect(custoTurno(haiku, 100_000, 1_000)).toBeCloseTo((100_000 * 0.1 + 1_000 * 0.5) / 1e6, 12);
  });

  it('acima de 100 mil, todo o turno (entrada e saída) usa a faixa mais cara', () => {
    expect(custoTurno(haiku, 100_001, 1_000)).toBeCloseTo((100_001 * 0.5 + 1_000 * 2.5) / 1e6, 12);
  });

  it('marca o turno com faixa elevada', () => {
    const r = calcular({ system: '', turnos: [{ id: '1', usuario: 'u'.repeat(200_002), assistente: 'ok' }] }, haiku, 2);
    expect(r.turnos[0].entrada).toBe(100_001);
    expect(r.turnos[0].faixaElevada).toBe(true);
  });
});

describe('modelos da xAI (spec 002)', () => {
  const grok = modelo('grok-4.7');

  it('CA-002-02: abaixo de 200 mil tokens usa US$ 2/6; a partir de 200 mil, US$ 4/12 em todo o turno', () => {
    expect(custoTurno(grok, 199_999, 1_000)).toBeCloseTo((199_999 * 2 + 1_000 * 6) / 1e6, 12);
    expect(custoTurno(grok, 200_000, 1_000)).toBeCloseTo((200_000 * 4 + 1_000 * 12) / 1e6, 12);
  });

  it('todo modelo pertence a um provedor cadastrado, com nome de assistente', () => {
    for (const m of MODELOS) expect(PROVEDORES.map((p) => p.nome)).toContain(m.provedor);
    expect(provedorDe(grok).assistente).toBe('Grok');
    expect(provedorDe(modelo('claude-sonnet-5-5')).assistente).toBe('Claude');
  });

  it('faixas de todo modelo estão em ordem e terminam sem limite', () => {
    for (const m of MODELOS) {
      expect(m.faixas[m.faixas.length - 1].ateTokens).toBeNull();
      const limites = m.faixas.slice(0, -1).map((f) => f.ateTokens as number);
      expect(limites).toEqual([...limites].sort((a, b) => a - b));
    }
  });
});
