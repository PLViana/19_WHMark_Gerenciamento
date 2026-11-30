import { renderOrdersCard } from '../components/ordersCard.js';
import { renderStoreLinkWidget } from '../components/storeLinkWidget.js';
import { getPendingCount } from '../state/store.js';
import { escapeHtml, formatCurrency } from '../utils/format.js';

function buildDashboardKpis(store) {
  const totais = store.financeTotals || { hoje: 0, semana: 0, mes: 0, vendasMes: 0 };
  const resumo = store.ordersSummary || {
    aguardando: (store.orders || []).filter((o) => o.status === 'aguardando').length,
    em_andamento: (store.orders || []).filter((o) => o.status === 'em_andamento').length,
    concluido: (store.orders || []).filter((o) => o.status === 'concluido').length,
    cancelado: (store.orders || []).filter((o) => o.status === 'cancelado').length,
  };

  const totalPedidos =
    resumo.aguardando + resumo.em_andamento + resumo.concluido + resumo.cancelado;

  const vendasMes = Number(totais.vendasMes || 0);
  const ticketMedio = vendasMes > 0 ? Number(totais.mes || 0) / vendasMes : 0;

  const cart = store.cartMetrics || {
    totalUnidades: 0,
    produtosDistintos: 0,
    clientes: 0,
    disponivel: false,
  };

  return [
    {
      id: 'revenue',
      label: 'Faturamento Hoje',
      value: formatCurrency(totais.hoje),
      diff: formatCurrency(totais.mes),
      context: 'no mês',
      icon: 'dollar-sign',
    },
    {
      id: 'orders',
      label: 'Pedidos Realizados',
      value: String(totalPedidos),
      diff: `${resumo.concluido} ${resumo.concluido === 1 ? 'concluído' : 'concluídos'}`,
      context: `${resumo.aguardando} aguardando`,
      icon: 'shopping-bag',
    },
    {
      id: 'ticket',
      label: 'Ticket Médio',
      value: formatCurrency(ticketMedio),
      diff: `${vendasMes} ${vendasMes === 1 ? 'venda' : 'vendas'}`,
      context: 'neste mês',
      icon: 'trending-up',
    },
    {
      id: 'cart',
      label: 'Nos Carrinhos',
      value: String(cart.totalUnidades),
      diff: `${cart.clientes} ${cart.clientes === 1 ? 'cliente' : 'clientes'}`,
      context: `${cart.produtosDistintos} ${cart.produtosDistintos === 1 ? 'produto' : 'produtos'}`,
      icon: 'shopping-cart',
    },
  ];
}

export function renderDashboardPage(store) {
  const pending = getPendingCount(store);
  const kpis = buildDashboardKpis(store);

  return `
    ${
      pending > 0
        ? `<div class="banner-box">
             <i data-lucide="bell-ring" width="19" height="19"></i>
             <div class="banner-body">
               <div class="banner-title">${pending === 1 ? '1 pedido aguardando confirmação.' : `${pending} pedidos aguardando confirmação.`}</div>
               <div class="banner-desc">O tempo médio de resposta impacta sua nota na vitrine.</div>
             </div>
             <button class="btn btn-auto" data-nav="pedidos">Ver Pedidos</button>
           </div>`
        : ''
    }

    <section class="kpi-grid">
      ${kpis
        .map(
          (kpi) => `
          <div class="card card-hover kpi-card">
            <div class="kpi-top">
              <span class="overline">${escapeHtml(kpi.label)}</span>
              <i data-lucide="${kpi.icon}" width="16" height="16" style="opacity:0.6"></i>
            </div>
            <div class="kpi-value tabular">${escapeHtml(kpi.value)}</div>
            <div class="kpi-meta">
              <span class="chip-pilula">${escapeHtml(kpi.diff)}</span>
              <span style="opacity:0.68">${escapeHtml(kpi.context)}</span>
            </div>
          </div>`
        )
        .join('')}
    </section>

    ${renderOrdersCard(store.orders, {
      title: 'Pedidos em Andamento',
      showViewAll: true,
      limit: 4,
    })}

    <section>
      <div class="section-head">
        <h2>Sua Vitrine Pública</h2>
        <button data-nav="vitrine">Personalizar tema</button>
      </div>
      <div class="vitrine-grid">
        <div class="card">
          <div class="card-corpo">
            ${renderStoreLinkWidget(store)}
          </div>
        </div>

        <div class="card">
          <div class="card-corpo">
            <span class="overline" style="margin-bottom:10px">Ações Rápidas</span>
            <div class="stack-list">
              <button class="item-lista" style="width:100%;text-align:left" data-nav="catalogo">
                <div class="item-linha" style="padding:11px 14px">
                  <i data-lucide="plus-circle" width="17" height="17"></i>
                  <span style="flex:1;font-size:13px;font-weight:600">Cadastrar Novo Produto</span>
                  <i data-lucide="chevron-right" width="15" height="15" style="opacity:0.5"></i>
                </div>
              </button>
              <button class="item-lista" style="width:100%;text-align:left" data-action="toast" data-msg="Módulo de cupons em breve">
                <div class="item-linha" style="padding:11px 14px">
                  <i data-lucide="ticket" width="17" height="17"></i>
                  <span style="flex:1;font-size:13px;font-weight:600">Criar Cupom de Desconto</span>
                  <i data-lucide="chevron-right" width="15" height="15" style="opacity:0.5"></i>
                </div>
              </button>
              <button class="item-lista" style="width:100%;text-align:left" data-nav="configuracoes">
                <div class="item-linha" style="padding:11px 14px">
                  <i data-lucide="sliders-horizontal" width="17" height="17"></i>
                  <span style="flex:1;font-size:13px;font-weight:600">Editar Horários de Funcionamento</span>
                  <i data-lucide="chevron-right" width="15" height="15" style="opacity:0.5"></i>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>`;
}
