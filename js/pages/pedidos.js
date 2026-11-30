import { renderOrdersCard } from '../components/ordersCard.js';
import { state } from '../state/store.js';
import { formatCurrency } from '../utils/format.js';

const FILTERS = [
  { key: 'todos', label: 'Todos' },
  { key: 'aguardando', label: 'Aguardando' },
  { key: 'em_andamento', label: 'Em andamento' },
  { key: 'concluido', label: 'Concluídos' },
  { key: 'cancelado', label: 'Cancelados' },
];

export function renderPedidosPage(store) {
  const resumo = store.ordersSummary || {
    aguardando: store.orders.filter((o) => o.status === 'aguardando').length,
    em_andamento: store.orders.filter((o) => o.status === 'em_andamento').length,
    concluido: store.orders.filter((o) => o.status === 'concluido').length,
    cancelado: store.orders.filter((o) => o.status === 'cancelado').length,
  };

  const totalGeral =
    resumo.aguardando + resumo.em_andamento + resumo.concluido + resumo.cancelado;

  const filtered =
    state.orderFilter === 'todos'
      ? store.orders
      : store.orders.filter((o) => o.status === state.orderFilter);

  const mes = store.ordersMonth || { quantidade: 0, total: 0 };

  return `
    <div class="card" style="margin-bottom:16px">
      <div class="card-corpo" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
        <div>
          <span class="overline">Vendido neste mês</span>
          <strong class="tabular" style="font-size:22px;display:block;margin-top:2px">${formatCurrency(mes.total)}</strong>
        </div>
        <div style="text-align:right">
          <span class="overline">Vendas concluídas</span>
          <strong class="tabular" style="font-size:18px;display:block;margin-top:2px">${mes.quantidade}</strong>
        </div>
      </div>
    </div>

    <div class="filter-row">
      ${FILTERS.map((f) => {
        const count = f.key === 'todos' ? totalGeral : (resumo[f.key] ?? 0);
        return `<button class="chip ${state.orderFilter === f.key ? 'active' : ''}" data-action="filter-orders" data-filter="${f.key}">
          ${f.label} (${count})
        </button>`;
      }).join('')}
    </div>
    ${renderOrdersCard(filtered, {
      title: `Fila de Pedidos (${filtered.length})`,
      showViewAll: false,
      showRefresh: true,
    })}`;
}
