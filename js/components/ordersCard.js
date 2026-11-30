import { state, STATUS_META } from '../state/store.js';
import { escapeHtml, formatCurrency } from '../utils/format.js';

function renderOrderActionBtn(order) {
  if (order.status === 'aguardando') {
    return `<button class="btn btn-sm" data-action="order-status" data-id="${order.id}" data-next="preparo">
      <i data-lucide="check" width="14" height="14"></i> Aceitar
    </button>`;
  }
  if (order.status === 'preparo') {
    return `<button class="btn btn-sm" data-action="order-status" data-id="${order.id}" data-next="enviado">
      <i data-lucide="truck" width="14" height="14"></i> Despachar
    </button>`;
  }
  if (order.status === 'enviado') {
    return `<button class="btn btn-sm" data-action="order-status" data-id="${order.id}" data-next="concluido">
      <i data-lucide="check-check" width="14" height="14"></i> Concluir
    </button>`;
  }
  return '';
}

export function renderOrdersCard(orders, { title, showViewAll = true, limit = null }) {
  const list = limit ? orders.slice(0, limit) : orders;

  const itemsHtml = list
    .map((order) => {
      const meta = STATUS_META[order.status];
      const isOpen = state.expandedOrderId === order.id;

      return `
        <article class="item-lista ${isOpen ? 'aberto' : ''}">
          <div class="item-linha expandivel" data-action="toggle-order-detail" data-id="${order.id}">
            <div style="flex:1;min-width:0">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <strong style="font-size:15px">${escapeHtml(order.id)} · ${escapeHtml(order.customer)}</strong>
                <span class="chip-pilula">${meta.label}</span>
              </div>
              <div style="font-size:13px;opacity:0.72;margin-top:2px">
                ${escapeHtml(order.items)}
              </div>
            </div>
            <div style="text-align:right;flex-shrink:0">
              <strong class="tabular" style="display:block;font-size:15px">${formatCurrency(order.total)}</strong>
              <span style="font-size:11px;opacity:0.6">${escapeHtml(order.timeAgo)}</span>
            </div>
          </div>

          <div class="item-detalhe">
            <div style="margin-bottom:10px;opacity:0.8">
              <strong>Entrega:</strong> ${escapeHtml(order.deliveryInfo)}
            </div>
            <div class="row-actions">
              ${renderOrderActionBtn(order)}
              <a class="btn btn-sm btn-neutro" href="https://wa.me/${order.phone}" target="_blank" rel="noopener">
                <i data-lucide="message-circle" width="14" height="14"></i> WhatsApp
              </a>
            </div>
          </div>
        </article>`;
    })
    .join('');

  return `
    <section>
      <div class="section-head">
        <h2>${escapeHtml(title)}</h2>
        ${showViewAll ? `<button data-nav="pedidos">Ver todos</button>` : ''}
      </div>
      <div class="stack-list">
        ${
          list.length === 0
            ? `<div class="vazio">Nenhum pedido encontrado nesta visualização.<br>Novos pedidos aparecerão aqui automaticamente.</div>`
            : itemsHtml
        }
      </div>
    </section>`;
}
