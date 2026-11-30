import { escapeHtml, formatCurrency } from '../utils/format.js';

export function renderFinanceiroPage(store) {
  const sum = store.orders.reduce((acc, o) => acc + o.total, 0);
  const cards = [
    { label: 'Saldo Disponível', value: formatCurrency(sum * 4.2), hint: 'Disponível para repasse', icon: 'wallet' },
    { label: 'Recebido via Pix', value: formatCurrency(sum * 0.65), hint: '65% das vendas recentes', icon: 'qr-code' },
    { label: 'Recebido no Cartão', value: formatCurrency(sum * 0.35), hint: '35% das vendas recentes', icon: 'credit-card' },
  ];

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
      <h2>Últimas Entradas</h2>
    </div>
    <div class="stack-list">
      ${store.orders
        .map(
          (o) => `
          <div class="item-lista" style="cursor:default">
            <div class="item-linha">
              <div style="flex:1;min-width:0">
                <strong style="display:block;font-size:14px">Pedido ${escapeHtml(o.id)} · ${escapeHtml(o.customer)}</strong>
                <span style="font-size:12px;opacity:0.68">${escapeHtml(o.timeAgo)}</span>
              </div>
              <strong class="tabular" style="font-size:14px">+ ${formatCurrency(o.total)}</strong>
            </div>
          </div>`
        )
        .join('')}
    </div>`;
}
