import { renderOrdersCard } from '../components/ordersCard.js';
import { state } from '../state/store.js';

const FILTERS = [
  { key: 'todos', label: 'Todos' },
  { key: 'aguardando', label: 'Aguardando' },
  { key: 'preparo', label: 'Em Preparo' },
  { key: 'enviado', label: 'Enviados' },
  { key: 'concluido', label: 'Concluídos' },
];

export function renderPedidosPage(store) {
  const filtered =
    state.orderFilter === 'todos'
      ? store.orders
      : store.orders.filter((o) => o.status === state.orderFilter);

  return `
    <div class="filter-row">
      ${FILTERS.map((f) => {
        const count =
          f.key === 'todos'
            ? store.orders.length
            : store.orders.filter((o) => o.status === f.key).length;
        return `<button class="chip ${state.orderFilter === f.key ? 'active' : ''}" data-action="filter-orders" data-filter="${f.key}">
          ${f.label} (${count})
        </button>`;
      }).join('')}
    </div>
    ${renderOrdersCard(filtered, {
      title: `Fila de Pedidos (${filtered.length})`,
      showViewAll: false,
    })}`;
}
