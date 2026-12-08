import { useEffect, useMemo, useState } from 'react';
import { calcular, estimarTokens, MODELOS, PROVEDORES, provedorDe, RAZAO_PADRAO, type Modelo, type Turno } from './dominio/calculo';
import { carregar, estadoExemplo, estadoVazio, novoTurno, salvar, type Estado } from './estado';
import { fmtPct, fmtTokens, fmtUSD } from './formato';

const usd = (v: number) => `US$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;

/** Legenda de preços do modelo: chips de Entrada e Saída (US$ por 1M tokens) e, se houver, a faixa mais cara. */
function PrecoModelo({ m }: { m: Modelo }) {
  const [base, ...resto] = m.faixas;
  let quando = '';
  if (resto.length && base.ateTokens !== null) {
    // Haiku: faixa base até 100.000 → "acima de 100 mil"; Grok: até 199.999 → "a partir de 200 mil".
    quando =
      base.ateTokens % 1000 === 0
        ? `Acima de ${fmtTokens(base.ateTokens / 1000)} mil tokens de entrada`
        : `A partir de ${fmtTokens((base.ateTokens + 1) / 1000)} mil tokens de entrada`;
  }
  return (
    <div className="preco">
      <div className="preco-linha">
        <span className="chip">
          <span className="chip-rotulo">Entrada</span>
          <span className="chip-valor">{usd(base.entrada)}</span>
        </span>
        <span className="chip">
          <span className="chip-rotulo">Saída</span>
          <span className="chip-valor">{usd(base.saida)}</span>
        </span>
        <span className="preco-unidade">por 1M tokens</span>
      </div>
      {quando && (
        <div className="preco-faixa">
          {quando}: <strong>{usd(resto[0].entrada)}</strong> entrada · <strong>{usd(resto[0].saida)}</strong> saída
        </div>
      )}
    </div>
  );
}

const Selo = () => <span className="selo" title={`Estimativa: caracteres ÷ ${RAZAO_PADRAO}`}>estimativa</span>;

export function App() {
  const [estado, setEstado] = useState<Estado>(carregar);
  useEffect(() => salvar(estado), [estado]);

  const modelo = MODELOS.find((m) => m.id === estado.modeloId) ?? MODELOS[0];
  const provedor = provedorDe(modelo);
  const ia = provedor.assistente;
  const r = useMemo(() => calcular(estado, modelo), [estado, modelo]);
  const economia = r.custoTotal > 0 ? 1 - r.custoSemHistorico / r.custoTotal : 0;

  const alterar = (parcial: Partial<Estado>) => setEstado((e) => ({ ...e, ...parcial }));
  const alterarTurno = (id: string, campo: 'usuario' | 'assistente', valor: string) =>
    setEstado((e) => ({ ...e, turnos: e.turnos.map((t) => (t.id === id ? { ...t, [campo]: valor } : t)) }));
  const removerTurno = (id: string) => setEstado((e) => ({ ...e, turnos: e.turnos.filter((t) => t.id !== id) }));
  const adicionarTurno = () => setEstado((e) => ({ ...e, turnos: [...e.turnos, novoTurno()] }));

  const tk = (texto: string) => fmtTokens(estimarTokens(texto));

  return (
    <div className="pagina">
      <header className="topo">
        <div>
          <h1>Contador de Tokens</h1>
        </div>
        <div className="acoes-topo">
          <button className="sec" onClick={() => setEstado(estadoExemplo())}>Exemplo</button>
          <button className="sec" onClick={() => setEstado(estadoVazio())}>Limpar</button>
        </div>
      </header>

      <section className="controles">
        <label>
          Modelo
          <select value={modelo.id} onChange={(e) => alterar({ modeloId: e.target.value })}>
            {PROVEDORES.map((p) => (
              <optgroup key={p.nome} label={p.nome}>
                {MODELOS.filter((m) => m.provedor === p.nome).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.rotulo}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <PrecoModelo m={modelo} />
      </section>

      <section className="kpis" aria-label="Resumo">
        <div className="kpi destaque">
          <span className="kpi-rotulo">Custo da Conversa <Selo /></span>
          <span className="kpi-valor">{fmtUSD(r.custoTotal)}</span>
        </div>
        <div className="kpi">
          <span className="kpi-rotulo">Custo das Perguntas p/ Conversa</span>
          <span className="kpi-valor">{fmtUSD(r.custoSemHistorico)}</span>
          {economia > 0 && <span className="kpi-extra">{fmtPct(economia)} menos</span>}
        </div>
        <div className="kpi">
          <span className="kpi-rotulo">Tokens de Entrada</span>
          <span className="kpi-valor">{fmtTokens(r.totalEntrada)}</span>
        </div>
        <div className="kpi">
          <span className="kpi-rotulo">Tokens de Saída</span>
          <span className="kpi-valor">{fmtTokens(r.totalSaida)}</span>
        </div>
      </section>

      <main className="grade">
        <section className="conversa" aria-label="Conversa">
          <div className="cartao">
            <div className="rotulo-campo">
              <span>System prompt (opcional)</span>
              <span className="conta">{tk(estado.system)} tokens</span>
            </div>
            <textarea
              rows={2}
              value={estado.system}
              placeholder="Instruções iniciais dadas ao modelo"
              onChange={(e) => alterar({ system: e.target.value })}
            />
          </div>

          {estado.turnos.map((t: Turno, i) => (
            <div className="cartao turno" key={t.id}>
              <div className="cab-turno">
                <span className="num">Turno {i + 1}</span>
                <button className="remover" onClick={() => removerTurno(t.id)} aria-label={`Remover turno ${i + 1}`}>
                  Remover
                </button>
              </div>
              <div className="rotulo-campo">
                <span>Você</span>
                <span className="conta">{tk(t.usuario)} tokens</span>
              </div>
              <textarea rows={2} value={t.usuario} placeholder="Sua mensagem" onChange={(e) => alterarTurno(t.id, 'usuario', e.target.value)} />
              <div className="rotulo-campo">
                <span>{ia}</span>
                <span className="conta">{tk(t.assistente)} tokens</span>
              </div>
              <textarea rows={3} value={t.assistente} placeholder={`Resposta do ${ia}`} onChange={(e) => alterarTurno(t.id, 'assistente', e.target.value)} />
            </div>
          ))}

          <button className="adicionar" onClick={adicionarTurno}>+ Adicionar turno</button>
        </section>

        <section className="resultado" aria-label="Resultado">
          <div className="cartao tabela-wrap">
            <table>
              <thead>
                <tr>
                  <th>Turno</th>
                  <th>Entrada</th>
                  <th>Saída</th>
                  <th>Custo</th>
                  <th>Acumulado</th>
                </tr>
              </thead>
              <tbody>
                {r.turnos.map((t, i) => (
                  <tr key={estado.turnos[i].id}>
                    <td>{i + 1}</td>
                    <td>
                      {fmtTokens(t.entrada)}
                      {t.faixaElevada && <span className="alerta" title="Faixa de preço mais cara (entrada acima do limite)"> ▲</span>}
                    </td>
                    <td>{fmtTokens(t.saida)}</td>
                    <td>{fmtUSD(t.custo)}</td>
                    <td>{fmtUSD(t.acumulado)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </section>
      </main>
    </div>
  );
}
