import { renderOrdersCard } from '../components/ordersCard.js';
import { state } from '../state/store.js';
import { escapeHtml, formatCurrency } from '../utils/format.js';

const FILTERS = [
  { key: 'todos', label: 'Todos' },
  { key: 'aguardando', label: 'Aguardando' },
  { key: 'em_andamento', label: 'Em andamento' },
  { key: 'concluido', label: 'Concluídos' },
  { key: 'cancelado', label: 'Cancelados' },
];

function normalizarTexto(valor) {
  return String(valor || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function extrairDataIso(dataStr) {
  if (!dataStr) return '';
  const match = String(dataStr).match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) return match[1];
  const d = new Date(String(dataStr).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return '';
  const ano = d.getFullYear();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

export function contarFiltrosAtivos(filtros = state.orderFilters) {
  if (!filtros) return 0;
  let total = 0;
  if (filtros.dataInicio) total++;
  if (filtros.dataFim) total++;
  if (filtros.codigo && filtros.codigo.trim()) total++;
  if (filtros.cliente && filtros.cliente.trim()) total++;
  if (filtros.produto && filtros.produto.trim()) total++;
  return total;
}

export function filtrarPedidos(orders, statusFilter = state.orderFilter, filtros = state.orderFilters) {
  const f = filtros || {};
  const codigoBusca = normalizarTexto(f.codigo).replace(/^#/, '');
  const clienteBusca = normalizarTexto(f.cliente);
  const clienteDigitos = String(f.cliente || '').replace(/\D/g, '');
  const produtoBusca = normalizarTexto(f.produto);
  const dataInicio = f.dataInicio || '';
  const dataFim = f.dataFim || '';

  return (orders || []).filter((o) => {
    if (statusFilter !== 'todos' && o.status !== statusFilter) {
      return false;
    }

    if (dataInicio || dataFim) {
      const dataPedido = extrairDataIso(o.data);
      if (!dataPedido) return false;
      if (dataInicio && dataPedido < dataInicio) return false;
      if (dataFim && dataPedido > dataFim) return false;
    }

    if (codigoBusca) {
      const idStr = normalizarTexto(o.id).replace(/^#/, '');
      const rawIdStr = String(o.rawId || '');
      if (!idStr.includes(codigoBusca) && !rawIdStr.includes(codigoBusca)) {
        return false;
      }
    }

    if (clienteBusca) {
      const nome = normalizarTexto(o.customer);
      const email = normalizarTexto(o.customerEmail);
      const telefone = normalizarTexto(o.phone);
      const telefoneDigitos = String(o.phone || '').replace(/\D/g, '');
      const bateTexto =
        nome.includes(clienteBusca) ||
        email.includes(clienteBusca) ||
        telefone.includes(clienteBusca);
      const bateTelefone =
        clienteDigitos.length >= 2 && telefoneDigitos.includes(clienteDigitos);
      if (!bateTexto && !bateTelefone) {
        return false;
      }
    }

    if (produtoBusca) {
      const itensTexto = normalizarTexto(o.items);
      const bateItemDetalhado = Array.isArray(o.itensDetalhados)
        ? o.itensDetalhados.some((i) => normalizarTexto(i.nome).includes(produtoBusca))
        : false;
      if (!itensTexto.includes(produtoBusca) && !bateItemDetalhado) {
        return false;
      }
    }

    return true;
  });
}

export function renderPedidosListHtml(store) {
  const filtered = filtrarPedidos(store.orders, state.orderFilter, state.orderFilters);
  return renderOrdersCard(filtered, {
    title: `Fila de Pedidos (${filtered.length})`,
    showViewAll: false,
    showRefresh: true,
  });
}

function coletarNomesProdutos(store) {
  const nomes = new Set();
  (store.products || []).forEach((p) => {
    if (p && p.name) nomes.add(p.name);
  });
  (store.orders || []).forEach((o) => {
    if (Array.isArray(o.itensDetalhados)) {
      o.itensDetalhados.forEach((i) => {
        if (i && i.nome) nomes.add(i.nome);
      });
    }
  });
  return Array.from(nomes).sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

export function renderPedidosPage(store) {
  const resumo = store.ordersSummary || {
    aguardando: store.orders.filter((o) => o.status === 'aguardando').length,
    em_andamento: store.orders.filter((o) => o.status === 'em_andamento').length,
    concluido: store.orders.filter((o) => o.status === 'concluido').length,
    cancelado: store.orders.filter((o) => o.status === 'cancelado').length,
  };

  const totalGeral =
    resumo.aguardando + resumo.em_andamento + resumo.concluido + resumo.cancelado;

  const mes = store.ordersMonth || { quantidade: 0, total: 0 };
  const f = state.orderFilters || {};
  const qtdAtivos = contarFiltrosAtivos(f);
  const nomesProdutos = coletarNomesProdutos(store);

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

    <div class="card" style="margin-bottom:16px">
      <div class="card-corpo" style="padding:16px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:${state.orderFiltersOpen ? '14px' : '0'}">
          <button
            type="button"
            data-action="toggle-order-filters"
            style="display:inline-flex;align-items:center;gap:8px;font-size:14px;font-weight:700"
          >
            <i data-lucide="sliders-horizontal" width="16" height="16"></i>
            <span>Filtrar Pedidos</span>
            ${qtdAtivos > 0 ? `<span class="chip-pilula" id="orderFilterBadge">${qtdAtivos} ativo${qtdAtivos > 1 ? 's' : ''}</span>` : `<span class="chip-pilula" id="orderFilterBadge" style="display:none"></span>`}
          </button>
          <div style="display:flex;align-items:center;gap:8px">
            <button
              type="button"
              id="btnClearOrderFilters"
              class="btn btn-sm btn-neutro"
              data-action="clear-order-filters"
              style="${qtdAtivos > 0 ? '' : 'display:none'}"
            >
              Limpar filtros
            </button>
            <button
              type="button"
              class="btn-icon"
              data-action="toggle-order-filters"
              aria-label="Mostrar ou ocultar filtros"
            >
              <i data-lucide="${state.orderFiltersOpen ? 'chevron-up' : 'chevron-down'}" width="16" height="16"></i>
            </button>
          </div>
        </div>

        ${
          state.orderFiltersOpen
            ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px">
                 <div class="input-group" style="margin-bottom:0">
                   <label for="filtroPedidoDataInicio" style="font-size:12px;margin-bottom:4px">Período — De</label>
                   <input
                     type="date"
                     id="filtroPedidoDataInicio"
                     data-order-filter="dataInicio"
                     value="${escapeHtml(f.dataInicio || '')}"
                     style="height:40px;font-size:13px"
                   />
                 </div>

                 <div class="input-group" style="margin-bottom:0">
                   <label for="filtroPedidoDataFim" style="font-size:12px;margin-bottom:4px">Período — Até</label>
                   <input
                     type="date"
                     id="filtroPedidoDataFim"
                     data-order-filter="dataFim"
                     value="${escapeHtml(f.dataFim || '')}"
                     style="height:40px;font-size:13px"
                   />
                 </div>

                 <div class="input-group" style="margin-bottom:0">
                   <label for="filtroPedidoCodigo" style="font-size:12px;margin-bottom:4px">Código do pedido</label>
                   <input
                     type="text"
                     id="filtroPedidoCodigo"
                     data-order-filter="codigo"
                     value="${escapeHtml(f.codigo || '')}"
                     placeholder="Ex.: #12 ou 12"
                     style="height:40px;font-size:13px"
                   />
                 </div>

                 <div class="input-group" style="margin-bottom:0">
                   <label for="filtroPedidoCliente" style="font-size:12px;margin-bottom:4px">Cliente (nome, e-mail ou telefone)</label>
                   <input
                     type="text"
                     id="filtroPedidoCliente"
                     data-order-filter="cliente"
                     value="${escapeHtml(f.cliente || '')}"
                     placeholder="Nome, e-mail ou telefone"
                     style="height:40px;font-size:13px"
                   />
                 </div>

                 <div class="input-group" style="margin-bottom:0">
                   <label for="filtroPedidoProduto" style="font-size:12px;margin-bottom:4px">Produto vinculado</label>
                   <input
                     type="text"
                     id="filtroPedidoProduto"
                     list="listaProdutosFiltro"
                     data-order-filter="produto"
                     value="${escapeHtml(f.produto || '')}"
                     placeholder="Selecione ou digite o produto"
                     style="height:40px;font-size:13px"
                   />
                   <datalist id="listaProdutosFiltro">
                     ${nomesProdutos.map((nome) => `<option value="${escapeHtml(nome)}"></option>`).join('')}
                   </datalist>
                 </div>
               </div>`
            : ''
        }
      </div>
    </div>

    <div class="filter-row">
      ${FILTERS.map((fl) => {
        const count = fl.key === 'todos' ? totalGeral : (resumo[fl.key] ?? 0);
        return `<button class="chip ${state.orderFilter === fl.key ? 'active' : ''}" data-action="filter-orders" data-filter="${fl.key}">
          ${fl.label} (${count})
        </button>`;
      }).join('')}
    </div>

    <div id="ordersListContainer">
      ${renderPedidosListHtml(store)}
    </div>`;
}
