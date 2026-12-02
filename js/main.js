import { renderAppShell } from './components/layout.js';
import { renderModals } from './components/modals.js';
import { renderAgendaPage } from './pages/agenda.js';
import { renderCatalogoPage } from './pages/catalogo.js';
import { renderConfiguracoesPage } from './pages/configuracoes.js';
import { renderDashboardPage } from './pages/dashboard.js';
import { renderFinanceiroPage } from './pages/financeiro.js';
import {
  contarFiltrosAtivos,
  renderPedidosListHtml,
  renderPedidosPage,
} from './pages/pedidos.js';
import { renderVitrinePage } from './pages/vitrine.js';
import {
  deleteProdutoVendedor,
  fetchCategoriasProdutos,
  fetchHorariosVendedor,
  fetchMovimentacoesVendedor,
  fetchPedidosVendedor,
  fetchProdutosNoCarrinho,
  fetchProdutosVendedor,
  fetchStores,
  fetchUsuarioSessao,
  getStorePublicUrl,
  patchOrderStatus,
  patchProductAvailability,
  patchStoreOpen,
  patchStoreTheme,
  saveHorariosVendedor,
  saveProdutoVendedor,
} from './services/api.js';
import {
  getActiveStore,
  getUsuarioLogado,
  parseRouteFromHash,
  state,
  STATUS_META,
} from './state/store.js';
import {
  aplicarTema,
  COR_HEX,
  corContraste,
  salvarTema,
  TEMA_PADRAO,
  temaSalvo,
} from './utils/theme.js';
import { showToast } from './utils/toast.js';

const PAGE_RENDERERS = {
  'visao-geral': renderDashboardPage,
  pedidos: renderPedidosPage,
  catalogo: renderCatalogoPage,
  agenda: renderAgendaPage,
  financeiro: renderFinanceiroPage,
  vitrine: renderVitrinePage,
  configuracoes: renderConfiguracoesPage,
};

function garantirSessao() {
  const usuario = getUsuarioLogado();
  if (!usuario || !usuario.id || usuario.tipo !== 'vendedor') {
    window.location.replace('index.html');
    return null;
  }
  state.usuario = usuario;
  return usuario;
}

function syncStoreTheme(store) {
  const cached = temaSalvo(store.id);
  const tema = store.fromDb
    ? store.tema || cached || TEMA_PADRAO
    : cached || store.tema || TEMA_PADRAO;
  store.tema = { ...TEMA_PADRAO, ...tema };
  aplicarTema(store.tema);
  if (store.fromDb) {
    salvarTema(store.id, store.tema);
  }
}

function navigate(route) {
  state.route = route;
  state.moreSheetOpen = false;
  if (window.location.hash !== `#/${route}`) {
    window.location.hash = `#/${route}`;
  } else {
    render();
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function render() {
  if (!garantirSessao()) return;

  const root = document.getElementById('app');
  const store = getActiveStore();
  aplicarTema(store.tema);

  const renderPage = PAGE_RENDERERS[state.route] || renderDashboardPage;
  const pageHtml = renderPage(store);
  const modalsHtml = renderModals(store);

  root.innerHTML = renderAppShell(store, pageHtml, modalsHtml);
  if (window.lucide) window.lucide.createIcons();
}

async function copyStoreLink() {
  const store = getActiveStore();
  const url = getStorePublicUrl(store);
  try {
    await navigator.clipboard.writeText(url);
    showToast(`Link copiado: ${url}`);
  } catch {
    showToast(`Link da vitrine: ${url}`);
  }
}

async function loadOrdersFromDb(silent = false) {
  if (!state.usuario || !state.usuario.id) return;
  const store = getActiveStore();
  if (!store) return;

  if (!silent) {
    state.ordersLoading = true;
    state.ordersError = '';
    render();
  }

  const resultado = await fetchPedidosVendedor(state.usuario.id, 0);
  state.ordersLoading = false;

  if (!resultado || resultado.erro) {
    state.ordersError = resultado?.erro || 'Não foi possível carregar os pedidos.';
    render();
    return;
  }

  state.ordersError = '';
  store.orders = resultado.pedidos;
  store.ordersSummary = resultado.resumo;
  store.ordersMonth = resultado.mes;
  render();
}

async function loadProductsFromDb(silent = false) {
  if (!state.usuario || !state.usuario.id) return;
  const store = getActiveStore();
  if (!store) return;

  if (!silent) {
    state.productsLoading = true;
    state.productsError = '';
    render();
  }

  const [resultado, categorias] = await Promise.all([
    fetchProdutosVendedor(state.usuario.id),
    state.productCategories.length > 0
      ? Promise.resolve(state.productCategories)
      : fetchCategoriasProdutos(),
  ]);

  state.productsLoading = false;
  if (Array.isArray(categorias) && categorias.length > 0) {
    state.productCategories = categorias;
  }

  if (!resultado || resultado.erro) {
    state.productsError = resultado?.erro || 'Não foi possível carregar o catálogo.';
    render();
    return;
  }

  state.productsError = '';
  store.products = resultado.produtos;
  render();
}

async function loadScheduleFromDb(silent = false) {
  if (!state.usuario || !state.usuario.id) return;
  const store = getActiveStore();
  if (!store) return;

  if (!silent) {
    state.scheduleLoading = true;
    state.scheduleError = '';
    render();
  }

  const resultado = await fetchHorariosVendedor(state.usuario.id);
  state.scheduleLoading = false;

  if (!resultado || resultado.erro) {
    state.scheduleError = resultado?.erro || 'Não foi possível carregar os horários.';
    render();
    return;
  }

  state.scheduleError = '';
  store.horarios = resultado.horarios;
  store.scheduleCategory = resultado.categoria;
  render();
}

async function loadFinanceFromDb(silent = false) {
  if (!state.usuario || !state.usuario.id) return;
  const store = getActiveStore();
  if (!store) return;

  if (!silent) {
    state.financeLoading = true;
    state.financeError = '';
    render();
  }

  const resultado = await fetchMovimentacoesVendedor(state.usuario.id);
  state.financeLoading = false;

  if (!resultado || resultado.erro) {
    state.financeError = resultado?.erro || 'Não foi possível carregar as movimentações.';
    render();
    return;
  }

  state.financeError = '';
  store.financeTotals = resultado.totais;
  store.movimentacoes = resultado.movimentacoes;
  render();
}

async function loadCartMetricsFromDb() {
  if (!state.usuario || !state.usuario.id) return;
  const store = getActiveStore();
  if (!store) return;

  const cartMetrics = await fetchProdutosNoCarrinho(state.usuario.id);
  if (!cartMetrics) return;

  store.cartMetrics = cartMetrics;
  render();
}

async function updateOrderStatus(orderId, nextStatusCode, codigo = '') {
  const numericId = Number(String(orderId).replace(/\D/g, ''));
  const statusCode = Number(nextStatusCode);
  if (!numericId || !statusCode) return;

  const res = await patchOrderStatus(state.usuario.id, numericId, statusCode, codigo);
  if (!res || res.status !== 'sucesso') {
    showToast(res?.mensagem || 'Não foi possível atualizar o status do pedido.');
    return;
  }

  state.concludeModalOrderId = null;
  showToast(res.mensagem || 'Status do pedido atualizado!');
  await loadOrdersFromDb(true);
  if (statusCode === 3) {
    await loadFinanceFromDb(true);
  }
}

function bindEvents() {
  document.addEventListener('input', (event) => {
    const orderFilterKey = event.target.getAttribute('data-order-filter');
    if (orderFilterKey) {
      state.orderFilters[orderFilterKey] = event.target.value;
      const container = document.getElementById('ordersListContainer');
      if (container) {
        container.innerHTML = renderPedidosListHtml(getActiveStore());
        if (window.lucide) window.lucide.createIcons();
      }
      const qtdAtivos = contarFiltrosAtivos(state.orderFilters);
      const badge = document.getElementById('orderFilterBadge');
      if (badge) {
        badge.textContent = qtdAtivos > 0 ? `${qtdAtivos} ativo${qtdAtivos > 1 ? 's' : ''}` : '';
        badge.style.display = qtdAtivos > 0 ? '' : 'none';
      }
      const btnClear = document.getElementById('btnClearOrderFilters');
      if (btnClear) {
        btnClear.style.display = qtdAtivos > 0 ? '' : 'none';
      }
      return;
    }

    const key = event.target.getAttribute('data-theme-key');
    if (!key) return;
    const hex = event.target.value;
    if (!COR_HEX.test(hex)) return;

    const store = getActiveStore();
    store.tema = { ...TEMA_PADRAO, ...store.tema, [key]: hex };

    const hexLabel = document.querySelector(`[data-hex-for="${key}"]`);
    if (hexLabel) hexLabel.textContent = hex;

    const preview = document.getElementById('themePreview');
    if (preview) {
      const cssVarMap = {
        cor_header: '--tema-header',
        cor_texto_header: '--tema-texto-header',
        cor_fundo: '--tema-fundo',
        cor_texto: '--tema-texto',
        cor_destaque: '--tema-destaque',
      };
      preview.style.setProperty(cssVarMap[key], hex);
      if (key === 'cor_destaque') {
        preview.style.setProperty('--tema-texto-destaque', corContraste(hex));
      }
    }
  });

  document.addEventListener('click', async (event) => {
    if (event.target.hasAttribute && event.target.hasAttribute('data-backdrop')) {
      state.storeModalOpen = false;
      state.moreSheetOpen = false;
      state.logoutModalOpen = false;
      state.concludeModalOrderId = null;
      state.productModalMode = null;
      state.editingProductId = null;
      state.deleteProductModalId = null;
      render();
      return;
    }

    const navTarget = event.target.closest('[data-nav]');
    if (navTarget) {
      navigate(navTarget.getAttribute('data-nav'));
      return;
    }

    const actionEl = event.target.closest('[data-action]');
    if (!actionEl) return;

    const action = actionEl.getAttribute('data-action');
    if (action === 'open-store-modal') {
      state.storeModalOpen = true;
      render();
    } else if (action === 'open-more-sheet') {
      state.moreSheetOpen = true;
      render();
    } else if (action === 'request-logout') {
      state.logoutModalOpen = true;
      render();
    } else if (action === 'confirm-logout') {
      state.logoutModalOpen = false;
      if (typeof window.SAIR === 'function') {
        window.SAIR();
      } else {
        localStorage.removeItem('loja');
        localStorage.removeItem('usuario');
        localStorage.removeItem('tema_ultimo');
        window.top.location = 'index.html';
      }
    } else if (action === 'close-modals') {
      state.storeModalOpen = false;
      state.moreSheetOpen = false;
      state.logoutModalOpen = false;
      state.concludeModalOrderId = null;
      state.productModalMode = null;
      state.editingProductId = null;
      state.deleteProductModalId = null;
      render();
    } else if (action === 'select-store') {
      state.activeStoreId = actionEl.getAttribute('data-id');
      state.storeModalOpen = false;
      state.expandedOrderId = null;
      localStorage.setItem('loja', state.activeStoreId);
      syncStoreTheme(getActiveStore());
      render();
      showToast(`Loja alternada para ${getActiveStore().name}`);
    } else if (action === 'toggle-order-detail') {
      const id = actionEl.getAttribute('data-id');
      state.expandedOrderId = state.expandedOrderId === id ? null : id;
      render();
    } else if (action === 'copy-link') {
      await copyStoreLink();
    } else if (action === 'order-status') {
      await updateOrderStatus(actionEl.getAttribute('data-id'), actionEl.getAttribute('data-next'));
    } else if (action === 'open-conclude-modal') {
      state.concludeModalOrderId = actionEl.getAttribute('data-id');
      render();
      const input = document.getElementById('codigoConclusaoPedido');
      if (input) input.focus();
    } else if (action === 'confirm-conclude-order') {
      const input = document.getElementById('codigoConclusaoPedido');
      const codigo = (input ? input.value : '').replace(/\D/g, '');
      if (codigo.length !== 4) {
        showToast('Digite os 4 números do código do cliente.');
        if (input) input.focus();
        return;
      }
      await updateOrderStatus(state.concludeModalOrderId, 3, codigo);
    } else if (action === 'refresh-orders') {
      await loadOrdersFromDb(false);
    } else if (action === 'refresh-products') {
      await loadProductsFromDb(false);
    } else if (action === 'refresh-schedule') {
      await loadScheduleFromDb(false);
    } else if (action === 'refresh-finance') {
      await loadFinanceFromDb(false);
    } else if (action === 'toggle-edit-schedule') {
      state.scheduleEditing = !state.scheduleEditing;
      render();
    } else if (action === 'toggle-product-detail') {
      if (event.target.closest('[data-no-expand="true"]')) return;
      const id = actionEl.getAttribute('data-id');
      state.expandedProductId = state.expandedProductId === id ? null : id;
      render();
    } else if (action === 'open-create-product') {
      if (state.productCategories.length === 0) {
        state.productCategories = await fetchCategoriasProdutos();
      }
      state.productModalMode = 'create';
      state.editingProductId = null;
      render();
    } else if (action === 'open-edit-product') {
      if (state.productCategories.length === 0) {
        state.productCategories = await fetchCategoriasProdutos();
      }
      state.productModalMode = 'edit';
      state.editingProductId = actionEl.getAttribute('data-id');
      render();
    } else if (action === 'open-delete-product') {
      state.deleteProductModalId = actionEl.getAttribute('data-id');
      render();
    } else if (action === 'confirm-delete-product') {
      const idProd = Number(state.deleteProductModalId);
      if (!idProd) return;
      const res = await deleteProdutoVendedor(state.usuario.id, idProd);
      state.deleteProductModalId = null;
      if (!res || res.status !== 'sucesso') {
        render();
        showToast(res?.mensagem || 'Não foi possível excluir o produto.');
        return;
      }
      showToast(res.mensagem || 'Produto excluído!');
      await loadProductsFromDb(true);
    } else if (action === 'filter-orders') {
      state.orderFilter = actionEl.getAttribute('data-filter');
      render();
    } else if (action === 'toggle-order-filters') {
      state.orderFiltersOpen = !state.orderFiltersOpen;
      render();
    } else if (action === 'clear-order-filters') {
      state.orderFilters = {
        dataInicio: '',
        dataFim: '',
        codigo: '',
        cliente: '',
        produto: '',
      };
      render();
    } else if (action === 'save-theme') {
      const store = getActiveStore();
      aplicarTema(store.tema);
      salvarTema(store.id, store.tema);
      const res = await patchStoreTheme(state.usuario.id, store, store.tema);
      render();
      if (res && res.status === 'erro') {
        showToast(res.mensagem || 'Tema aplicado localmente, mas houve erro ao salvar no banco.');
      } else {
        showToast('Tema salvo e aplicado!');
      }
    } else if (action === 'reset-theme') {
      const store = getActiveStore();
      store.tema = { ...TEMA_PADRAO };
      aplicarTema(store.tema);
      salvarTema(store.id, store.tema);
      const res = await patchStoreTheme(state.usuario.id, store, store.tema);
      render();
      if (res && res.status === 'erro') {
        showToast(res.mensagem || 'Tema padrão aplicado localmente, mas houve erro ao salvar no banco.');
      } else {
        showToast('Tema padrão WHMark restaurado');
      }
    } else if (action === 'toast') {
      state.storeModalOpen = false;
      render();
      showToast(actionEl.getAttribute('data-msg') || '');
    } else if (action === 'install-pwa' && state.deferredInstallPrompt) {
      state.deferredInstallPrompt.prompt();
      const { outcome } = await state.deferredInstallPrompt.userChoice;
      state.deferredInstallPrompt = null;
      render();
      if (outcome === 'accepted') showToast('WHMark instalado na tela inicial!');
    } else if (action === 'dismiss-install') {
      state.installDismissed = true;
      render();
    }
  });

  document.addEventListener('change', async (event) => {
    const action = event.target.getAttribute('data-action');
    if (!action) return;

    const store = getActiveStore();
    if (action === 'toggle-store') {
      store.isOpen = event.target.checked;
      render();
      await patchStoreOpen(state.usuario.id, store.id, store.isOpen);
    } else if (action === 'toggle-product') {
      const productId = event.target.getAttribute('data-id');
      const product = store.products.find((p) => p.id === productId);
      if (product) {
        product.available = event.target.checked;
        render();
        await patchProductAvailability(state.usuario.id, store.id, productId, product.available);
        showToast(
          product.available
            ? `"${product.name}" ativado no catálogo.`
            : `"${product.name}" desativado no catálogo.`
        );
      }
    } else if (action === 'toggle-auto-accept') {
      state.autoAccept = event.target.checked;
    } else if (action === 'toggle-sound') {
      state.soundAlerts = event.target.checked;
    }
  });

  document.addEventListener('submit', async (event) => {
    const form = event.target;
    if (!form) return;

    if (form.id === 'formHorarios') {
      event.preventDefault();
      const btn = document.getElementById('btnSalvarHorarios');
      if (btn) btn.disabled = true;

      const horarios = [];
      for (let dia = 0; dia <= 6; dia++) {
        const ativo = form.querySelector(`input[name="dia_ativo_${dia}"]`)?.checked;
        if (!ativo) continue;
        const abre = form.querySelector(`input[name="abre_${dia}"]`)?.value || '';
        const fecha = form.querySelector(`input[name="fecha_${dia}"]`)?.value || '';
        const pausaInicio = form.querySelector(`input[name="pausa_inicio_${dia}"]`)?.value || '';
        const pausaFim = form.querySelector(`input[name="pausa_fim_${dia}"]`)?.value || '';
        horarios.push({
          dia,
          abre,
          fecha,
          pausa_inicio: pausaInicio || null,
          pausa_fim: pausaFim || null,
        });
      }

      const res = await saveHorariosVendedor(state.usuario.id, horarios);
      if (btn) btn.disabled = false;

      if (!res || res.status !== 'sucesso') {
        showToast(res?.mensagem || 'Não foi possível salvar os horários.');
        return;
      }

      state.scheduleEditing = false;
      showToast(res.mensagem || 'Horário de atendimento salvo!');
      await loadScheduleFromDb(true);
      return;
    }

    if (form.id !== 'formProduto') return;
    event.preventDefault();

    const btn = document.getElementById('btnSalvarProduto');
    if (btn) btn.disabled = true;

    const isEdit = state.productModalMode === 'edit';
    const formData = new FormData(form);
    formData.append('id_vendedor', String(state.usuario.id));

    const res = await saveProdutoVendedor(formData, isEdit);
    if (btn) btn.disabled = false;

    if (!res || res.status !== 'sucesso') {
      showToast(res?.mensagem || 'Não foi possível salvar o produto.');
      return;
    }

    state.productModalMode = null;
    state.editingProductId = null;
    showToast(res.mensagem || (isEdit ? 'Produto atualizado!' : 'Produto criado!'));
    await loadProductsFromDb(true);
  });

  window.addEventListener('hashchange', () => {
    state.route = parseRouteFromHash();
    render();
  });

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    state.deferredInstallPrompt = event;
    render();
  });
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
}

async function init() {
  if (!garantirSessao()) return;

  state.stores = await fetchStores(state.usuario.id);
  const lojaSalva = localStorage.getItem('loja');
  const existe = state.stores.some((s) => s.id === lojaSalva);
  state.activeStoreId = existe ? lojaSalva : state.stores[0].id;
  state.route = parseRouteFromHash();

  syncStoreTheme(getActiveStore());
  bindEvents();
  registerServiceWorker();
  render();

  // Carrega pedidos, catálogo, horários, financeiro e carrinhos reais da loja do vendedor no banco
  loadOrdersFromDb(false);
  loadProductsFromDb(false);
  loadScheduleFromDb(false);
  loadFinanceFromDb(false);
  loadCartMetricsFromDb();

  // Sincroniza em segundo plano com a API para garantir o nome atualizado do usuário logado
  const usuarioAtualizado = await fetchUsuarioSessao(state.usuario.id);
  if (usuarioAtualizado) {
    state.usuario = usuarioAtualizado;
    try {
      localStorage.setItem('usuario', JSON.stringify(usuarioAtualizado));
    } catch {
      // Sem acesso ao localStorage
    }
    render();
  }
}

init();
