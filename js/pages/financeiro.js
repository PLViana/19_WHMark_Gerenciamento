import { state } from '../state/store.js';
import { escapeHtml, formatCurrency } from '../utils/format.js';

export function renderFinanceiroPage(store) {
  const totais = store.financeTotals || { hoje: 0, semana: 0, mes: 0, vendasMes: 0 };
  const movimentacoes = Array.isArray(store.movimentacoes) ? store.movimentacoes : [];

  const cards = [
    {
      label: 'Vendido Hoje',
      value: formatCurrency(totais.hoje),
      hint: 'Entradas registradas hoje',
      icon: 'wallet',
    },
    {
      label: 'Últimos 7 Dias',
      value: formatCurrency(totais.semana),
      hint: 'Movimentações da semana',
      icon: 'calendar-range',
    },
    {
      label: 'Total do Mês',
      value: formatCurrency(totais.mes),
      hint: `${totais.vendasMes} ${totais.vendasMes === 1 ? 'venda concluída' : 'vendas concluídas'}`,
      icon: 'trending-up',
    },
  ];

  const listHtml = movimentacoes
    .map((m) => {
      const ehEstorno = m.tipo === 2 || m.valor < 0;
      const valorAbs = Math.abs(m.valor);
      const sinal = ehEstorno ? '-' : '+';
      return `
        <div class="item-lista" style="cursor:default">
          <div class="item-linha">
            <div style="flex:1;min-width:0">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <strong style="font-size:14px">${escapeHtml(m.descricao)}</strong>
                ${m.formaPagamento ? `<span class="chip-pilula">${escapeHtml(m.formaPagamento)}</span>` : ''}
                ${ehEstorno ? `<span class="chip-pilula" style="color:var(--cor-perigo)">Estorno</span>` : ''}
              </div>
              <span style="font-size:12px;opacity:0.68;display:block;margin-top:2px">${escapeHtml(m.dataFormatada)}</span>
            </div>
            <strong class="tabular" style="font-size:14px;flex-shrink:0;${ehEstorno ? 'color:var(--cor-perigo)' : ''}">
              ${sinal} ${formatCurrency(valorAbs)}
            </strong>
          </div>
        </div>`;
    })
    .join('');

  return `
    <section class="vitrine-grid">
      ${cards
        .map(
          (c) => `
          <div class="card card-hover kpi-card">
            <div class="kpi-top">
              <span class="overline">${c.label}</span>
              <i data-lucide="${c.icon}" width="16" height="16" style="opacity:0.6"></i>
            </div>
            <div class="kpi-value tabular">${c.value}</div>
            <div style="font-size:12px;opacity:0.7">${c.hint}</div>
          </div>`
        )
        .join('')}
    </section>

    <div class="section-head">
      <h2>Últimas Movimentações (${movimentacoes.length})</h2>
      <button data-action="refresh-finance">Atualizar</button>
    </div>
    <div class="stack-list">
      ${
        state.financeLoading
          ? `<div class="vazio">Carregando movimentações...</div>`
          : state.financeError
            ? `<div class="vazio">${escapeHtml(state.financeError)}</div>`
            : movimentacoes.length === 0
              ? `<div class="vazio">Nenhuma movimentação registrada ainda.<br>Entradas são gravadas automaticamente quando um pedido é concluído.</div>`
              : listHtml
      }
    </div>`;
}
