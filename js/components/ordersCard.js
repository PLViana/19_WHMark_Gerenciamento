import { state, STATUS_META } from '../state/store.js';
import { escapeHtml, formatCurrency } from '../utils/format.js';

function renderOrderActionBtn(order) {
  const idAttr = escapeHtml(String(order.rawId || order.id));

  if (order.status === 'aguardando') {
    return `
      <button class="btn btn-sm" data-action="order-status" data-id="${idAttr}" data-next="2">
        <i data-lucide="check" width="14" height="14"></i> Aceitar
      </button>
      <button class="btn btn-sm btn-perigo" data-action="order-status" data-id="${idAttr}" data-next="4">
        <i data-lucide="x" width="14" height="14"></i> Cancelar
      </button>`;
  }

  if (order.status === 'em_andamento' || order.status === 'preparo' || order.status === 'enviado') {
    return `
      <button class="btn btn-sm" data-action="open-conclude-modal" data-id="${idAttr}">
        <i data-lucide="check-check" width="14" height="14"></i> Concluir
      </button>
      <button class="btn btn-sm btn-perigo" data-action="order-status" data-id="${idAttr}" data-next="4">
        <i data-lucide="x" width="14" height="14"></i> Cancelar
      </button>`;
  }

  return '';
}

function renderOrderItemsDetail(order) {
  if (!Array.isArray(order.itensDetalhados) || order.itensDetalhados.length === 0) {
    return '';
  }

  return `
    <div style="margin-bottom:10px">
      <strong style="display:block;margin-bottom:4px">Itens do pedido:</strong>
      <ul style="list-style:none;display:flex;flex-direction:column;gap:3px;opacity:0.88">
        ${order.itensDetalhados
          .map(
            (item) => `
          <li style="display:flex;justify-content:space-between;gap:8px">
            <span>${Number(item.quantidade)}x ${escapeHtml(item.nome)}</span>
            <span class="tabular">${formatCurrency(Number(item.valor_unitario || 0) * Number(item.quantidade || 1))}</span>
          </li>`
          )
          .join('')}
      </ul>
    </div>`;
}

export function renderOrdersCard(orders, { title, showViewAll = true, limit = null, showRefresh = false }) {
  const list = limit ? orders.slice(0, limit) : orders;

  const itemsHtml = list
    .map((order) => {
      const meta = STATUS_META[order.status] || { label: order.status || 'Pedido' };
      const isOpen = state.expandedOrderId === order.id;

      return `
        <article class="item-lista ${isOpen ? 'aberto' : ''}">
          <div class="item-linha expandivel" data-action="toggle-order-detail" data-id="${escapeHtml(order.id)}">
            <div style="flex:1;min-width:0">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <strong style="font-size:15px">${escapeHtml(order.id)} · ${escapeHtml(order.customer)}</strong>
                <span class="chip-pilula">${escapeHtml(meta.label)}</span>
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
            ${renderOrderItemsDetail(order)}
            <div style="margin-bottom:8px;opacity:0.85">
              <strong>Pagamento:</strong> ${escapeHtml(order.formaPagamento || order.deliveryInfo || 'Não informado')}
            </div>
            ${
              order.observacao
                ? `<div style="margin-bottom:10px;opacity:0.85">
                     <strong>Observação:</strong> ${escapeHtml(order.observacao)}
                   </div>`
                : ''
            }
            <div class="row-actions">
              ${renderOrderActionBtn(order)}
              ${
                order.phone
                  ? `<a class="btn btn-sm btn-neutro" href="https://wa.me/${escapeHtml(order.phone)}" target="_blank" rel="noopener">
                       <i data-lucide="message-circle" width="14" height="14"></i> WhatsApp
                     </a>`
                  : ''
              }
            </div>
          </div>
        </article>`;
    })
    .join('');

  return `
    <section>
      <div class="section-head">
        <h2>${escapeHtml(title)}</h2>
        ${
          showViewAll
            ? `<button data-nav="pedidos">Ver todos</button>`
            : showRefresh
              ? `<button data-action="refresh-orders">Atualizar</button>`
              : ''
        }
      </div>
      <div class="stack-list">
        ${
          state.ordersLoading
            ? `<div class="vazio">Carregando pedidos...</div>`
            : state.ordersError
              ? `<div class="vazio">${escapeHtml(state.ordersError)}</div>`
              : list.length === 0
                ? `<div class="vazio">Nenhum pedido encontrado nesta visualização.<br>Novos pedidos aparecerão aqui automaticamente.</div>`
                : itemsHtml
        }
      </div>
    </section>`;
}
