const inteiro = new Intl.NumberFormat('pt-BR');

export const fmtTokens = (n: number) => inteiro.format(n);

/** US$ com casas suficientes para valores muito pequenos (custos de um turno costumam ser frações de centavo). */
export function fmtUSD(v: number): string {
  const casas = v === 0 || v >= 1 ? 2 : v >= 0.01 ? 4 : 6;
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: casas,
  }).format(v);
}

export const fmtPct = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 0 }).format(v);
